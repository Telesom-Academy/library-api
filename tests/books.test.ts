import request from "supertest"
import { describe, expect, it } from "vitest"
import { app } from "../src/app.js"
import { loginAs } from "./helpers.js"

describe("GET /books", () => {
  it("returns all books", async () => {
    const res = await request(app).get("/books")
    expect(res.status).toBe(200)
    expect(res.body.total).toBe(6)
    expect(res.body.data).toHaveLength(6)
  })

  it("filters by genre and availability", async () => {
    const res = await request(app).get("/books?genre=programming&available=true")
    expect(res.body.data.map((b: { title: string }) => b.title)).toEqual(["Clean Code", "Eloquent JavaScript"])
  })

  it("rejects an invalid filter value", async () => {
    const res = await request(app).get("/books?available=maybe")
    expect(res.status).toBe(400)
  })
})

describe("GET /books/:id", () => {
  it("returns one book", async () => {
    const res = await request(app).get("/books/3")
    expect(res.status).toBe(200)
    expect(res.body.title).toBe("Maps")
  })

  it("returns 404 for a missing book", async () => {
    const res = await request(app).get("/books/999")
    expect(res.status).toBe(404)
    expect(res.body.error).toMatch(/not found/)
  })

  it("returns 400 for an id that isn't a number", async () => {
    const res = await request(app).get("/books/abc")
    expect(res.status).toBe(400)
  })
})

describe("POST /books", () => {
  it("creates a book with defaults", async () => {
    const res = await (await loginAs("librarian@example.com")).post("/books").send({ title: "Waris", author: "Unknown", year: 2020 })
    expect(res.status).toBe(201)
    expect(res.body).toMatchObject({ id: 7, genre: "general", copies: 1 })
  })

  it("returns field-level errors for bad input", async () => {
    const res = await (await loginAs("librarian@example.com")).post("/books").send({ title: "", year: "1990" })
    expect(res.status).toBe(400)
    const fields = res.body.details.map((d: { field: string }) => d.field)
    expect(fields).toEqual(expect.arrayContaining(["title", "author", "year"]))
  })

  it("returns 400 for malformed JSON", async () => {
    const res = await (await loginAs("librarian@example.com")).post("/books").set("Content-Type", "application/json").send("{bad json")
    expect(res.status).toBe(400)
  })
})

describe("PATCH and DELETE /books/:id", () => {
  it("updates only the fields sent", async () => {
    const res = await (await loginAs("librarian@example.com")).patch("/books/1").send({ copies: 10 })
    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({ title: "Things Fall Apart", genre: "fiction", copies: 10 })
  })

  it("rejects an empty update", async () => {
    const res = await (await loginAs("librarian@example.com")).patch("/books/1").send({})
    expect(res.status).toBe(400)
  })

  it("returns 404 when updating a missing book", async () => {
    expect((await (await loginAs("librarian@example.com")).patch("/books/999").send({ copies: 1 })).status).toBe(404)
  })

  it("deletes a book", async () => {
    expect((await (await loginAs("librarian@example.com")).delete("/books/1")).status).toBe(204)
    expect((await request(app).get("/books/1")).status).toBe(404)
  })
})

describe("permissions", () => {
  it("lets anyone browse books without logging in", async () => {
    expect((await request(app).get("/books")).status).toBe(200)
  })

  it("returns 401 when creating a book without logging in", async () => {
    expect((await request(app).post("/books").send({ title: "X", author: "Y", year: 2000 })).status).toBe(401)
  })

  it("returns 403 when a member tries to create a book", async () => {
    const amina = await loginAs("amina@example.com")
    expect((await amina.post("/books").send({ title: "X", author: "Y", year: 2000 })).status).toBe(403)
  })
})

describe("pagination", () => {
  it("returns one page and the totals", async () => {
    const res = await request(app).get("/books?page=2&limit=4")
    expect(res.body).toMatchObject({ page: 2, limit: 4, total: 6, totalPages: 2 })
    expect(res.body.data).toHaveLength(2)
  })

  it("rejects a limit over 50", async () => {
    expect((await request(app).get("/books?limit=500")).status).toBe(400)
  })
})

describe("unknown routes", () => {
  it("returns JSON 404", async () => {
    const res = await request(app).get("/nope")
    expect(res.status).toBe(404)
    expect(res.body.error).toMatch(/Cannot GET \/nope/)
  })
})
