import { z } from "zod"
import { paginationSchema } from "./common.schema.js"

export const createLoanSchema = z.object({
  bookId: z.number().int().positive(),
  memberId: z.number().int().positive(),
  days: z.number().int().min(1).max(60).default(14),
})

export const loanQuerySchema = paginationSchema.extend({
  memberId: z.coerce.number().int().positive().optional(),
  active: z.enum(["true", "false"]).optional(),
})

export type CreateLoanInput = z.infer<typeof createLoanSchema>
export type LoanQuery = z.infer<typeof loanQuerySchema>
