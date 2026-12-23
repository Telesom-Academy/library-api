import { z } from "zod"

// Librarians use this to create accounts for members (members can also sign up themselves)
export const createMemberSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  email: z.email("Must be a valid email").toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["MEMBER", "LIBRARIAN"]).default("MEMBER"),
})

export const updateMemberSchema = z
  .object({
    name: z.string().trim().min(1),
    email: z.email().toLowerCase(),
    role: z.enum(["MEMBER", "LIBRARIAN"]),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, { message: "Send at least one field to update" })

export type CreateMemberInput = z.infer<typeof createMemberSchema>
export type UpdateMemberInput = z.infer<typeof updateMemberSchema>
