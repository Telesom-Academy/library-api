import { Router } from "express"
import * as members from "../controllers/members.controller.js"
import { validate } from "../middleware/validate.js"
import { idParamSchema } from "../schemas/book.schema.js"
import { createMemberSchema, updateMemberSchema } from "../schemas/member.schema.js"

export const membersRouter = Router()

membersRouter.get("/", members.list)
membersRouter.get("/:id", validate(idParamSchema, "params"), members.getOne)
membersRouter.post("/", validate(createMemberSchema), members.create)
membersRouter.patch("/:id", validate(idParamSchema, "params"), validate(updateMemberSchema), members.update)
membersRouter.delete("/:id", validate(idParamSchema, "params"), members.remove)
