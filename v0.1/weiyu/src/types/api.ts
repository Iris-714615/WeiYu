import type { Character } from "./character";
import type { Conversation, Message } from "./conversation";
import type { Memory } from "./memory";
import type { RelationStage } from "./state-machine";

// ─── 通用 API 响应 ───

export interface ApiResponse<T = unknown> {
  code: number;
  data: T | null;
  message: string;
}

// ─── 认证 API ───

export interface RegisterRequest {
  email: string;
  password: string;
  nickname?: string;
}

export interface RegisterResponse {
  user: {
    id: string;
    email: string;
    nickname: string | null;
  };
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: {
    id: string;
    email: string;
    nickname: string | null;
  };
}

// ─── 角色 API ───

export interface CharacterListResponse {
  characters: Character[];
}

export interface CharacterDetailResponse {
  character: Character;
}

export interface UserCharacterResponse {
  userId: string;
  characterId: string;
  stage: RelationStage;
  intimacyLevel: number;
  isActive: boolean;
}

// ─── 会话 API ───

export interface ConversationListResponse {
  conversations: Conversation[];
}

export interface ConversationCreateRequest {
  characterId: string;
}

export interface ConversationDetailResponse {
  conversation: Conversation;
  userCharacter?: UserCharacterResponse;
}

// ─── 聊天 API ───

export interface SendMessageRequest {
  content: string;
}

export interface MessageListResponse {
  messages: Message[];
  nextCursor: string | null;
}

/** SSE 事件类型 */
export type SSEEventType = "text" | "done" | "tts" | "image" | "error";

export interface SSETextEvent {
  type: "text";
  content: string;
}

export interface SSEDoneEvent {
  type: "done";
  messageId: string;
  ttsTrigger: boolean;
  imageTrigger: boolean;
  imagePrompt?: string;
}

export interface SSETTSEvent {
  type: "tts";
  messageId: string;
  audioUrl: string;
}

export interface SSEImageEvent {
  type: "image";
  messageId: string;
  imageUrl: string;
}

export interface SSEErrorEvent {
  type: "error";
  message: string;
}

export type SSEEvent =
  | SSETextEvent
  | SSEDoneEvent
  | SSETTSEvent
  | SSEImageEvent
  | SSEErrorEvent;

// ─── 记忆 API ───

export interface MemoryUpdateRequest {
  conversationId: string;
  type: string;
  key: string;
  value: Record<string, unknown>;
}

export interface MemoryListResponse {
  memories: Memory[];
}

// ─── 主动消息 API ───

export interface ProactiveCheckResponse {
  hasMessage: boolean;
  message?: {
    id: string;
    content: string;
    type: string;
  };
}

// ─── 多模态 API ───

export interface TTSRequest {
  text: string;
  characterId: string;
  conversationId: string;
}

export interface TTSResponse {
  audioUrl: string;
}

export interface ImageGenRequest {
  prompt: string;
  characterId: string;
  conversationId: string;
}

export interface ImageGenResponse {
  taskId: string;
}

export interface ImageStatusResponse {
  status: "pending" | "generating" | "ready" | "failed";
  imageUrl?: string;
}
