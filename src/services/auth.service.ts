import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { config } from "../config.js"
import { prisma } from "../db.js"
import { AppError } from "../errors/AppError.js"
import type { Role } from "../generated/prisma/client.js"
import type { LoginInput, SignupInput } from "../schemas/auth.schema.js"

export type AuthUser = { id: number; role: Role }

const SALT_ROUNDS = 10

export function hashPassword(password: string) {
  return bcrypt.hash(password, SALT_ROUNDS)
}

export function signToken(user: AuthUser) {
  return jwt.sign({ sub: String(user.id), role: user.role }, config.jwtSecret, { expiresIn: config.jwtExpiresIn })
}

export function verifyToken(token: string): AuthUser {
  const payload = jwt.verify(token, config.jwtSecret) as jwt.JwtPayload
  return { id: Number(payload.sub), role: payload.role as Role }
}

export async function signup(input: SignupInput) {
  const passwordHash = await hashPassword(input.password)
  // Everyone who signs up is a MEMBER. Only a librarian can make another librarian.
  return prisma.member.create({ data: { name: input.name, email: input.email, passwordHash } })
}

export async function login({ email, password }: LoginInput) {
  // Ask for passwordHash on purpose; it's omitted everywhere else
  const member = await prisma.member.findUnique({ where: { email }, omit: { passwordHash: false } })
  // Same message for "no such email" and "wrong password", so attackers can't tell which emails exist
  const ok = member && (await bcrypt.compare(password, member.passwordHash))
  if (!member || !ok) throw new AppError(401, "Invalid email or password")

  const { passwordHash: _hash, ...safe } = member
  return safe
}
