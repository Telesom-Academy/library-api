// Run with: npx prisma db seed
import bcrypt from "bcryptjs"
import { prisma } from "../src/db.js"

export const seedBooks = [
  { title: "Things Fall Apart", author: "Chinua Achebe", year: 1958, genre: "fiction", copies: 3 },
  { title: "Season of Migration to the North", author: "Tayeb Salih", year: 1966, genre: "fiction", copies: 2 },
  { title: "Maps", author: "Nuruddin Farah", year: 1986, genre: "fiction", copies: 4 },
  { title: "Clean Code", author: "Robert C. Martin", year: 2008, genre: "programming", copies: 1 },
  { title: "Eloquent JavaScript", author: "Marijn Haverbeke", year: 2011, genre: "programming", copies: 2 },
  { title: "Sapiens", author: "Yuval Noah Harari", year: 2011, genre: "history", copies: 0 },
]

// Every seed account's password is "password123". Development only!
export const SEED_PASSWORD = "password123"
const passwordHash = bcrypt.hashSync(SEED_PASSWORD, 10)

export const seedMembers = [
  { name: "Amina Yusuf", email: "amina@example.com", passwordHash, role: "MEMBER" as const },
  { name: "Hassan Ali", email: "hassan@example.com", passwordHash, role: "MEMBER" as const },
  { name: "Librarian", email: "librarian@example.com", passwordHash, role: "LIBRARIAN" as const },
]

export async function seed() {
  await prisma.$executeRaw`TRUNCATE "Loan", "Book", "Member" RESTART IDENTITY CASCADE`
  await prisma.book.createMany({ data: seedBooks })
  await prisma.member.createMany({ data: seedMembers })
}

// Only run when called directly, not when imported by the tests
if (import.meta.url === `file://${process.argv[1]}`) {
  seed()
    .then(() => console.log("Database seeded. Log in as librarian@example.com / password123"))
    .finally(() => prisma.$disconnect())
}
