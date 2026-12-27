import { NextResponse } from "next/server";
import { checkDatabase } from "@/lib/database-health";
import { inspectRuntimeConfig } from "@/lib/runtime-config";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const runtime = inspectRuntimeConfig();
  const strict = new URL(request.url).searchParams.get("strict") === "1" || process.env.WEIYU_HEALTH_STRICT === "1";
  const database = process.env.WEIYU_HEALTH_DATABASE === "1"
    ? await checkDatabase()
    : { configured: runtime.checks.databaseConfigured, reachable: undefined as boolean | undefined };
  const ready = runtime.ok && database.reachable !== false;
  return NextResponse.json(
    {
      ok: ready,
      service: "weiyu",
      version: "2.7.0",
      time: new Date().toISOString(),
      runtime: { mode: runtime.mode, missing: runtime.missing, invalid: runtime.invalid },
      checks: { ...runtime.checks, databaseReachable: database.reachable ?? null },
    },
    { status: strict && !ready ? 503 : 200, headers: { "Cache-Control": "no-store" } },
  );
}
