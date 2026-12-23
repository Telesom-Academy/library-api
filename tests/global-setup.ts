import { execSync } from "node:child_process"

// Runs once before all tests: brings the test database up to date with your migrations.
export default function setup() {
  if (process.env.SKIP_TEST_MIGRATE) return
  execSync("npx prisma migrate deploy", {
    stdio: "inherit",
    env: { ...process.env, DATABASE_URL: process.env.TEST_DATABASE_URL ?? "postgresql://postgres:postgres@localhost:5432/library_test" },
  })
}
