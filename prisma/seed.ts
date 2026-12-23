// Run with: npx prisma db seed
import { prisma } from "../src/db.js"

export const seedBooks = [
  { title: "Things Fall Apart", author: "Chinua Achebe", year: 1958, genre: "fiction", copies: 3 },
  { title: "Season of Migration to the North", author: "Tayeb Salih", year: 1966, genre: "fiction", copies: 2 },
  { title: "Maps", author: "Nuruddin Farah", year: 1986, genre: "fiction", copies: 4 },
  { title: "Clean Code", author: "Robert C. Martin", year: 2008, genre: "programming", copies: 1 },
  { title: "Eloquent JavaScript", author: "Marijn Haverbeke", year: 2011, genre: "programming", copies: 2 },
  { title: "Sapiens", author: "Yuval Noah Harari", year: 2011, genre: "history", copies: 0 },
]

export const seedMembers = [
  { name: "Amina Yusuf", email: "amina@example.com" },
  { name: "Hassan Ali", email: "hassan@example.com" },
]

export async function seed() {
  await prisma.$executeRaw`TRUNCATE "Loan", "Book", "Member" RESTART IDENTITY CASCADE`
  await prisma.book.createMany({ data: seedBooks })
  await prisma.member.createMany({ data: seedMembers })
}

// Only run when called directly, not when imported by the tests
if (import.meta.url === `file://${process.argv[1]}`) {
  seed()
    .then(() => console.log("Database seeded"))
    .finally(() => prisma.$disconnect())
}
