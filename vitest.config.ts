import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    env: {
      NODE_ENV: "test",
      // Tests use a separate database so they never touch your dev data
      DATABASE_URL: process.env.TEST_DATABASE_URL ?? "postgresql://postgres:postgres@localhost:5432/library_test",
    },
    // All test files share one database, so run them one at a time
    fileParallelism: false,
    setupFiles: ["./tests/setup.ts"],
    globalSetup: ["./tests/global-setup.ts"],
  },
})
