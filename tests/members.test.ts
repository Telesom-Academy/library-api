import request from "supertest"
import { describe, expect, it } from "vitest"
import { app } from "../src/app.js"
import { loginAs } from "./helpers.js"

describe("members (librarian only)", () => {
  it("lists members without password hashes", async () => {
    const librarian = await loginAs("librarian@example.com")
    const res = await librarian.get("/members")
    expect(res.status).toBe(200)
    expect(res.body.total).toBe(3)
    expect(res.body.data[0]).not.toHaveProperty("passwordHash")
  })

  it("creates a member and lowercases the email", async () => {
    const librarian = await loginAs("librarian@example.com")
    const res = await librarian.post("/members").send({ name: "Sahra", email: "Sahra@Example.com", password: "longenough" })
    expect(res.status).toBe(201)
    expect(res.body).toMatchObject({ email: "sahra@example.com", role: "MEMBER" })
  })

  it("rejects a duplicate email with 409", async () => {
    const librarian = await loginAs("librarian@example.com")
    const res = await librarian.post("/members").send({ name: "Copy", email: "amina@example.com", password: "longenough" })
    expect(res.status).toBe(409)
  })

  it("blocks members and visitors", async () => {
    expect((await request(app).get("/members")).status).toBe(401)
    expect((await (await loginAs("amina@example.com")).get("/members")).status).toBe(403)
  })
})
