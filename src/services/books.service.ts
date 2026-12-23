import { db, type Book } from "../data.js"
import { notFound } from "../errors/AppError.js"
import type { BookQuery, CreateBookInput, UpdateBookInput } from "../schemas/book.schema.js"

// Services hold the business logic and data access. They know nothing about HTTP.

export function listBooks(query: BookQuery): Book[] {
  let result = db.books
  if (query.author) {
    const author = query.author.toLowerCase()
    result = result.filter((b) => b.author.toLowerCase().includes(author))
  }
  if (query.genre) result = result.filter((b) => b.genre === query.genre)
  if (query.available === "true") result = result.filter((b) => b.copies > 0)
  if (query.available === "false") result = result.filter((b) => b.copies === 0)
  return result
}

export function getBook(id: number): Book {
  const book = db.books.find((b) => b.id === id)
  if (!book) throw notFound("Book")
  return book
}

export function createBook(input: CreateBookInput): Book {
  const id = Math.max(0, ...db.books.map((b) => b.id)) + 1
  const book: Book = { id, ...input }
  db.books.push(book)
  return book
}

export function updateBook(id: number, input: UpdateBookInput): Book {
  const book = getBook(id)
  Object.assign(book, input)
  return book
}

export function deleteBook(id: number): void {
  const index = db.books.findIndex((b) => b.id === id)
  if (index === -1) throw notFound("Book")
  db.books.splice(index, 1)
}
