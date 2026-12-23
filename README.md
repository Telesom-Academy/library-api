# [TICKET-W11] Library API: books and members

**Client:** Hargeisa Community Library
**Week:** 11 · **Time box:** until next week's Session 1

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

The library tracks books and members in a paper notebook. They want an API that a website and a phone app can both use later. This week you build the first version, with data kept in memory.

## What to build

A REST API with Express and TypeScript, using the data in [`src/data.ts`](src/data.ts). One route (`GET /books`) is done for you in [`src/app.ts`](src/app.ts).

| Method | Path | Does | Success |
| --- | --- | --- | --- |
| GET | `/books` | List books. Filters: `?author=` (part of the name, any case), `?genre=`, `?available=true` (copies above 0) | 200 |
| GET | `/books/:id` | One book | 200 |
| POST | `/books` | Create a book. `title`, `author` and `year` are required; `genre` defaults to `"general"`, `copies` to 1 | 201 |
| PATCH | `/books/:id` | Change only the fields sent | 200 |
| DELETE | `/books/:id` | Delete a book | 204 |
| GET | `/members` | List members | 200 |
| GET | `/members/:id` | One member | 200 |
| POST | `/members` | Create a member. `name` and `email` are required; `joinedAt` is today | 201 |
| PATCH | `/members/:id` | Change only the fields sent | 200 |
| DELETE | `/members/:id` | Delete a member | 204 |

Errors are JSON, like `{ "error": "Book not found" }`:

- **400** when required fields are missing
- **404** when the id doesn't exist
- **409** when creating a member with an email that's already used

## Acceptance criteria

- [ ] All 10 routes work as in the table, with the right status codes
- [ ] The three book filters work, alone and together
- [ ] Errors return JSON with an `error` message
- [ ] `npm run typecheck` passes
- [ ] A Postman collection with a request for every route, exported to `postman/library-api.postman_collection.json`

## Definition of done

- [ ] All acceptance criteria met
- [ ] Pushed to your fork on a branch, with a pull request open

## Getting started

```bash
git clone https://github.com/<you>/library-api.git
cd library-api
git switch -c my-week-11
npm install
npm run dev
```

The API runs at http://localhost:3000. `npm run dev` restarts it whenever you save a file. Data resets on every restart.

## Hints

- `req.params.id` is a string: use `Number(req.params.id)`.
- `req.query.author` can be a string, an array or missing: check `typeof author === "string"`.
- After sending a response with `res.status(404).json(...)`, `return` so the code below doesn't run.

## Resources

- [Express: Routing](https://expressjs.com/en/guide/routing.html)
- [MDN: HTTP response status codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status)
- [Postman Learning Center](https://learning.postman.com/)

---

## Running this solution

```bash
npm install
npm run dev
```
