// ─── 角色配置类型 ───

/** 角色说话风格配置 */
export interface Persona {
  tone: string;
  emotion_style: string;
  initiative: "low" | "mid" | "high";
  verbosity: "short" | "mid" | "long";
}

/** 角色语音风格配置 */
export interface Speech {
  length: "short" | "medium" | "long";
  emoji_usage: "low" | "mid" | "high";
  pause_style: string;
}

/** 角色关系风格配置 */
export interface RelationshipStyle {
  speed: "slow" | "medium" | "fast";
  attachment: "subtle" | "moderate" | "direct";
}

/** 角色 TTS 触发规则 */
export interface TTSRule {
  triggers: string[];
  voice: string;
  speed: number;
}

/** 角色图片触发规则 */
export interface ImageRule {
  triggers: string[];
  style: string;
  color_tone: string;
}

/** 角色实体 */
export interface Character {
  id: string;
  name: string;
  emoji: string;
  color: string;
  persona: Persona;
  speech: Speech;
  relationship: RelationshipStyle;
  greeting: string;
  placeholders: string[];
  ttsRules: TTSRule;
  imageRules: ImageRule;
  isActive: boolean;
  createdAt: string;
}
