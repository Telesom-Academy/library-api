import "dotenv/config"
import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "./generated/prisma/client.js"

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })

// One shared client for the whole app.
// `omit` keeps passwordHash out of every query result unless we ask for it on purpose.
export const prisma = new PrismaClient({ adapter, omit: { member: { passwordHash: true } } })
