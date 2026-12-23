import { Router } from "express"
import * as members from "../controllers/members.controller.js"
import { requireAuth, requireRole } from "../middleware/auth.js"
import { validate } from "../middleware/validate.js"
import { idParamSchema, paginationSchema } from "../schemas/common.schema.js"
import { createMemberSchema, updateMemberSchema } from "../schemas/member.schema.js"

export const membersRouter = Router()

// Member records are for librarians only. Members see their own profile at GET /auth/me.
membersRouter.use(requireAuth, requireRole("LIBRARIAN"))

membersRouter.get("/", validate(paginationSchema, "query"), members.list)
membersRouter.get("/:id", validate(idParamSchema, "params"), members.getOne)
membersRouter.post("/", validate(createMemberSchema), members.create)
membersRouter.patch("/:id", validate(idParamSchema, "params"), validate(updateMemberSchema), members.update)
membersRouter.delete("/:id", validate(idParamSchema, "params"), members.remove)
