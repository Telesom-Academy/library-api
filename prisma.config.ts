import "dotenv/config"
import { defineConfig } from "prisma/config"

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
  // Read with ?? so `npm install` (which runs `prisma generate`) works before you create .env.
  // Migrations still need a real DATABASE_URL.
  datasource: { url: process.env.DATABASE_URL ?? "" },
})
