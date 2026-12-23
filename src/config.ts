import "dotenv/config"

const secret = process.env.JWT_SECRET
if (!secret && process.env.NODE_ENV === "production") {
  throw new Error("JWT_SECRET must be set in production")
}

export const config = {
  jwtSecret: secret ?? "dev-only-secret-change-me",
  jwtExpiresIn: "7d" as const,
  cookieName: "token",
  isProduction: process.env.NODE_ENV === "production",
}
