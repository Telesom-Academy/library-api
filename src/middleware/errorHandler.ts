import type { ErrorRequestHandler, RequestHandler } from "express"
import { AppError } from "../errors/AppError.js"
import { Prisma } from "../generated/prisma/client.js"

// Any URL that no route matched
export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(new AppError(404, `Cannot ${req.method} ${req.originalUrl}`))
}

// The one place errors become responses. Must have 4 parameters for Express to treat it as an error handler.
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  // Malformed JSON body
  if (err instanceof SyntaxError && "body" in err) {
    res.status(400).json({ error: "Request body is not valid JSON" })
    return
  }

  // Database errors we expect: record missing, unique value taken
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2025") {
      res.status(404).json({ error: "Record not found" })
      return
    }
    if (err.code === "P2002") {
      res.status(409).json({ error: "That value is already taken", details: err.meta?.target })
      return
    }
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message, ...(err.details ? { details: err.details } : {}) })
    return
  }

  // Anything else is a bug: log it, and don't leak details in production
  console.error(err)
  const isProduction = process.env.NODE_ENV === "production"
  res.status(500).json({
    error: "Something went wrong",
    ...(isProduction ? {} : { message: err instanceof Error ? err.message : String(err) }),
  })
}
