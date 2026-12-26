/**
 * LLM API 中间层
 * 
 * 密钥从服务器端获取，永远不会出现在浏览器里
 * 前端只请求自己的 API Route，不直接碰第三方接口
 */

import { OpenAI } from "openai";

// 从环境变量获取配置（服务端专用）
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_BASE_URL = process.env.OPENAI_BASE_URL || "https://api.openai.com/v1";
const LLM_MODEL = process.env.LLM_MODEL || "gpt-4o";

// 初始化 OpenAI 客户端
const openai = new OpenAI({
  apiKey: OPENAI_API_KEY,
  baseURL: OPENAI_BASE_URL,
});

/**
 * 获取模型名称
 */
export function getModel(): string {
  return LLM_MODEL;
}

/**
 * 检查 API 是否配置
 */
export function isApiConfigured(): boolean {
  return Boolean(OPENAI_API_KEY && OPENAI_API_KEY !== "sk-your-api-key-here");
}

/**
 * 调用 OpenAI Chat API
 * 
 * @param messages - 对话消息数组
 * @param options - 可选配置
 * @returns AI 回复内容
 */
export async function chatCompletion(
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>,
  options?: {
    model?: string;
    temperature?: number;
    maxTokens?: number;
  }
): Promise<string> {
  if (!isApiConfigured()) {
    throw new Error("OpenAI API Key 未配置，请在 .env.local 中设置 OPENAI_API_KEY");
  }

  const response = await openai.chat.completions.create({
    model: options?.model || LLM_MODEL,
    messages,
    temperature: options?.temperature ?? 0.7,
    max_tokens: options?.maxTokens ?? 500,
  });

  return response.choices[0]?.message?.content || "";
}

/**
 * 流式调用 OpenAI Chat API
 * 
 * @param messages - 对话消息数组
 * @param options - 可选配置
 * @returns 流式回复
 */
export async function* streamChatCompletion(
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>,
  options?: {
    model?: string;
    temperature?: number;
    maxTokens?: number;
  }
): AsyncGenerator<string> {
  if (!isApiConfigured()) {
    throw new Error("OpenAI API Key 未配置，请在 .env.local 中设置 OPENAI_API_KEY");
  }

  const stream = await openai.chat.completions.create({
    model: options?.model || LLM_MODEL,
    messages,
    temperature: options?.temperature ?? 0.7,
    max_tokens: options?.maxTokens ?? 500,
    stream: true,
  });

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content;
    if (content) {
      yield content;
    }
  }
}