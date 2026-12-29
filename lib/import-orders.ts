import { readFileSync } from "node:fs";
import type { PrismaClient, Prisma } from "@prisma/client";

export async function importOrders(db: PrismaClient) {
  const orders: Prisma.OrderCreateInput[] = JSON.parse(readFileSync("orders.json", "utf8"));
  await db.$transaction(orders.map(order => {
    const reference = order.reference.trim().toUpperCase();
    return db.order.upsert({
      where: { reference },
      update: {},
      create: { ...order, reference, email: order.email.trim().toLowerCase() },
    });
  }));
}
