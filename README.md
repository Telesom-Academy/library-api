# [TICKET-W12] Library API: structure, validation and tests

**Client:** Hargeisa Community Library
**Week:** 12 · **Time box:** until next week's Session 1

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

The API works, but everything is in one file, invalid data gets saved, and nobody knows if a change breaks something. Before the library adds more features, the code needs structure, validation and tests. This branch starts from the week 11 solution.

## What to build

**1. Split into layers (MVC):**

```
src/
├── app.ts               # creates the app, adds middleware and routers
├── routes/              # which URL goes to which controller (+ validation)
├── controllers/         # reads the request, calls a service, sends the response
├── services/            # the logic and data access; knows nothing about HTTP
├── schemas/             # Zod schemas for request data
├── middleware/          # validate, errorHandler, notFoundHandler
└── errors/AppError.ts   # an error class that carries an HTTP status
```

**2. Validate every request with [Zod](https://zod.dev/):** body, query and params. Invalid requests get a 400 with field-level details:

```json
{ "error": "Validation failed", "details": [{ "field": "year", "message": "Invalid input: expected number, received string" }] }
```

**3. Handle errors in one place:** services `throw` an `AppError`; one error-handling middleware turns every error into a JSON response. Unknown routes return a JSON 404. Malformed JSON returns 400. Unexpected errors return 500, and only show the error message when `NODE_ENV` isn't `production`.

**4. Add middleware:** `cors`, `morgan` for request logs, and `express.json()`.

**5. Write tests** with [Vitest](https://vitest.dev/) and [Supertest](https://github.com/ladjs/supertest), at least 5, in `tests/`. Add a `resetData()` function so every test starts from the same data.

## Acceptance criteria

- [ ] Code is split into routes, controllers, services and schemas as above
- [ ] Every route validates its input with Zod; invalid input returns 400 with `details`
- [ ] PATCH with an empty body returns 400; PATCH never resets fields that weren't sent
- [ ] Errors are handled by a single error middleware; no `res.status(...)` error responses in controllers
- [ ] Unknown routes and malformed JSON return JSON errors
- [ ] At least 5 passing tests: `npm test`
- [ ] `npm run typecheck` passes

## Definition of done

- [ ] All acceptance criteria met
- [ ] Pushed to your fork on a branch, with a pull request open

## Getting started

```bash
git fetch origin
git switch -c my-week-12 origin/week-12
npm install
npm install zod cors morgan
npm install -D vitest supertest @types/supertest @types/cors @types/morgan
```

Add `"test": "vitest run"` to the `scripts` in `package.json`.

## Hints

- With Zod 4, `schema.partial()` makes every field optional, but fields with `.default()` still get their default. Build the PATCH schema from fields that have no defaults.
- Express 5 passes errors thrown in route handlers to your error middleware, including from `async` handlers.
- An error-handling middleware must take 4 parameters: `(err, req, res, next)`.

## Resources

- [Express: Using middleware](https://expressjs.com/en/guide/using-middleware.html)
- [Express: Error handling](https://expressjs.com/en/guide/error-handling.html)
- [Zod docs](https://zod.dev/)
- [Vitest guide](https://vitest.dev/guide/)

---

## Running this solution

```bash
npm install
npm run dev     # API on http://localhost:3000
npm test        # 17 tests
```
