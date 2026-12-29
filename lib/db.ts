import { PrismaClient } from "@prisma/client";

const shared = globalThis as typeof globalThis & { paperTrail?: PrismaClient };
export const db = shared.paperTrail ??= new PrismaClient();
