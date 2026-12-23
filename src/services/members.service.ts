import { db, type Member } from "../data.js"
import { AppError, notFound } from "../errors/AppError.js"
import type { CreateMemberInput, UpdateMemberInput } from "../schemas/member.schema.js"

export function listMembers(): Member[] {
  return db.members
}

export function getMember(id: number): Member {
  const member = db.members.find((m) => m.id === id)
  if (!member) throw notFound("Member")
  return member
}

function assertEmailFree(email: string, exceptId?: number) {
  if (db.members.some((m) => m.email === email && m.id !== exceptId)) {
    throw new AppError(409, "A member with this email already exists")
  }
}

export function createMember(input: CreateMemberInput): Member {
  assertEmailFree(input.email)
  const id = Math.max(0, ...db.members.map((m) => m.id)) + 1
  const member: Member = { id, ...input, joinedAt: new Date().toISOString().slice(0, 10) }
  db.members.push(member)
  return member
}

export function updateMember(id: number, input: UpdateMemberInput): Member {
  const member = getMember(id)
  if (input.email) assertEmailFree(input.email, id)
  Object.assign(member, input)
  return member
}

export function deleteMember(id: number): void {
  const index = db.members.findIndex((m) => m.id === id)
  if (index === -1) throw notFound("Member")
  db.members.splice(index, 1)
}
