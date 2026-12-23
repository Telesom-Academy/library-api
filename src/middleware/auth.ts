import type { RequestHandler } from "express"
import { config } from "../config.js"
import { AppError } from "../errors/AppError.js"
import type { Role } from "../generated/prisma/client.js"
import { verifyToken } from "../services/auth.service.js"

// Reads the JWT from the httpOnly cookie. On success, res.locals.user = { id, role }.
export const requireAuth: RequestHandler = (req, res, next) => {
  const token = req.cookies?.[config.cookieName]
  if (!token) return next(new AppError(401, "You need to log in"))
  try {
    res.locals.user = verifyToken(token)
    next()
  } catch {
    next(new AppError(401, "Your session has expired, please log in again"))
  }
}

// Use after requireAuth
export const requireRole =
  (...roles: Role[]): RequestHandler =>
  (_req, res, next) => {
    if (!roles.includes(res.locals.user.role)) {
      return next(new AppError(403, "You don't have permission to do this"))
    }
    next()
  }
