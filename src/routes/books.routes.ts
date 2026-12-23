import { Router } from "express"
import * as books from "../controllers/books.controller.js"
import { requireAuth, requireRole } from "../middleware/auth.js"
import { validate } from "../middleware/validate.js"
import { bookQuerySchema, createBookSchema, updateBookSchema } from "../schemas/book.schema.js"
import { idParamSchema } from "../schemas/common.schema.js"

export const booksRouter = Router()

const librarianOnly = [requireAuth, requireRole("LIBRARIAN")]

// Anyone can browse the catalogue
booksRouter.get("/", validate(bookQuerySchema, "query"), books.list)
booksRouter.get("/:id", validate(idParamSchema, "params"), books.getOne)

// Only librarians change it
booksRouter.post("/", ...librarianOnly, validate(createBookSchema), books.create)
booksRouter.patch("/:id", ...librarianOnly, validate(idParamSchema, "params"), validate(updateBookSchema), books.update)
booksRouter.delete("/:id", ...librarianOnly, validate(idParamSchema, "params"), books.remove)
