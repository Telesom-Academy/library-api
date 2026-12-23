import request from "supertest"
import { SEED_PASSWORD } from "../prisma/seed.js"
import { app } from "../src/app.js"

// Returns a supertest agent that keeps the login cookie, like a browser would
export async function loginAs(email: "amina@example.com" | "hassan@example.com" | "librarian@example.com") {
  const agent = request.agent(app)
  const res = await agent.post("/auth/login").send({ email, password: SEED_PASSWORD })
  if (res.status !== 200) throw new Error(`Login failed for ${email}: ${res.status}`)
  return agent
}
