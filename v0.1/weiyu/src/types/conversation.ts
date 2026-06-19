import type { RelationStage } from "./state-machine";

/** 消息角色 */
export type MessageRole = "user" | "assistant" | "system";

/** 消息类型 */
export type MessageType = "text" | "voice" | "image";

/** 消息元数据 */
export interface MessageMetadata {
  voiceDuration?: number;
  imageUrl?: string;
  imageDescription?: string;
  ttsUrl?: string;
  imagePrompt?: string;
}

/** 消息实体 */
export interface Message {
  id: string;
  conversationId: string;
  role: MessageRole;
  type: MessageType;
  content: string;
  metadata: MessageMetadata | null;
  createdAt: string;
}

/** 会话实体 */
export interface Conversation {
  id: string;
  userId: string;
  characterId: string;
  relationStage: RelationStage;
  emotionState: string | null;
  uiState: string;
  messageCount: number;
  emotionalCount: number;
  lateNightCount: number;
  lastActiveAt: string;
  createdAt: string;
  updatedAt: string;
  // 关联
  messages?: Message[];
  character?: import("./character").Character;
}
