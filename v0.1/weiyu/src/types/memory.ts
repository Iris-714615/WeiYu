/** 记忆类型 */
export type MemoryType = "session" | "emotion" | "relationship";

/** 会话记忆 (短期) */
export interface SessionMemory {
  recent_topics: string[];
  recent_emotion: string;
  last_user_state: string;
}

/** 情绪记忆 */
export interface EmotionMemory {
  emotion: "lonely" | "tired" | "calm" | "anxious" | "sad";
  trend: "up" | "down" | "stable";
  triggers: string[];
}

/** 关系记忆 */
export interface RelationshipMemory {
  stage: string;
  intimacy_level: number;
  key_events: string[];
}

/** 记忆实体 */
export interface Memory {
  id: string;
  conversationId: string;
  type: MemoryType;
  key: string;
  value: SessionMemory | EmotionMemory | RelationshipMemory;
  createdAt: string;
  updatedAt: string;
}
