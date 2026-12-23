import cors from "cors"
import express from "express"
import morgan from "morgan"
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js"
import { booksRouter } from "./routes/books.routes.js"
import { loansRouter } from "./routes/loans.routes.js"
import { membersRouter } from "./routes/members.routes.js"

export const app = express()

app.use(cors())
app.use(express.json())
if (process.env.NODE_ENV !== "test") app.use(morgan("dev"))

app.get("/", (_req, res) => {
  res.json({ message: "Library API is running" })
})

app.use("/books", booksRouter)
app.use("/members", membersRouter)
app.use("/loans", loansRouter)

// These two must come last
app.use(notFoundHandler)
app.use(errorHandler)
