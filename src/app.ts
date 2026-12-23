import express from "express"
import { books, members, type Book, type Member } from "./data.js"

export const app = express()

app.use(express.json())

app.get("/", (_req, res) => {
  res.json({ message: "Library API is running" })
})

// ---------- Books ----------

let nextBookId = books.length + 1

app.get("/books", (req, res) => {
  const { author, genre, available } = req.query
  let result = books
  if (typeof author === "string") {
    result = result.filter((b) => b.author.toLowerCase().includes(author.toLowerCase()))
  }
  if (typeof genre === "string") {
    result = result.filter((b) => b.genre === genre.toLowerCase())
  }
  if (available === "true") {
    result = result.filter((b) => b.copies > 0)
  }
  res.json(result)
})

app.get("/books/:id", (req, res) => {
  const book = books.find((b) => b.id === Number(req.params.id))
  if (!book) {
    res.status(404).json({ error: "Book not found" })
    return
  }
  res.json(book)
})

app.post("/books", (req, res) => {
  const { title, author, year, genre, copies } = req.body ?? {}
  if (!title || !author || typeof year !== "number") {
    res.status(400).json({ error: "title, author and year are required" })
    return
  }
  const book: Book = {
    id: nextBookId++,
    title,
    author,
    year,
    genre: (genre ?? "general").toLowerCase(),
    copies: typeof copies === "number" ? copies : 1,
  }
  books.push(book)
  res.status(201).json(book)
})

app.patch("/books/:id", (req, res) => {
  const book = books.find((b) => b.id === Number(req.params.id))
  if (!book) {
    res.status(404).json({ error: "Book not found" })
    return
  }
  const { title, author, year, genre, copies } = req.body ?? {}
  if (title !== undefined) book.title = title
  if (author !== undefined) book.author = author
  if (year !== undefined) book.year = year
  if (genre !== undefined) book.genre = String(genre).toLowerCase()
  if (copies !== undefined) book.copies = copies
  res.json(book)
})

app.delete("/books/:id", (req, res) => {
  const index = books.findIndex((b) => b.id === Number(req.params.id))
  if (index === -1) {
    res.status(404).json({ error: "Book not found" })
    return
  }
  books.splice(index, 1)
  res.status(204).end()
})

// ---------- Members ----------

let nextMemberId = members.length + 1

app.get("/members", (_req, res) => {
  res.json(members)
})

app.get("/members/:id", (req, res) => {
  const member = members.find((m) => m.id === Number(req.params.id))
  if (!member) {
    res.status(404).json({ error: "Member not found" })
    return
  }
  res.json(member)
})

app.post("/members", (req, res) => {
  const { name, email } = req.body ?? {}
  if (!name || !email) {
    res.status(400).json({ error: "name and email are required" })
    return
  }
  if (members.some((m) => m.email === email)) {
    res.status(409).json({ error: "A member with this email already exists" })
    return
  }
  const member: Member = {
    id: nextMemberId++,
    name,
    email,
    joinedAt: new Date().toISOString().slice(0, 10),
  }
  members.push(member)
  res.status(201).json(member)
})

app.patch("/members/:id", (req, res) => {
  const member = members.find((m) => m.id === Number(req.params.id))
  if (!member) {
    res.status(404).json({ error: "Member not found" })
    return
  }
  const { name, email } = req.body ?? {}
  if (name !== undefined) member.name = name
  if (email !== undefined) member.email = email
  res.json(member)
})

app.delete("/members/:id", (req, res) => {
  const index = members.findIndex((m) => m.id === Number(req.params.id))
  if (index === -1) {
    res.status(404).json({ error: "Member not found" })
    return
  }
  members.splice(index, 1)
  res.status(204).end()
})
