import request from "supertest"
import { beforeEach, describe, expect, it } from "vitest"
import { app } from "../src/app.js"
import { resetData } from "../src/data.js"

beforeEach(() => resetData())

describe("GET /books", () => {
  it("returns all books", async () => {
    const res = await request(app).get("/books")
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(6)
  })

  it("filters by genre and availability", async () => {
    const res = await request(app).get("/books?genre=programming&available=true")
    expect(res.body.map((b: { title: string }) => b.title)).toEqual(["Clean Code", "Eloquent JavaScript"])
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
    expect(res.body.error).toBe("Book not found")
  })

  it("returns 400 for an id that isn't a number", async () => {
    const res = await request(app).get("/books/abc")
    expect(res.status).toBe(400)
  })
})

describe("POST /books", () => {
  it("creates a book with defaults", async () => {
    const res = await request(app).post("/books").send({ title: "Waris", author: "Unknown", year: 2020 })
    expect(res.status).toBe(201)
    expect(res.body).toMatchObject({ id: 7, genre: "general", copies: 1 })
  })

  it("returns field-level errors for bad input", async () => {
    const res = await request(app).post("/books").send({ title: "", year: "1990" })
    expect(res.status).toBe(400)
    const fields = res.body.details.map((d: { field: string }) => d.field)
    expect(fields).toEqual(expect.arrayContaining(["title", "author", "year"]))
  })

  it("returns 400 for malformed JSON", async () => {
    const res = await request(app).post("/books").set("Content-Type", "application/json").send("{bad json")
    expect(res.status).toBe(400)
  })
})

describe("PATCH and DELETE /books/:id", () => {
  it("updates only the fields sent", async () => {
    const res = await request(app).patch("/books/1").send({ copies: 10 })
    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({ title: "Things Fall Apart", genre: "fiction", copies: 10 })
  })

  it("rejects an empty update", async () => {
    const res = await request(app).patch("/books/1").send({})
    expect(res.status).toBe(400)
  })

  it("deletes a book", async () => {
    expect((await request(app).delete("/books/1")).status).toBe(204)
    expect((await request(app).get("/books/1")).status).toBe(404)
  })
})

describe("unknown routes", () => {
  it("returns JSON 404", async () => {
    const res = await request(app).get("/nope")
    expect(res.status).toBe(404)
    expect(res.body.error).toMatch(/Cannot GET \/nope/)
  })
})
