import { afterAll, beforeEach } from "vitest"
import { seed } from "../prisma/seed.js"
import { prisma } from "../src/db.js"

// Fresh seed data before every test
beforeEach(async () => {
  await seed()
})

afterAll(async () => {
  await prisma.$disconnect()
})
