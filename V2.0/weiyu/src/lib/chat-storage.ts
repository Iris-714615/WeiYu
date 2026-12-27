import { device } from "./device";
import type { MemoryItem } from "@/components/cards/MemoryCard";

export interface StoredChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt: string;
  memory?: boolean;
  emotion?: string;
}

export interface StoredChatState {
  messages: StoredChatMessage[];
  relation?: { stage?: string; messageCount?: number };
  greetingSent?: boolean;
}

const stateKey = (characterId: string) => `weiyu-${characterId}-state`;

export function readChatState(characterId: string): StoredChatState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = device.getItem(stateKey(characterId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredChatState>;
    if (!Array.isArray(parsed.messages)) return null;
    return {
      messages: parsed.messages.filter(
        (message): message is StoredChatMessage =>
          Boolean(message) &&
          typeof message === "object" &&
          typeof message.id === "string" &&
          typeof message.createdAt === "string" &&
          Number.isFinite(Date.parse(message.createdAt)) &&
          typeof message.content === "string" &&
          (message.role === "user" || message.role === "assistant" || message.role === "system"),
      ),
      relation: parsed.relation,
      greetingSent: parsed.greetingSent,
    };
  } catch {
    return null;
  }
}

export function writeChatState(characterId: string, state: StoredChatState) {
  if (typeof window === "undefined") return;
  try {
    device.setItem(stateKey(characterId), JSON.stringify({...state,messages:state.messages.slice(-200)}));
    window.dispatchEvent(new CustomEvent("weiyu:chat-updated", { detail: { characterId } }));
    return true;
  } catch {
    return false;
  }
}

export function getSavedMemories(): MemoryItem[] {
  if (typeof window === "undefined") return [];
  const memories: MemoryItem[] = [];
  const characterIds = ["wenyu", "moyan", "xiaoye"];
  const characterNames: Record<string, { name: string; emoji: string }> = {
    wenyu: { name: "温语", emoji: "🌙" },
    moyan: { name: "默言", emoji: "🌑" },
    xiaoye: { name: "小野", emoji: "✨" },
  };

  for (const characterId of characterIds) {
    const state = readChatState(characterId);
    if (!state) continue;
    for (const message of state.messages) {
      if (!message.memory || !message.createdAt) continue;
      memories.push({
        characterId,
        id: message.id,
        date: message.createdAt,
        content: message.content,
        emotion: message.emotion ?? "emotional",
        characterName: characterNames[characterId]?.name,
        characterEmoji: characterNames[characterId]?.emoji,
      });
    }
  }

  return memories.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}
