import { db } from "../lib/db.ts";
import { importOrders } from "../lib/import-orders.ts";

try {
  await importOrders(db);
  console.log(await db.order.count(), "orders in SQLite");
} finally {
  await db.$disconnect();
}
