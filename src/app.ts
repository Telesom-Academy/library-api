import cookieParser from "cookie-parser"
import cors from "cors"
import express from "express"
import helmet from "helmet"
import morgan from "morgan"
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js"
import { authRouter } from "./routes/auth.routes.js"
import { booksRouter } from "./routes/books.routes.js"
import { loansRouter } from "./routes/loans.routes.js"
import { membersRouter } from "./routes/members.routes.js"

export const app = express()

app.use(helmet()) // sets security headers
// Cookies only travel cross-origin when the frontend's origin is listed and credentials are allowed
app.use(cors({ origin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173", credentials: true }))
app.use(express.json({ limit: "100kb" })) // reject huge bodies
app.use(cookieParser())
if (process.env.NODE_ENV !== "test") app.use(morgan("dev"))

app.get("/", (_req, res) => {
  res.json({ message: "Library API is running" })
})

app.use("/auth", authRouter)
app.use("/books", booksRouter)
app.use("/members", membersRouter)
app.use("/loans", loansRouter)

// These two must come last
app.use(notFoundHandler)
app.use(errorHandler)
