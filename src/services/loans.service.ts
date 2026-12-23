import { prisma } from "../db.js"
import { AppError, notFound } from "../errors/AppError.js"
import type { Prisma } from "../generated/prisma/client.js"
import { paginated } from "../schemas/common.schema.js"
import type { CreateLoanInput, LoanQuery } from "../schemas/loan.schema.js"

const DAY_MS = 24 * 60 * 60 * 1000
const include = { book: { select: { id: true, title: true } }, member: { select: { id: true, name: true } } }

export async function listLoans(query: LoanQuery) {
  const where: Prisma.LoanWhereInput = {}
  if (query.memberId) where.memberId = query.memberId
  if (query.active === "true") where.returnedAt = null
  if (query.active === "false") where.returnedAt = { not: null }

  const [loans, total] = await Promise.all([
    prisma.loan.findMany({ where, include, orderBy: { id: "asc" }, skip: (query.page - 1) * query.limit, take: query.limit }),
    prisma.loan.count({ where }),
  ])
  return paginated(loans, total, query)
}

// Loans that are past their due date and not returned yet
export function listOverdue(now = new Date()) {
  return prisma.loan.findMany({
    where: { returnedAt: null, dueAt: { lt: now } },
    include,
    orderBy: { dueAt: "asc" },
  })
}

export async function createLoan({ bookId, memberId, days }: CreateLoanInput) {
  // A transaction: either all of this happens, or none of it does
  return prisma.$transaction(async (tx) => {
    const [book, member] = await Promise.all([
      tx.book.findUnique({ where: { id: bookId } }),
      tx.member.findUnique({ where: { id: memberId } }),
    ])
    if (!book) throw notFound("Book")
    if (!member) throw notFound("Member")
    if (book.copies < 1) throw new AppError(409, "No copies of this book are available")

    await tx.book.update({ where: { id: bookId }, data: { copies: { decrement: 1 } } })
    return tx.loan.create({
      data: { bookId, memberId, dueAt: new Date(Date.now() + days * DAY_MS) },
      include,
    })
  })
}

export async function returnLoan(id: number) {
  return prisma.$transaction(async (tx) => {
    const loan = await tx.loan.findUnique({ where: { id } })
    if (!loan) throw notFound("Loan")
    if (loan.returnedAt) throw new AppError(409, "This loan has already been returned")

    await tx.book.update({ where: { id: loan.bookId }, data: { copies: { increment: 1 } } })
    return tx.loan.update({ where: { id }, data: { returnedAt: new Date() }, include })
  })
}
