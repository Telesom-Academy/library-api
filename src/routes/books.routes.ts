import { Router } from "express"
import * as books from "../controllers/books.controller.js"
import { validate } from "../middleware/validate.js"
import { bookQuerySchema, createBookSchema, updateBookSchema } from "../schemas/book.schema.js"
import { idParamSchema } from "../schemas/common.schema.js"

export const booksRouter = Router()

booksRouter.get("/", validate(bookQuerySchema, "query"), books.list)
booksRouter.get("/:id", validate(idParamSchema, "params"), books.getOne)
booksRouter.post("/", validate(createBookSchema), books.create)
booksRouter.patch("/:id", validate(idParamSchema, "params"), validate(updateBookSchema), books.update)
booksRouter.delete("/:id", validate(idParamSchema, "params"), books.remove)
