import express from "express"
import { books, members } from "./data.js"

export const app = express()

// Lets Express read JSON request bodies into req.body
app.use(express.json())

app.get("/", (_req, res) => {
  res.json({ message: "Library API is running" })
})

// Example: one route is done for you
app.get("/books", (_req, res) => {
  res.json(books)
})

// TODO: GET /books/:id
// TODO: POST /books
// TODO: PATCH /books/:id
// TODO: DELETE /books/:id
// TODO: add filters to GET /books: ?author=, ?genre=, ?available=true
// TODO: the same five routes for /members (filters not needed)

// Unused for now; you'll need it for the /members routes
void members
