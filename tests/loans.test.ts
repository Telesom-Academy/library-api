import request from "supertest"
import { describe, expect, it } from "vitest"
import { app } from "../src/app.js"
import { prisma } from "../src/db.js"

describe("loans", () => {
  it("lends a book and takes one copy off the shelf", async () => {
    const res = await request(app).post("/loans").send({ bookId: 4, memberId: 1 })
    expect(res.status).toBe(201)
    expect(res.body).toMatchObject({ book: { title: "Clean Code" }, member: { name: "Amina Yusuf" }, returnedAt: null })
    const book = await request(app).get("/books/4")
    expect(book.body.copies).toBe(0)
  })

  it("refuses a loan when no copies are left", async () => {
    const res = await request(app).post("/loans").send({ bookId: 6, memberId: 1 })
    expect(res.status).toBe(409)
  })

  it("returns 404 for a missing member", async () => {
    expect((await request(app).post("/loans").send({ bookId: 1, memberId: 99 })).status).toBe(404)
  })

  it("returns a book and puts the copy back", async () => {
    const loan = await request(app).post("/loans").send({ bookId: 4, memberId: 1 })
    const res = await request(app).patch(`/loans/${loan.body.id}/return`)
    expect(res.status).toBe(200)
    expect(res.body.returnedAt).not.toBeNull()
    expect((await request(app).get("/books/4")).body.copies).toBe(1)
    expect((await request(app).patch(`/loans/${loan.body.id}/return`)).status).toBe(409)
  })

  it("lists overdue loans only", async () => {
    await request(app).post("/loans").send({ bookId: 1, memberId: 1 })
    const late = await request(app).post("/loans").send({ bookId: 2, memberId: 2 })
    // Move one loan's due date into the past
    await prisma.loan.update({ where: { id: late.body.id }, data: { dueAt: new Date("2026-01-01") } })

    const res = await request(app).get("/loans/overdue")
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(1)
    expect(res.body[0].book.title).toBe("Season of Migration to the North")
  })

  it("filters loans by member and active status", async () => {
    await request(app).post("/loans").send({ bookId: 1, memberId: 1 })
    await request(app).post("/loans").send({ bookId: 2, memberId: 2 })
    const res = await request(app).get("/loans?memberId=2&active=true")
    expect(res.body.total).toBe(1)
    expect(res.body.data[0].member.name).toBe("Hassan Ali")
  })
})
