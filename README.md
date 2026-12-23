# [TICKET-W13] Library API: PostgreSQL, Prisma and loans

**Client:** Hargeisa Community Library
**Week:** 13 · **Time box:** until next week's Session 1

## Branches

This repo grows over four weeks. Each week starts from the previous week's solution.

| Branch | What it is |
| --- | --- |
| `main` | Week 11 starter |
| `week-11-solution` | Week 11 solution |
| `week-12` | Week 12 starter |
| `week-12-solution` | Week 12 solution |
| `week-13` | Week 13 starter |
| `week-13-solution` | Week 13 solution |
| `week-14` | Week 14 starter |
| `week-14-solution` | Week 14 solution |

Don't open a solution branch until you've submitted that week.

## Context

Every restart wipes the library's data. It's time for a real database. The library also wants to lend books: track who borrowed what, when it's due, and which loans are overdue. This branch starts from the week 12 solution.

## What to build

**1. Move the data into PostgreSQL with [Prisma](https://www.prisma.io/docs).** Replace `src/data.ts` with three models: `Book`, `Member` and `Loan`. A loan belongs to one book and one member; a book and a member each have many loans. Seed the database with the same books and members.

**2. Add loans:**

| Method | Path | Does | Success |
| --- | --- | --- | --- |
| POST | `/loans` | Lend a book: `{ bookId, memberId, days? }`. Due in `days` (default 14). Takes one copy off the shelf | 201 |
| GET | `/loans` | List loans. Filters: `?memberId=`, `?active=true` (not returned yet) | 200 |
| PATCH | `/loans/:id/return` | Return a book. Sets `returnedAt` and puts the copy back | 200 |
| GET | `/loans/overdue` | Loans past `dueAt` and not returned, oldest first | 200 |

- No copies left → **409**. Book or member missing → **404**. Returning twice → **409**.
- Lending and returning change two tables, so do each in a **transaction**.
- Loans include the book's title and the member's name.

**3. Paginate every list endpoint** with `?page=` (default 1) and `?limit=` (default 10, max 50). Lists return:

```json
{ "data": [ ... ], "page": 1, "limit": 10, "total": 6, "totalPages": 1 }
```

**4. Map database errors:** a missing record (Prisma `P2025`) → 404; a duplicate email (`P2002`) → 409.

**5. Tests run against a separate test database** and every test starts from fresh seed data.

## Acceptance criteria

- [ ] Data lives in PostgreSQL; restarting the server keeps it
- [ ] `Book`, `Member` and `Loan` models with the relations above, created by a migration
- [ ] `npm run db:seed` fills the database with the seed data
- [ ] The four loan routes work as in the table, using transactions for lending and returning
- [ ] All list endpoints are paginated
- [ ] Tests cover loans, including overdue loans, and pass: `npm test`

## Definition of done

- [ ] All acceptance criteria met
- [ ] Pushed to your fork on a branch, with a pull request open

## Getting started

You need PostgreSQL running locally (or a free database on [Railway](https://railway.com/) or [Neon](https://neon.com/)).

```bash
git fetch origin
git switch -c my-week-13 origin/week-13
npm install
npm install @prisma/client @prisma/adapter-pg pg dotenv
npm install -D prisma @types/pg
npx prisma init
createdb library && createdb library_test
```

Then:

1. Put your connection string in `.env` as `DATABASE_URL`.
2. Write your models in `prisma/schema.prisma`.
3. `npx prisma migrate dev --name init` creates the tables and generates the client.
4. Write `prisma/seed.ts` and run it with `npx prisma db seed`.
5. `npx prisma studio` opens a browser view of your data.

## Hints

- Prisma 7 needs a driver adapter: `new PrismaClient({ adapter: new PrismaPg({ connectionString }) })`.
- `skip: (page - 1) * limit, take: limit` gets one page; run `count()` with the same `where` for the total.
- `prisma.$transaction(async (tx) => { ... })`: use `tx`, not `prisma`, inside it.
- Register `/loans/overdue` before any `/loans/:id` route.

## Resources

- [Prisma: Getting started](https://www.prisma.io/docs/getting-started)
- [Prisma: Relations](https://www.prisma.io/docs/orm/prisma-schema/data-model/relations)
- [Prisma: Transactions](https://www.prisma.io/docs/orm/prisma-client/queries/transactions)
- [SQLBolt](https://sqlbolt.com/)

---

## Running this solution

You need PostgreSQL. Create two databases, one for development and one for tests:

```bash
createdb library
createdb library_test
cp .env.example .env          # check the connection strings match your setup
npm install                   # also generates the Prisma client
npx prisma migrate deploy     # creates the tables
npm run db:seed               # adds the sample books and members
npm run dev                   # API on http://localhost:3000
npm test                      # migrates library_test, then runs 26 tests
```

`npm run db:studio` opens Prisma Studio to browse the data.
