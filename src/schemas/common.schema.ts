import { z } from "zod"

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
})

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
})

export type Pagination = z.infer<typeof paginationSchema>

// The shape every list endpoint returns
export function paginated<T>(data: T[], total: number, { page, limit }: Pagination) {
  return { data, page, limit, total, totalPages: Math.ceil(total / limit) }
}
