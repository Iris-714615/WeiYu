import { PrismaClient } from "@prisma/client";

export type DatabaseHealth = { configured: boolean; reachable: boolean; latencyMs?: number; error?: string };

export async function checkDatabase(env: Record<string, string | undefined> = process.env): Promise<DatabaseHealth> {
  if (!env.DATABASE_URL) return { configured: false, reachable: false };
  const started = Date.now();
  const prisma = new PrismaClient();
  try {
    await prisma.$queryRaw`SELECT 1`;
    return { configured: true, reachable: true, latencyMs: Date.now() - started };
  } catch (error) {
    return { configured: true, reachable: false, latencyMs: Date.now() - started, error: error instanceof Error ? error.name : "DatabaseError" };
  } finally {
    await prisma.$disconnect();
  }
}
