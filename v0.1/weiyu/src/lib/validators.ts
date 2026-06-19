/**
 * Zod 验证 Schema
 *
 * 前后端共用的输入校验规则
 */
import { z } from "zod";
import { PASSWORD_MIN_LENGTH } from "@/config/constants";

// ─── 认证相关 ───

/** 注册表单 */
export const registerSchema = z.object({
  email: z
    .string()
    .min(1, "请输入邮箱")
    .email("邮箱格式不正确")
    .max(255, "邮箱过长"),
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH, `密码至少${PASSWORD_MIN_LENGTH}位`)
    .max(128, "密码过长")
    .regex(/[a-zA-Z]/, "密码必须包含字母")
    .regex(/[0-9]/, "密码必须包含数字"),
  nickname: z
    .string()
    .max(30, "昵称最多30个字符")
    .optional(),
});

/** 登录表单 */
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "请输入邮箱")
    .email("邮箱格式不正确"),
  password: z
    .string()
    .min(1, "请输入密码"),
});

// ─── 聊天相关 ───

/** 发送消息 */
export const sendMessageSchema = z.object({
  content: z
    .string()
    .min(1, "消息不能为空")
    .max(2000, "消息过长（最多2000字）")
    .trim(),
});

/** 创建会话 */
export const createConversationSchema = z.object({
  characterId: z.string().min(1, "请选择角色"),
});

/** 更新记忆 */
export const updateMemorySchema = z.object({
  conversationId: z.string().min(1),
  type: z.enum(["SESSION", "EMOTION", "RELATIONSHIP"]),
  key: z.string().min(1).max(100),
  value: z.record(z.unknown()),
});

// ─── 多模态相关 ───

/** TTS 请求 */
export const ttsRequestSchema = z.object({
  text: z.string().min(1).max(500),
  characterId: z.string().min(1),
  conversationId: z.string().min(1),
});

/** 图片生成请求 */
export const imageGenRequestSchema = z.object({
  prompt: z.string().min(1).max(1000),
  characterId: z.string().min(1),
  conversationId: z.string().min(1),
});

// ─── 类型导出 ───

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type SendMessageInput = z.infer<typeof sendMessageSchema>;
export type CreateConversationInput = z.infer<typeof createConversationSchema>;
export type UpdateMemoryInput = z.infer<typeof updateMemorySchema>;
export type TTSRequestInput = z.infer<typeof ttsRequestSchema>;
export type ImageGenRequestInput = z.infer<typeof imageGenRequestSchema>;
