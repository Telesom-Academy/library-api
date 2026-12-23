import { z } from "zod"

export const createMemberSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  email: z.email("Must be a valid email").toLowerCase(),
})

export const updateMemberSchema = createMemberSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, { message: "Send at least one field to update" })

export type CreateMemberInput = z.infer<typeof createMemberSchema>
export type UpdateMemberInput = z.infer<typeof updateMemberSchema>
