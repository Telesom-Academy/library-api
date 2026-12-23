import { prisma } from "../db.js"
import { notFound } from "../errors/AppError.js"
import type { Prisma } from "../generated/prisma/client.js"
import type { BookQuery, CreateBookInput, UpdateBookInput } from "../schemas/book.schema.js"
import { paginated } from "../schemas/common.schema.js"

// copies = copies currently on the shelf. Loans take one; returns put it back.

export async function listBooks(query: BookQuery) {
  const where: Prisma.BookWhereInput = {}
  if (query.author) where.author = { contains: query.author, mode: "insensitive" }
  if (query.genre) where.genre = query.genre
  if (query.available === "true") where.copies = { gt: 0 }
  if (query.available === "false") where.copies = 0

  const [books, total] = await Promise.all([
    prisma.book.findMany({
      where,
      orderBy: { id: "asc" },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    }),
    prisma.book.count({ where }),
  ])
  return paginated(books, total, query)
}

export async function getBook(id: number) {
  const book = await prisma.book.findUnique({ where: { id } })
  if (!book) throw notFound("Book")
  return book
}

export function createBook(input: CreateBookInput) {
  return prisma.book.create({ data: input })
}

// Prisma throws P2025 if the id doesn't exist; the error handler turns that into a 404
export function updateBook(id: number, input: UpdateBookInput) {
  return prisma.book.update({ where: { id }, data: input })
}

export async function deleteBook(id: number) {
  await prisma.book.delete({ where: { id } })
}
