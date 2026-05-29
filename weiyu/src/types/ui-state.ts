/** UI 状态枚举 (5态状态机) */
export enum ChatUIState {
  /** 静默态: 用户未发言 > 5分钟 */
  SILENT = "silent",
  /** 对话态: 用户发消息，标准聊天流 */
  CHAT = "chat",
  /** 情绪态: 用户表达累/孤独/失眠/空虚 */
  EMOTIONAL = "emotional",
  /** 亲密态: S2+，连续互动，深夜+情绪 */
  INTIMATE = "intimate",
  /** 主动打断态: 深夜/离开/情绪记忆触发 */
  PROACTIVE = "proactive",
}

/** ChatProvider 状态 */
export interface ChatState {
  messages: import("./conversation").Message[];
  isLoading: boolean;
  conversationId: string | null;
  pendingTTS: Record<string, string>;
  pendingImage: Record<string, { status: string; url?: string }>;
}

/** ChatState 操作 */
export type ChatAction =
  | { type: "ADD_USER_MESSAGE"; payload: import("./conversation").Message }
  | {
      type: "APPEND_AI_TEXT";
      payload: { tempId: string; chunk: string };
    }
  | {
      type: "COMPLETE_AI_MESSAGE";
      payload: {
        tempId: string;
        messageId: string;
        ttsTrigger: boolean;
        imageTrigger: boolean;
      };
    }
  | { type: "ATTACH_TTS"; payload: { messageId: string; audioUrl: string } }
  | { type: "ATTACH_IMAGE"; payload: { messageId: string; imageUrl: string } }
  | { type: "SET_LOADING"; payload: boolean }
  | {
      type: "INSERT_PROACTIVE";
      payload: import("./conversation").Message;
    }
  | {
      type: "LOAD_MESSAGES";
      payload: import("./conversation").Message[];
    };

/** UIStateProvider 操作 */
export type UIAction =
  | { type: "USER_SENT_MESSAGE" }
  | { type: "EMOTION_DETECTED"; payload: { emotion: string } }
  | { type: "USER_IDLE"; payload: { minutes: number } }
  | { type: "PROACTIVE_RECEIVED" };
