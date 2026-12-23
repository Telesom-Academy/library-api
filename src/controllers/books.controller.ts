import type { Request, Response } from "express"
import * as booksService from "../services/books.service.js"

// Controllers turn HTTP requests into service calls, and results into responses.
// Validated input is in res.locals (see middleware/validate.ts).

export function list(_req: Request, res: Response) {
  res.json(booksService.listBooks(res.locals.query))
}

export function getOne(_req: Request, res: Response) {
  res.json(booksService.getBook(res.locals.params.id))
}

export function create(_req: Request, res: Response) {
  res.status(201).json(booksService.createBook(res.locals.body))
}

export function update(_req: Request, res: Response) {
  res.json(booksService.updateBook(res.locals.params.id, res.locals.body))
}

export function remove(_req: Request, res: Response) {
  booksService.deleteBook(res.locals.params.id)
  res.status(204).end()
}
