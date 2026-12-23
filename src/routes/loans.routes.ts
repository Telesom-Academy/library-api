import { Router } from "express"
import * as loans from "../controllers/loans.controller.js"
import { validate } from "../middleware/validate.js"
import { idParamSchema } from "../schemas/common.schema.js"
import { createLoanSchema, loanQuerySchema } from "../schemas/loan.schema.js"

export const loansRouter = Router()

loansRouter.get("/", validate(loanQuerySchema, "query"), loans.list)
// Must come before "/:id" routes, or "overdue" would be read as an id
loansRouter.get("/overdue", loans.overdue)
loansRouter.post("/", validate(createLoanSchema), loans.create)
loansRouter.patch("/:id/return", validate(idParamSchema, "params"), loans.returnBook)
