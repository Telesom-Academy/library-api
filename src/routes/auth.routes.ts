import { Router } from "express"
import { rateLimit } from "express-rate-limit"
import * as auth from "../controllers/auth.controller.js"
import { requireAuth } from "../middleware/auth.js"
import { validate } from "../middleware/validate.js"
import { loginSchema, signupSchema } from "../schemas/auth.schema.js"

export const authRouter = Router()

// Slows down password guessing: 20 attempts per 15 minutes per IP
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === "test",
  message: { error: "Too many attempts, try again in 15 minutes" },
})

authRouter.post("/signup", authLimiter, validate(signupSchema), auth.signup)
authRouter.post("/login", authLimiter, validate(loginSchema), auth.login)
authRouter.post("/logout", auth.logout)
authRouter.get("/me", requireAuth, auth.me)
