# PaperTrail

A local order tracker built with Next.js, TypeScript, Prisma and SQLite. The sample contains 12 invented orders, 11 of them open.

## Run and test

Use Node.js 24 and npm. From the cloned project directory run

```sh
npm ci
npm run setup
npm run dev
```

Setup generates Prisma Client, creates the SQLite file if missing, runs migrations and imports the sample. The npm postsetup hook runs the test suite. Repeating setup keeps existing orders and history. Tests use temporary databases.

Open [Operations](http://localhost:3000/), [Today’s 10](http://localhost:3000/today) or [Customer status](http://localhost:3000/status). If Next.js chooses a different port, use the address it prints. Try customer reference `PT-1003` with `mei.tanaka@example.com`.

Run `npm test` to repeat the tests, `npm run typecheck` to check TypeScript and `npm run build` for a production build. Keep this demo private. Operations and move requests have no login.

## Rules and data decisions

- [The business date](lib/deadlines.ts) is Monday 11 January 2027. Day 1 is the first weekday after receipt. Count weekday holidays. The targets are 10 working days for police certificates, 7 for apostilles and 3 for fingerprinting. UTC calendar operations avoid local date shifts.
- An open order is late after its due date and at risk from today through two working days ahead. Holds keep the deadline and warnings. Delivered orders get neither warning. Only Today’s 10 uses `neededBy`.
- Orders advance one stage at a time. A hold needs a reason and a release restores the previous stage, resetting `stageSince`. PT-1009 arrived without a reason. The database retains null and staff see “Reason not recorded”.
- Only in-app moves create history. Each entry uses a typed name, the simulated date and the server’s real local clock time. Change IDs preserve sequence. A version check rejects stale moves. The order update and history insert share a transaction.
- References and emails are trimmed and matched case-insensitively. PT-1003’s email is normalized at import. PT-1007 and PT-1008 remain separate because their references differ.
- The customer lookup returns a plain-language status and the original expected date. Holds have a generic message. A wrong reference and a wrong email produce the same error.
- On Today’s 10, a held order uses its previous stage for ties. References sort ascending. A weekend customer request keeps its calendar date. Equal dates are shown as the service deadline.

## AI use

An AI assistant helped inspect the sample, implement the application, write tests and draft documentation. I reviewed and adopted the AI-suggested ranking rule for Today’s 10. I also chose how to handle the duplicate-looking orders, email formatting and missing hold reason.

The assistant ran the automated checks. Its initial setup script assumed Prisma would create the SQLite file. Testing a clean Windows clone exposed the failure. The revised script opens the file in append mode before migrating, preserving existing data.

## Unfinished work and next checks

The personal sections below and the submission video remain to be completed. Next, review the ranked list against the sample, try conflicting edits in two browser tabs and check the layout on a small screen.

## My Part 2 explanation (up to 200 words)

<!-- Explain the selection and why, a case where it would pick badly and a question for the operations lead. -->

## What I learned about Prisma

<!-- Include how you learned it. -->

## What confused me

## Time spent
