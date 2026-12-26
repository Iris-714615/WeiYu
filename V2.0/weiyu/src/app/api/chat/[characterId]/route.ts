import { NextRequest, NextResponse } from "next/server";
import { CHARACTERS } from "@/config/characters";
import { coach } from "@/lib/coach";

export const runtime = "nodejs";

const requestLog = new Map<string, number[]>();
const MAX_MESSAGE_LENGTH = 500;

function isRateLimited(key: string) {
  const now = Date.now();
  const recent = (requestLog.get(key) ?? []).filter((timestamp) => now - timestamp < 60_000);
  if (recent.length >= 30) return true;
  if (requestLog.size >= 5000 && !requestLog.has(key)) {
    for (const [id, times] of requestLog) if (now - (times.at(-1) ?? 0) >= 60000) requestLog.delete(id);
    if (requestLog.size >= 5000) return true;
  }
  recent.push(now);
  requestLog.set(key, recent);
  return recent.length > 30;
}

export async function POST(request: NextRequest, { params }: { params: { characterId: string } }) {
  const { characterId } = params;
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const clientKey = forwarded || "anonymous";
  if (isRateLimited(clientKey)) {
    return NextResponse.json({ error: "请求太频繁，请稍后再试" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "请求格式不正确" }, { status: 400 });
  }

  const message =
    typeof body === "object" && body !== null && "message" in body
      ? (body as { message?: unknown }).message
      : undefined;
  if (typeof message !== "string" || !message.trim()) {
    return NextResponse.json({ error: "消息不能为空" }, { status: 400 });
  }
  if (message.trim().length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json({ error: `消息不能超过 ${MAX_MESSAGE_LENGTH} 个字` }, { status: 400 });
  }

  const character = CHARACTERS.find((c) => c.id === characterId);
  if (!character) {
    return NextResponse.json({ error: "Character not found" }, { status: 404 });
  }

  const { reply, safety } = coach(message, characterId, (body as { night?: unknown }).night === true);
  return NextResponse.json(
    {
      reply,
      characterId,
      safety: {
        level: safety.level,
        label: safety.label,
        requiresHumanSupport: safety.requiresHumanSupport,
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
