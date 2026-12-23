import request from "supertest"
import { describe, expect, it } from "vitest"
import { app } from "../src/app.js"
import { prisma } from "../src/db.js"

describe("auth", () => {
  it("signs up a new member, hashes the password and sets an httpOnly cookie", async () => {
    const res = await request(app).post("/auth/signup").send({ name: "Sahra", email: "sahra@example.com", password: "longenough" })
    expect(res.status).toBe(201)
    expect(res.body).toMatchObject({ email: "sahra@example.com", role: "MEMBER" })
    expect(res.body).not.toHaveProperty("passwordHash")

    const cookie = res.headers["set-cookie"]?.[0] ?? ""
    expect(cookie).toMatch(/^token=/)
    expect(cookie).toMatch(/HttpOnly/i)

    const stored = await prisma.member.findUnique({ where: { email: "sahra@example.com" }, omit: { passwordHash: false } })
    expect(stored?.passwordHash).not.toBe("longenough")
    expect(stored?.passwordHash).toMatch(/^\$2[aby]\$/)
  })

  it("rejects a short password", async () => {
    const res = await request(app).post("/auth/signup").send({ name: "S", email: "s@example.com", password: "short" })
    expect(res.status).toBe(400)
  })

  it("logs in, returns the user from /auth/me, and logs out", async () => {
    const agent = request.agent(app)
    expect((await agent.post("/auth/login").send({ email: "amina@example.com", password: "password123" })).status).toBe(200)
    const me = await agent.get("/auth/me")
    expect(me.body).toMatchObject({ name: "Amina Yusuf", role: "MEMBER" })
    expect((await agent.post("/auth/logout")).status).toBe(204)
    expect((await agent.get("/auth/me")).status).toBe(401)
  })

  it("gives the same error for a wrong password and an unknown email", async () => {
    const wrongPassword = await request(app).post("/auth/login").send({ email: "amina@example.com", password: "nope" })
    const unknownEmail = await request(app).post("/auth/login").send({ email: "nobody@example.com", password: "nope" })
    expect(wrongPassword.status).toBe(401)
    expect(unknownEmail.status).toBe(401)
    expect(wrongPassword.body.error).toBe(unknownEmail.body.error)
  })

  it("rejects a tampered token", async () => {
    const res = await request(app).get("/auth/me").set("Cookie", "token=not.a.real.token")
    expect(res.status).toBe(401)
  })

  it("sends security headers", async () => {
    const res = await request(app).get("/")
    expect(res.headers["x-content-type-options"]).toBe("nosniff")
  })
})
