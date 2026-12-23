import request from "supertest"
import { beforeEach, describe, expect, it } from "vitest"
import { app } from "../src/app.js"
import { resetData } from "../src/data.js"

beforeEach(() => resetData())

describe("members", () => {
  it("creates a member and lowercases the email", async () => {
    const res = await request(app).post("/members").send({ name: "Sahra", email: "Sahra@Example.com" })
    expect(res.status).toBe(201)
    expect(res.body.email).toBe("sahra@example.com")
  })

  it("rejects an invalid email", async () => {
    const res = await request(app).post("/members").send({ name: "Sahra", email: "not-an-email" })
    expect(res.status).toBe(400)
  })

  it("rejects a duplicate email with 409", async () => {
    const res = await request(app).post("/members").send({ name: "Copy", email: "amina@example.com" })
    expect(res.status).toBe(409)
  })

  it("returns 404 for a missing member", async () => {
    expect((await request(app).get("/members/99")).status).toBe(404)
  })
})
