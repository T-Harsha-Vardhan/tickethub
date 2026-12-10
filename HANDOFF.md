# HANDOFF: read this first, then continue

This file lets a new Claude session continue exactly where the last one stopped.
The previous session ran on the user's Windows PC. The user is now continuing on a Mac.

## Who the user is and how to teach them

- Harsha. Early-stage Node.js backend learner. Goal: get a backend job. Studies about 8 hours a day (four 2-hour sessions).
- Already knows (do NOT re-teach): Express 5 basics, routers, central error handling, Mongo/Mongoose CRUD, bcrypt, JWT access and refresh tokens, cookies, auth middleware.
- Knows little or nothing about: SQL (learned the basics here), tests, Docker, deployment, caching, queues.
- **Plain JavaScript only for now.** TypeScript only after they are comfortable (gradually, JSDoc and `@ts-check` first).
- **Hates theory-first teaching.** Teach by building. Give theory only just in time, in two or three lines, when the code needs it.
- **Easily overwhelmed.** Give ONE small step at a time, with a runnable example, then wait for them to report back. Do not dump the whole plan on them.
- The user writes the code. Claude reviews it and gives the next step. Read their actual files to check them, because they have had real bugs (a missing import, a wrong import of `validate` from `zod`, and a lost validation middleware on a route).
- Be honest about timelines. About 4 weeks gets a strong junior who can interview for junior and some mid-level startup roles. It does not make a true mid-level engineer.
- Keep a `BOTTLENECKS.md` habit (not started yet): when something blocks them, log what they tried, then learn exactly that.
- The user's global instructions ask for a one-line "Want to learn how this works? Type /teach-me." offer at the end of a meaningful code change.

## End goal

A live, deployed ticket-booking backend (**TicketHub**) on their GitHub, which they can explain in a job interview.

## Roadmap (one step at a time)

| Step | Build | Skill |
|---|---|---|
| 1 | Express API | basics |
| 2-3 | Postgres install and SQL basics | SQL |
| 4 | Express connected to Postgres (events) | pg, Pool |
| 5 | Zod validation and layered structure | validation, architecture |
| 6A | Users table and register | bcrypt, unique constraint |
| 6B | Login, JWT access and refresh in cookies, `requireAuth` | auth on Postgres |
| 6C | Roles: only admins can create events | authorization |
| 7 | Search, filters, pagination, 1M-row `EXPLAIN` and index test | indexes |
| 8 | Bookings in a transaction, 50 parallel requests test, no double-selling | transactions, locking (core of the project) |
| 9 | Automated tests with a test database | testing |
| 10 | Logging, config validation, Docker | production basics |
| 11 | Deploy live, CI/CD | deployment |
| 12 | Redis cache and rate limiting | speed, abuse protection |
| 13 | Background jobs (confirmation emails) | queues, retries |
| 14 | Stripe test webhook | webhooks, idempotency |
| 15 | Load test with before/after numbers | bottlenecks |
| 16 | Security pass, README, resume, mock interviews | getting hired |

Then TypeScript on this same project, gradually.

## Status

- Done: Steps 1 to 5, Step 6A (register works: 201, duplicate email 409, bad input 400, hash stored).
- Step 6B part 1 done: `POST /auth/login` checks the password with `bcrypt.compare`. Tested: 200 for correct, same 401 message for wrong password and unknown email.
- **Step 6B part 2 is next: issue the tokens.** The user had already done: `npm install jsonwebtoken cookie-parser`, added `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` to `.env`, and added `app.use(cookieParser())` after `express.json()` in `server.js`. Verify these in the code before continuing.
  1. Create `src/utils/tokens.js` that signs the access token (15 minutes) and refresh token (7 days).
  2. In `login`, set both as cookies (`httpOnly`, `sameSite`, `secure` only in production).
  3. Create `src/middlewares/auth.middleware.js` with `requireAuth`, which reads the access cookie and sets `req.user`.
  4. Add a refresh route and a logout route.
  5. Add `GET /auth/me`, protected by `requireAuth`, to prove it works.
- Then Step 6C: `requireRole("admin")`, protect `POST /events`.

## Decisions already made (do not re-litigate)

- Folder layering: `routes -> controllers -> repositories`. Only repositories contain SQL (`pool.query`). The user chose the name `repositories` instead of `models`. A `services` layer is added later, when bookings need it.
- `package-lock.json` is in `.gitignore` (the user decided this after two explanations). Use `npm install`, not `npm ci`, in CI and Docker later.
- `.env` is gitignored and holds secrets. Never commit it. The user needs to recreate it on each machine.
- Response style: return bare objects (`res.status(201).json(user)`), not `{ data: ... }`. **`register` in `auth.controller.js` still wraps in `{ data }`. Change it to match.**
- Same error message for unknown email and wrong password, so attackers cannot discover which emails exist.
- Registering never accepts `role` from the request. The database default makes everyone `user`.
- Windows note from before: they use Git Bash and test with `curl`.

## Code layout (`src/`)

- `server.js`: Express app, mounts `/health`, `/events`, `/auth`, then the error middleware last.
- `db.js`: the `pg` Pool, reading `DATABASE_URL`.
- `middlewares/`: `error.middleware.js` (23514 returns 400, 23505 returns 409, otherwise 500) and `validate.middleware.js` (Zod `safeParse` factory).
- `schemas/`: `event.schema.js`, `auth.schema.js` (`registerSchema`, `loginSchema`).
- `repositories/`: `event.repository.js`, `user.repository.js` (`createUser`, `findByEmail`).
- `controllers/` and `routes/`: `event.*` and `auth.*`.
- `db/schema.sql` (at the project root `db/` folder): `events` and `users` tables, `CREATE TABLE IF NOT EXISTS`.

Facts that surprise beginners, already explained once: `pg` returns BIGINT and NUMERIC as strings; `CHECK` constraint violations are error code 23514; sequences never reuse ids; `RETURNING` is needed to get the inserted row.

## Run it on a Mac

```bash
brew install node@22 git postgresql@17
brew services start postgresql@17
git clone <repo-url> tickethub && cd tickethub
npm install
createdb tickethub
psql tickethub -f db/schema.sql
```

Create `.env` (Homebrew Postgres has no password and uses the Mac username):

```
DATABASE_URL=postgres://localhost:5432/tickethub
JWT_ACCESS_SECRET=<generate a new long random string>
JWT_REFRESH_SECRET=<generate a different long random string>
```

Generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Start the server:

```bash
node --env-file=.env --watch src/server.js
```

Restart it by hand after editing `.env`; `--watch` ignores `.env`.
Test users from the Windows machine do not exist here, so register again with curl.
(Docker is not set up on either machine yet. It comes in Step 10.)

## Other files (on the Windows PC only, not in this repo)

`D:\learnings\backend-fp\` holds `ROADMAP.md` (4-week plan), `ROADMAP-80-20.md`, and `transcripts/` (31 playlist transcripts for a "backend from first principles" series, plus one learning-how-to-learn video). Copy them over if wanted.
