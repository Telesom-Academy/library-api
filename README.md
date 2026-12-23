# [TICKET-W14] Library API: accounts, roles and security

**Client:** Hargeisa Community Library
**Week:** 14 · **Time box:** until next week's Session 1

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

Right now anyone can delete books or read every member's details. The library needs accounts: members log in to borrow and see their own loans; librarians manage everything. This branch starts from the week 13 solution.

## What to build

**1. Accounts.** Add `passwordHash` and `role` (`MEMBER` or `LIBRARIAN`) to `Member`.

| Method | Path | Does |
| --- | --- | --- |
| POST | `/auth/signup` | `{ name, email, password }` → creates a `MEMBER` and logs them in (201) |
| POST | `/auth/login` | `{ email, password }` → logs in (200), or 401 |
| POST | `/auth/logout` | Clears the login cookie (204) |
| GET | `/auth/me` | The logged-in member (200), or 401 |

- Hash passwords with bcrypt. Never store or return the plain password or the hash.
- On login, issue a **JWT** and send it in an **httpOnly cookie** (not in the response body).
- Wrong password and unknown email return the **same** error message.

**2. Permissions:**

| Who | Books | Members | Loans |
| --- | --- | --- | --- |
| Visitor (not logged in) | Browse | No access | No access |
| Member | Browse | Only themselves, via `/auth/me` | Borrow for themselves; see and return only their own |
| Librarian | Create, update, delete | Full access | Everything, including `/loans/overdue` |

Not logged in → **401**. Logged in but not allowed → **403**. A member asking for someone else's loan → **404**.

**3. Security basics:** `helmet` for security headers; rate-limit `/auth/login` and `/auth/signup`; a body-size limit on `express.json()`; CORS that allows your frontend's origin with credentials; `JWT_SECRET` from `.env`, never in code.

## Acceptance criteria

- [ ] Signup, login, logout and me work; passwords are hashed
- [ ] The JWT travels in an httpOnly cookie
- [ ] Every route follows the permissions table, with 401, 403 and 404 as above
- [ ] `passwordHash` never appears in any response
- [ ] helmet, rate limiting and a body-size limit are on
- [ ] Tests cover signup, login, a 401, a 403 and a member trying to reach another member's loan: `npm test`
- [ ] Connect a simple React log-in page to the API (the cookie must be sent with `credentials: "include"`)

## Definition of done

- [ ] All acceptance criteria met
- [ ] Pushed to your fork on a branch, with a pull request open

## Getting started

```bash
git fetch origin
git switch -c my-week-14 origin/week-14
npm install
npm install bcryptjs jsonwebtoken cookie-parser helmet express-rate-limit
npm install -D @types/jsonwebtoken @types/cookie-parser
```

Add the fields to the schema, then `npx prisma migrate dev --name auth`. Re-seed with passwords for each account.

## Hints

- `bcryptjs` is a pure-JavaScript bcrypt, so it installs everywhere, including Windows, with no build tools.
- Write two middlewares: `requireAuth` (reads and verifies the cookie, sets `res.locals.user`) and `requireRole("LIBRARIAN")`.
- Prisma's `omit` option on the client can hide `passwordHash` from every query by default.
- Cookie options: `httpOnly: true`, `sameSite: "lax"`, `secure: true` in production.

## Resources

- [jwt.io: Introduction to JWT](https://jwt.io/introduction)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [jsonwebtoken on GitHub](https://github.com/auth0/node-jsonwebtoken)
- [Helmet docs](https://helmetjs.github.io/)

---

## Running this solution

You need PostgreSQL. Create two databases, one for development and one for tests:

```bash
createdb library
createdb library_test
cp .env.example .env          # set JWT_SECRET, and check the connection strings
npm install                   # also generates the Prisma client
npx prisma migrate deploy     # creates the tables (both migrations)
npm run db:seed               # sample data; every account's password is password123
npm run dev                   # API on http://localhost:3000
npm test                      # migrates library_test, then runs 36 tests
```

Seed accounts: `librarian@example.com` (LIBRARIAN), `amina@example.com` and `hassan@example.com` (MEMBER).

Try it with curl (the `-c`/`-b` flags save and send the login cookie):

```bash
curl -c cookies.txt -H "Content-Type: application/json" -d '{"email":"librarian@example.com","password":"password123"}' localhost:3000/auth/login
curl -b cookies.txt localhost:3000/loans/overdue
```
