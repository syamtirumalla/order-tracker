# PaperTrail

An order tracker built with Next.js, TypeScript, Prisma and SQLite. The sample contains 12 invented orders, 11 of them open.

## Live demo

- [Customer status](https://order-tracker-z6po.onrender.com/status) (`/status`) is public. Try `PT-1003` with `mei.tanaka@example.com`.
- [Operations](https://order-tracker-z6po.onrender.com) and [Today’s 10](https://order-tracker-z6po.onrender.com/today) require the username `ops` and the password shared in my submission.

The demo runs on Render’s free plan. The first load can take a minute or two, and the data resets to the sample orders after a restart.

## Run and test

Use Node.js 24 and npm. From the cloned project directory run

```sh
npm ci
npm run setup
npm run dev
```

Setup generates Prisma Client, creates the SQLite file if missing, runs migrations and imports the sample. The npm postsetup hook runs the test suite. Repeating setup keeps existing orders and history. Tests use temporary databases.

Open [Operations](http://localhost:3000/), [Today’s 10](http://localhost:3000/today) or [Customer status](http://localhost:3000/status). If Next.js chooses a different port, use the address it prints. Try customer reference `PT-1003` with `mei.tanaka@example.com`.

Run `npm test` to repeat the tests, `npm run typecheck` to check TypeScript and `npm run build` for a production build. Local development (`npm run dev`) skips authentication. Use the production server for hosting.

## Host the demo on Render Free

Connect the repository to a new [Render Web Service](https://render.com/docs/web-services). Select the Node runtime and Free instance. Use the repository root and these settings.

| Setting | Value |
| --- | --- |
| Build command | `npm ci --include=dev && npm run setup && npm run build` |
| Start command | `npm start -- --hostname 0.0.0.0 --port $PORT` |
| Health check path | `/status` |
| Environment variable `NODE_VERSION` | `24.16.0` |
| Environment variable `OPS_PASSWORD` | Set a strong, unique password in the Render dashboard. Keep it out of Git and share it privately with reviewers. |

Use the HTTPS URL. Share `/status` with customers. Both that page and `/api/status` are public. The lookup still requires a matching reference and email.

In production, [the proxy](proxy.ts) protects `/`, `/today` and `/api/move` with HTTP Basic Auth. Enter username `ops` and the value of `OPS_PASSWORD` in the browser prompt. Missing or incorrect credentials trigger a 401 challenge. An unset or blank password disables operations with HTTP 503 while customer lookup stays available. This is a shared demo login. Staff still type their names for history.

**Data resets on Render Free.** The build seeds SQLite with the 12 sample orders. [Render discards local filesystem changes](https://render.com/docs/free) on restart, redeploy or idle spin-down (after 15 minutes without inbound traffic). The next instance starts from the built sample database. Changes to stages, holds and history disappear. Use invented data only.

## Rules and data decisions

- [The business date](lib/deadlines.ts) is Monday 11 January 2027. Day 1 is the first weekday after receipt. Count weekday holidays. The targets are 10 working days for police certificates, 7 for apostilles and 3 for fingerprinting. UTC calendar operations avoid local date shifts.
- An open order is late after its due date and at risk from today through two working days ahead. Holds keep the deadline and warnings. Delivered orders get neither warning. Only Today’s 10 uses `neededBy`.
- Orders advance one stage at a time. A hold needs a reason and a release restores the previous stage, resetting `stageSince`. PT-1009 arrived without a reason. The database retains null and staff see “Reason not recorded”.
- Only in-app moves create history. Each entry uses a typed name, the simulated date and the server’s real local clock time. Change IDs preserve sequence. A version check rejects stale moves. The order update and history insert share a transaction.
- References and emails are trimmed and matched case-insensitively. PT-1003’s email is normalized at import. PT-1007 and PT-1008 remain separate because their references differ.
- The customer lookup returns a plain-language status and the original expected date. Holds have a generic message. A wrong reference and a wrong email produce the same error.
- On Today’s 10, a held order uses its previous stage for ties. References sort ascending. A weekend customer request keeps its calendar date. Equal dates are shown as the service deadline.

## Part 2 — Today’s 10

An AI assistant suggested this rule. I reviewed it and adopted it.

For each undelivered order, the [ranking function](lib/today.ts) takes the earlier of the service deadline and the customer’s requested date. If there’s no request, it uses the service deadline. It puts dates from today through the next two working days first, then missed dates, then everything else. Each group starts with the earliest date. Ties favour the later stage, then the lower reference. The page shows up to ten orders with a reason and a suggested action.

This gives the team a chance to prevent a missed commitment while there’s still time. For example, PT-1011 needs attention by 14 January even though its service deadline is 22 January. A later stage can also mean fewer steps remain.

The risk is that ten new urgent orders every morning could keep an overdue order off the list indefinitely. I’d ask the operations lead, “How overdue can an order get before you’d always make room for it today?”

## What I learned about Prisma

Prisma was new to me. I asked the AI assistant to explain it in small steps using this project. The [schema](prisma/schema.prisma) describes the orders and their history. A migration creates the tables in SQLite. The [import script](lib/import-orders.ts) uses Prisma Client to add missing orders without overwriting existing edits.

The [move handler](lib/move.ts) shows how two safeguards work together. The version check stops two people from advancing the same version of an order. The transaction rolls back the move if saving its history fails.

## What confused me

The concrete setup issue was why a migration worked in the project folder but failed on a fresh Windows clone. The AI assistant’s first script assumed Prisma would create the SQLite file. The existing database hid that assumption. Opening the file in append mode before migrating fixed the clean install and preserved existing data. I didn’t record a separate point of personal confusion.

## AI use and verification

I asked the assistant to inspect the sample, explain unclear rules, implement the app, write tests and draft the README. I chose how holds affect deadlines, how to handle duplicate-looking records and missing hold reasons, and what customers should see. I reviewed the proposed ranking rule and asked for verification on a fresh clone.

The assistant ran the checks. It verified customer privacy, conflicting moves and the ranked list over HTTP. After it marked PT-1010 delivered in the test copy, PT-1004 entered the ten.

After adding Basic Auth, the assistant ran all 31 tests and the production build in a clean Windows copy. It checked all five routes over HTTP in production with and without a configured password and in local development. A live Render deployment remains unverified.

## Unfinished work and next checks

The submission video and a manual browser walkthrough remain on the checklist. Next I’d compare the ranking with the sample, try moving the same order from two tabs and check the layout on a phone. After deployment, check the sign-in prompt and public customer lookup in separate private windows. Durable storage and individual staff accounts are outside this demo.

## Time spent

The first setup commit and the Part 2 commit were about 21 minutes apart on 29 December 2026. That interval excludes earlier planning and later verification. I don’t have a recorded total for hands-on time.
