import { z } from "zod"

const currentYear = new Date().getFullYear()

const bookFields = z.object({
  title: z.string().trim().min(1, "Title is required"),
  author: z.string().trim().min(1, "Author is required"),
  year: z.number().int().min(1000).max(currentYear),
  genre: z.string().trim().toLowerCase(),
  copies: z.number().int().min(0),
})

// POST: genre and copies get defaults when left out
export const createBookSchema = bookFields.extend({
  genre: bookFields.shape.genre.default("general"),
  copies: bookFields.shape.copies.default(1),
})

// PATCH: every field is optional (no defaults, so nothing is overwritten), but at least one must be sent
export const updateBookSchema = bookFields
  .partial()
  .refine((data) => Object.keys(data).length > 0, { message: "Send at least one field to update" })

export const bookQuerySchema = z.object({
  author: z.string().optional(),
  genre: z.string().toLowerCase().optional(),
  available: z.enum(["true", "false"]).optional(),
})

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
})

export type CreateBookInput = z.infer<typeof createBookSchema>
export type UpdateBookInput = z.infer<typeof updateBookSchema>
export type BookQuery = z.infer<typeof bookQuerySchema>
