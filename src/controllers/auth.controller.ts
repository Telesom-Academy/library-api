import type { CookieOptions, Request, Response } from "express"
import { config } from "../config.js"
import * as authService from "../services/auth.service.js"
import * as membersService from "../services/members.service.js"

const cookieOptions: CookieOptions = {
  httpOnly: true, // JavaScript in the browser can't read it, so XSS can't steal it
  secure: config.isProduction, // HTTPS only in production
  sameSite: "lax", // not sent on cross-site POSTs, which blocks most CSRF
  maxAge: 7 * 24 * 60 * 60 * 1000,
}

function setSession(res: Response, user: authService.AuthUser) {
  res.cookie(config.cookieName, authService.signToken(user), cookieOptions)
}

export async function signup(_req: Request, res: Response) {
  const member = await authService.signup(res.locals.body)
  setSession(res, member)
  res.status(201).json(member)
}

export async function login(_req: Request, res: Response) {
  const member = await authService.login(res.locals.body)
  setSession(res, member)
  res.json(member)
}

export function logout(_req: Request, res: Response) {
  res.clearCookie(config.cookieName, { ...cookieOptions, maxAge: undefined })
  res.status(204).end()
}

export async function me(_req: Request, res: Response) {
  res.json(await membersService.getMember(res.locals.user.id))
}
