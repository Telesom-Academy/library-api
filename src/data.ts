// In-memory data. It resets every time the server restarts.
// In week 13 this moves into a real PostgreSQL database.

export type Book = {
  id: number
  title: string
  author: string
  year: number
  genre: string
  copies: number
}

export type Member = {
  id: number
  name: string
  email: string
  joinedAt: string // ISO date, e.g. "2026-09-01"
}

const seedBooks: Book[] = [
  { id: 1, title: "Things Fall Apart", author: "Chinua Achebe", year: 1958, genre: "fiction", copies: 3 },
  { id: 2, title: "Season of Migration to the North", author: "Tayeb Salih", year: 1966, genre: "fiction", copies: 2 },
  { id: 3, title: "Maps", author: "Nuruddin Farah", year: 1986, genre: "fiction", copies: 4 },
  { id: 4, title: "Clean Code", author: "Robert C. Martin", year: 2008, genre: "programming", copies: 1 },
  { id: 5, title: "Eloquent JavaScript", author: "Marijn Haverbeke", year: 2011, genre: "programming", copies: 2 },
  { id: 6, title: "Sapiens", author: "Yuval Noah Harari", year: 2011, genre: "history", copies: 0 },
]

const seedMembers: Member[] = [
  { id: 1, name: "Amina Yusuf", email: "amina@example.com", joinedAt: "2026-09-01" },
  { id: 2, name: "Hassan Ali", email: "hassan@example.com", joinedAt: "2026-10-15" },
]

export const db = {
  books: structuredClone(seedBooks),
  members: structuredClone(seedMembers),
}

// Puts the data back to the seed. Tests call this before each test.
export function resetData() {
  db.books = structuredClone(seedBooks)
  db.members = structuredClone(seedMembers)
}
