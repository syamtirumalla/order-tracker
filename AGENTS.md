# Working rules

- task.md is the spec. Add no features it doesn't ask for.
- Stack: Next.js, TypeScript, Prisma, SQLite. Prisma is new to me.
- Keep business rules (working days, late/at risk, stage moves) in pure functions, separate from the UI and database, with tests.
- Keep "today" (2027-01-11) in one place. Avoid timezone date shifts.
- The server validates every move, including two requests at once.
- Save each change and its history row in one transaction.
- The customer page returns only what a customer needs. A wrong reference and a wrong email give the same error.
- Setup after cloning takes three commands or fewer.
- Don't silently guess on unclear rules or bad data. Ask me.
- Work in small steps. Explain the code and Prisma simply, then stop so I can review and commit.
- Never claim something works without running it.
- Keep NOTES.md with my decisions, your mistakes that we fix, and unfinished work. Record only things that really happened.

For Part 2, ask me how I would pick the 10 orders before suggesting your own approach.


