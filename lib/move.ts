import type { PrismaClient } from "@prisma/client";
import { TODAY } from "./deadlines.ts";
import { transition } from "./stages.ts";

export async function move(db: PrismaClient, input: unknown) {
  if (!input || typeof input !== "object") return 400;
  const { reference, action, actor, version, reason } = input as Record<string, unknown>;
  if (typeof reference !== "string" || !reference.trim() ||
      typeof actor !== "string" || !actor.trim() ||
      typeof action !== "string" || (reason !== undefined && typeof reason !== "string") ||
      typeof version !== "number" || !Number.isSafeInteger(version) || version < 0) return 400;

  const current = await db.order.findUnique({ where: { reference } });
  if (!current) return 404;
  if (current.version !== version) return 409;
  const change = transition(current, action, reason);
  if (!change) return 400;

  return db.$transaction(async tx => {
    // Only one request can write against this exact version, even after a hold/release cycle.
    const saved = await tx.order.updateMany({
      where: { reference, version },
      data: { ...change, stageSince: TODAY, version: { increment: 1 } },
    });
    if (!saved.count) return 409;
    await tx.change.create({ data: {
      reference, actor: actor.trim(), fromStage: current.stage, toStage: change.stage,
      reason: change.holdReason, changedAt: TODAY + "T" + new Date().toTimeString().slice(0, 8),
    } });
    return 200;
  });
}
