# PaperTrail notes

## Decisions

- Use Next.js, TypeScript, Prisma and SQLite. Prisma is new to me.
- Keep the business date in one place and test business rules separately from the UI and database.
- Review each step before committing. For Part 1 steps 3–7 I requested separate tested commits without intermediate stops.
- Holds do not change deadlines. Held orders can be late or at risk. Delivered orders are neither.
- Calculate deadlines from the service target alone. Keep neededBy separate.
- Reset stageSince to the simulated business date when releasing a hold.
- Trim email and reference input and match both case-insensitively.
- Show customers the expected date and a generic hold explanation. Keep internal reasons private.
- Record only changes made in the app. Use the simulated date (2027-01-11) with the real clock time for history.

- Trim and lowercase emails on import and lookup. Keep PT-1007 and PT-1008 as distinct orders.
- Preserve PT-1009's null hold reason. Show "Reason not recorded" internally and require reasons for new holds.

## Setup

- My first setup script assumed Prisma would create the missing SQLite file. A clean Windows clone failed at migrate deploy. Setup now opens the file in append mode first, preserving any existing data.

- Next.js appended generated instructions to AGENTS.md on first run. Restored the working rules and disabled those additions in next.config.ts.
- TypeScript, Prisma validation, a SQLite SELECT 1 query and the production build passed. The development server started but its HTTP check timed out. The production server returned HTTP 200 with the PaperTrail heading.

## Step 2

- Added working-day, due-date and deadline status functions. All nine example-based tests passed in Los Angeles and Kolkata timezones using Node 24. Type checking and the production build passed.
- Neither input file was visible in SYAM. The tests use the agreed rules and examples, without loading orders.json.

## Part 1 choices for review

- Copied both inputs from Downloads into SYAM. The seed keeps existing references untouched on repeat setup (review choice).
- Review choice for step 5: history uses server local clock time with the simulated date. Sort by change ID to preserve sequence across midnight. Stale versions return HTTP 409.
- Customer status shows the original expected date, including for overdue or delivered orders. No revised date is inferred.

## Part 2

- An AI assistant suggested the ranking rule. I reviewed it and adopted it for Today’s 10.
- Consider every undelivered order. Use the earlier of the service deadline and neededBy for ranking only. First take dates from today through two working days ahead, then past dates, then remaining dates. Within each group use ascending dates, later stages first on ties, then ascending reference. Take at most ten.
- Implementation choices for review: use heldFrom for a held order's stage tie-break. Use calendar dates as supplied, including weekend customer requests. If the dates coincide, cite the service deadline. Held orders call for resolving or chasing the hold.

## Render demo

- Production uses the shared Basic Auth username `ops` and the server-side `OPS_PASSWORD`. Missing or blank configuration returns 503 for operations. Customer lookup stays public and local development skips authentication.
- The build seeds SQLite. Render Free discards runtime edits on spin-down, restart or redeploy.

## UI polish

- The count shortcuts show totals across all orders and start a new filter. Reference search matches partial references regardless of case and combines with both filters.
- Customer progress uses the step number and a pause flag. On hold, the tracker pauses at the stage the order left. Names, requested dates and hold reasons stay on the operations side.

## Unfinished

- The README uses the recorded prompts and Git timestamps. Total hands-on time and a personal point of confusion were not recorded. The manual walkthrough and demo video remain on the checklist.
