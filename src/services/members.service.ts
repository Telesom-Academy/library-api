import { prisma } from "../db.js"
import { notFound } from "../errors/AppError.js"
import { paginated, type Pagination } from "../schemas/common.schema.js"
import type { CreateMemberInput, UpdateMemberInput } from "../schemas/member.schema.js"
import { hashPassword } from "./auth.service.js"

export async function listMembers(query: Pagination) {
  const [members, total] = await Promise.all([
    prisma.member.findMany({ orderBy: { id: "asc" }, skip: (query.page - 1) * query.limit, take: query.limit }),
    prisma.member.count(),
  ])
  return paginated(members, total, query)
}

export async function getMember(id: number) {
  const member = await prisma.member.findUnique({ where: { id } })
  if (!member) throw notFound("Member")
  return member
}

// A duplicate email makes Prisma throw P2002; the error handler turns that into a 409
export async function createMember({ password, ...rest }: CreateMemberInput) {
  return prisma.member.create({ data: { ...rest, passwordHash: await hashPassword(password) } })
}

export function updateMember(id: number, input: UpdateMemberInput) {
  return prisma.member.update({ where: { id }, data: input })
}

export async function deleteMember(id: number) {
  await prisma.member.delete({ where: { id } })
}
