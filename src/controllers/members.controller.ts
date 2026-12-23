import type { Request, Response } from "express"
import * as membersService from "../services/members.service.js"

export async function list(_req: Request, res: Response) {
  res.json(await membersService.listMembers(res.locals.query))
}

export async function getOne(_req: Request, res: Response) {
  res.json(await membersService.getMember(res.locals.params.id))
}

export async function create(_req: Request, res: Response) {
  res.status(201).json(await membersService.createMember(res.locals.body))
}

export async function update(_req: Request, res: Response) {
  res.json(await membersService.updateMember(res.locals.params.id, res.locals.body))
}

export async function remove(_req: Request, res: Response) {
  await membersService.deleteMember(res.locals.params.id)
  res.status(204).end()
}
