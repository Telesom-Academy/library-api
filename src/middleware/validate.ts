import type { RequestHandler } from "express"
import type { ZodType } from "zod"
import { AppError } from "../errors/AppError.js"

type Part = "body" | "query" | "params"

// Checks one part of the request against a Zod schema.
// On success, the parsed (cleaned, defaulted) data is stored in res.locals[part].
export const validate =
  (schema: ZodType, part: Part = "body"): RequestHandler =>
  (req, res, next) => {
    const result = schema.safeParse(req[part] ?? {})
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join(".") || part,
        message: issue.message,
      }))
      return next(new AppError(400, "Validation failed", details))
    }
    res.locals[part] = result.data
    next()
  }
