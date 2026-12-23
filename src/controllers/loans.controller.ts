import type { Request, Response } from "express"
import * as loansService from "../services/loans.service.js"

export async function list(_req: Request, res: Response) {
  res.json(await loansService.listLoans(res.locals.query))
}

export async function overdue(_req: Request, res: Response) {
  res.json(await loansService.listOverdue())
}

export async function create(_req: Request, res: Response) {
  res.status(201).json(await loansService.createLoan(res.locals.body))
}

export async function returnBook(_req: Request, res: Response) {
  res.json(await loansService.returnLoan(res.locals.params.id))
}
