# PaperTrail · Part 1

Use Node.js 24 and npm. From the cloned project directory run

```sh
npm ci
npm run setup
npm run dev
```

Open [Operations](http://localhost:3000/) or [Customer status](http://localhost:3000/status).
Try PT-1003 with mei.tanaka@example.com. Use the URL printed by Next.js if port 3000 is busy.

Run `npm test` after setup. Tests create temporary SQLite databases. Use `npm run typecheck` for TypeScript.

Setup generates Prisma Client, applies migrations to prisma/dev.db and imports missing references. Repeating setup preserves edits. The business date lives in lib/deadlines.ts. See NOTES.md for decisions.

This is a local demo with invented data. Operations and move requests have no login. Keep the server private. Part 2 is pending.
