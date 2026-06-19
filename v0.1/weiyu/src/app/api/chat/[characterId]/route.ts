import { NextRequest, NextResponse } from "next/server";
import { CHARACTERS } from "@/config/characters";
import { getCharacterReply } from "@/lib/utils";

export async function POST(
  request: NextRequest,
  { params }: { params: { characterId: string } }
) {
  const { characterId } = params;
  const body = await request.json();
  const { message, emotion } = body;

  const character = CHARACTERS.find((c) => c.id === characterId);
  if (!character) {
    return NextResponse.json({ error: "Character not found" }, { status: 404 });
  }

  const reply = getCharacterReply(characterId, emotion || "general", "S0");
  return NextResponse.json({ reply });
}
