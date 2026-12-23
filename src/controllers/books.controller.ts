import type { Request, Response } from "express"
import * as booksService from "../services/books.service.js"

// Express 5 catches errors from async handlers and passes them to the error handler,
// so no try/catch is needed here.

export async function list(_req: Request, res: Response) {
  res.json(await booksService.listBooks(res.locals.query))
}

export async function getOne(_req: Request, res: Response) {
  res.json(await booksService.getBook(res.locals.params.id))
}

export async function create(_req: Request, res: Response) {
  res.status(201).json(await booksService.createBook(res.locals.body))
}

export async function update(_req: Request, res: Response) {
  res.json(await booksService.updateBook(res.locals.params.id, res.locals.body))
}

export async function remove(_req: Request, res: Response) {
  await booksService.deleteBook(res.locals.params.id)
  res.status(204).end()
}
