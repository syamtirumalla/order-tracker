import { PrismaClient } from "@prisma/client";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { TestContext } from "node:test";
import { importOrders } from "../lib/import-orders.ts";

export async function testDatabase(t: TestContext) {
  const dir = mkdtempSync(join(tmpdir(), "papertrail-"));
  const db = new PrismaClient({ datasourceUrl: "file:" + join(dir, "test.db") });
  t.after(async () => {
    await db.$disconnect();
    rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
  });
  const sql = readFileSync("prisma/migrations/001_initial/migration.sql", "utf8");
  for (const statement of sql.split(";")) {
    if (statement.trim()) await db.$executeRawUnsafe(statement);
  }
  await importOrders(db);
  return db;
}
