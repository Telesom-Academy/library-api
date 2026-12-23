import type { Request, Response } from "express"
import * as membersService from "../services/members.service.js"

export function list(_req: Request, res: Response) {
  res.json(membersService.listMembers())
}

export function getOne(_req: Request, res: Response) {
  res.json(membersService.getMember(res.locals.params.id))
}

export function create(_req: Request, res: Response) {
  res.status(201).json(membersService.createMember(res.locals.body))
}

export function update(_req: Request, res: Response) {
  res.json(membersService.updateMember(res.locals.params.id, res.locals.body))
}

export function remove(_req: Request, res: Response) {
  membersService.deleteMember(res.locals.params.id)
  res.status(204).end()
}
