import request from "supertest"
import { describe, expect, it } from "vitest"
import { app } from "../src/app.js"
import { prisma } from "../src/db.js"
import { loginAs } from "./helpers.js"

describe("loans", () => {
  it("needs a login", async () => {
    expect((await request(app).get("/loans")).status).toBe(401)
  })

  it("lets a member borrow a book for themselves", async () => {
    const amina = await loginAs("amina@example.com")
    // memberId is ignored for members: they always borrow for themselves
    const res = await amina.post("/loans").send({ bookId: 4, memberId: 2 })
    expect(res.status).toBe(201)
    expect(res.body.member.name).toBe("Amina Yusuf")
    expect((await request(app).get("/books/4")).body.copies).toBe(0)
  })

  it("lets a librarian lend to any member", async () => {
    const librarian = await loginAs("librarian@example.com")
    const res = await librarian.post("/loans").send({ bookId: 1, memberId: 2 })
    expect(res.body.member.name).toBe("Hassan Ali")
  })

  it("refuses a loan when no copies are left", async () => {
    const amina = await loginAs("amina@example.com")
    expect((await amina.post("/loans").send({ bookId: 6 })).status).toBe(409)
  })

  it("shows members only their own loans", async () => {
    const amina = await loginAs("amina@example.com")
    const hassan = await loginAs("hassan@example.com")
    await amina.post("/loans").send({ bookId: 1 })
    await hassan.post("/loans").send({ bookId: 2 })

    const res = await amina.get("/loans?memberId=2")
    expect(res.body.total).toBe(1)
    expect(res.body.data[0].member.name).toBe("Amina Yusuf")

    const librarian = await loginAs("librarian@example.com")
    expect((await librarian.get("/loans")).body.total).toBe(2)
  })

  it("lets a member return their own loan but not someone else's", async () => {
    const amina = await loginAs("amina@example.com")
    const hassan = await loginAs("hassan@example.com")
    const loan = await amina.post("/loans").send({ bookId: 4 })

    expect((await hassan.patch(`/loans/${loan.body.id}/return`)).status).toBe(404)
    const res = await amina.patch(`/loans/${loan.body.id}/return`)
    expect(res.status).toBe(200)
    expect((await request(app).get("/books/4")).body.copies).toBe(1)
  })

  it("shows overdue loans to librarians only", async () => {
    const amina = await loginAs("amina@example.com")
    const late = await amina.post("/loans").send({ bookId: 2 })
    await amina.post("/loans").send({ bookId: 1 })
    await prisma.loan.update({ where: { id: late.body.id }, data: { dueAt: new Date("2026-01-01") } })

    expect((await amina.get("/loans/overdue")).status).toBe(403)
    const res = await (await loginAs("librarian@example.com")).get("/loans/overdue")
    expect(res.body).toHaveLength(1)
    expect(res.body[0].book.title).toBe("Season of Migration to the North")
  })
})
