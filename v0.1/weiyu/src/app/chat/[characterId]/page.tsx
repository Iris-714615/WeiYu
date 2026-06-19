"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { getCharacterById as getChar } from "@/config/characters";
import {
  detectEmotion,
  getCharacterReply,
  getGreeting,
  getQuickReplies,
  getStageLabel,
  generateTempId,
  randomDelay,
  isLateNight,
} from "@/lib/utils";
import { GlassHeader } from "@/components/layout/GlassHeader";
import { ChatBubble } from "@/components/chat/ChatBubble";
import { ChatInput } from "@/components/chat/ChatInput";
import { TypingIndicator } from "@/components/chat/TypingIndicator";
import type { Character } from "@/types";

// ─── 消息类型 ───

interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt: string;
}

// ─── 关系状态机 ───

interface RelationState {
  stage: string;
  messageCount: number;
  emotionCount: number;
  lateNightCount: number;
}

// ─── 聊天详情页 ───

export default function ChatDetailPage() {
  const params = useParams();
  const characterId = params.characterId as string;

  const [character, setCharacter] = useState<Character | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [relation, setRelation] = useState<RelationState>({
    stage: "S0",
    messageCount: 0,
    emotionCount: 0,
    lateNightCount: 0,
  });
  const [greetingSent, setGreetingSent] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  // ─── 初始化角色 ───

  useEffect(() => {
    const char = getChar(characterId);
    if (char) {
      setCharacter(char);

      // 从 localStorage 恢复状态
      const saved = localStorage.getItem(`weiyu-${characterId}-state`);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setRelation(parsed.relation ?? { stage: "S0", messageCount: 0, emotionCount: 0, lateNightCount: 0 });
          setMessages(parsed.messages ?? []);
          setGreetingSent(parsed.greetingSent ?? false);
        } catch {
          // ignore
        }
      }
    }
  }, [characterId]);

  // ─── 开场白 ───

  useEffect(() => {
    if (!character || greetingSent) return;
    if (messages.length > 0) {
      setGreetingSent(true);
      return;
    }

    // 延迟发送开场白
    const timer = setTimeout(() => {
      const greeting = getGreeting(character.id);
      const greetingMsg: ChatMessage = {
        id: generateTempId(),
        role: "assistant",
        content: greeting,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => {
        // 防止重复
        if (prev.some((m) => m.content === greeting && m.role === "assistant")) return prev;
        return [...prev, greetingMsg];
      });
      setGreetingSent(true);
    }, 1200);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [character]);

  // ─── 持久化 ───

  const persistState = useCallback(
    (msgs: ChatMessage[], rel: RelationState, sent: boolean) => {
      localStorage.setItem(
        `weiyu-${characterId}-state`,
        JSON.stringify({ messages: msgs, relation: rel, greetingSent: sent })
      );
    },
    [characterId]
  );

  // ─── 滚动到底部 ───

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // ─── 升级关系阶段 ───

  const upgradeStage = useCallback((rel: RelationState): RelationState => {
    const newRel = { ...rel };
    if (newRel.stage === "S0" && newRel.messageCount >= 10) {
      newRel.stage = "S1";
      return newRel;
    }
    if (newRel.stage === "S1" && newRel.messageCount >= 30 && newRel.emotionCount >= 3) {
      newRel.stage = "S2";
      return newRel;
    }
    if (
      newRel.stage === "S2" &&
      newRel.messageCount >= 60 &&
      newRel.emotionCount >= 8 &&
      newRel.lateNightCount >= 3
    ) {
      newRel.stage = "S3";
      return newRel;
    }
    return newRel;
  }, []);

  // ─── 发送消息 ───

  const handleSendMessage = useCallback(
    (content: string) => {
      if (!character) return;

      // 添加用户消息
      const userMsg: ChatMessage = {
        id: generateTempId(),
        role: "user",
        content,
        createdAt: new Date().toISOString(),
      };

      // 检测情绪
      const emotion = detectEmotion(content);
      const isNight = isLateNight();

      // 更新关系状态
      const newRel = { ...relation };
      newRel.messageCount += 1;
      if (emotion === "emotional" || emotion === "tired") {
        newRel.emotionCount += 1;
      }
      if (isNight || emotion === "night") {
        newRel.lateNightCount += 1;
      }

      // 检查升级
      const upgraded = upgradeStage(newRel);
      const stageChanged = upgraded.stage !== relation.stage;

      const updatedMessages = [...messages, userMsg];
      setMessages(updatedMessages);
      setRelation(upgraded);
      setIsTyping(true);
      persistState(updatedMessages, upgraded, true);
      localStorage.setItem("weiyu-stage", upgraded.stage);

      // 模拟 AI 回复
      const delay = randomDelay(1.2, 3.0);

      setTimeout(() => {
        // 阶段升级系统消息
        const newMsgs: ChatMessage[] = [];
        if (stageChanged) {
          newMsgs.push({
            id: generateTempId(),
            role: "system",
            content: `你们的关系变得更亲近了 (${getStageLabel(relation.stage)} → ${getStageLabel(upgraded.stage)})`,
            createdAt: new Date().toISOString(),
          });
        }

        // AI 回复
        const reply = getCharacterReply(character.id, emotion, upgraded.stage);
        const aiMsg: ChatMessage = {
          id: generateTempId(),
          role: "assistant",
          content: reply,
          createdAt: new Date().toISOString(),
        };
        newMsgs.push(aiMsg);

        const finalMessages = [...updatedMessages, ...newMsgs];
        setMessages(finalMessages);
        setIsTyping(false);
        persistState(finalMessages, upgraded, true);
      }, delay);
    },
    [character, messages, relation, upgradeStage, persistState]
  );

  // ─── 主动消息 ───

  useEffect(() => {
    if (!character || !greetingSent || messages.length === 0) return;

    // 3 分钟无互动后概率触发
    const interval = setInterval(() => {
      const lastMsg = messages[messages.length - 1];
      if (!lastMsg) return;

      const elapsed = Date.now() - new Date(lastMsg.createdAt).getTime();
      if (elapsed < 3 * 60 * 1000) return; // 不到3分钟

      // 30% 概率
      if (Math.random() > 0.3) return;

      const activeReplies: Record<string, string[]> = {
        wenyu: [
          "还没睡吗？我一直在。",
          "这时候还没睡……有什么心事吗？",
          "夜深了，想和你说句晚安。",
        ],
        moyan: ["……还没睡？", "我在。"],
        xiaoye: [
          "哇你还没睡？！我也没睡嘿嘿！",
          "深夜了！！来聊点好玩的！",
          "这个点还不睡，你是不是也有什么心事？",
        ],
      };

      const replies = activeReplies[character.id] ?? activeReplies["wenyu"]!;
      const content = replies[Math.floor(Math.random() * replies.length)]!;

      const proactiveMsg: ChatMessage = {
        id: generateTempId(),
        role: "assistant",
        content,
        createdAt: new Date().toISOString(),
      };

      const newMessages = [...messages, proactiveMsg];
      setMessages(newMessages);
      persistState(newMessages, relation, true);
    }, 60000); // 每分钟检查一次

    return () => clearInterval(interval);
  }, [character, greetingSent, messages, relation, persistState]);

  if (!character) {
    return (
      <div className="min-h-dvh bg-ios-bg flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-white/20 border-t-white/60 rounded-full animate-spin" />
      </div>
    );
  }

  const quickReplies = getQuickReplies(character.id);

  return (
    <div className="min-h-dvh bg-ios-bg flex flex-col">
      {/* 顶部导航栏 */}
      <GlassHeader
        title={character.name}
        showBack
        subtitle={
          <div className="flex items-center gap-1.5">
            <div className="w-[6px] h-[6px] rounded-full bg-green-400" />
            <span>在线</span>
          </div>
        }
        compact
      />

      {/* 消息区域 */}
      <div
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto pb-2"
      >
        <div className="pt-2">
          {messages.length === 0 && !isTyping && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col items-center justify-center py-16 px-8"
            >
              <div className="w-[64px] h-[64px] rounded-full relative flex items-center justify-center mb-4">
                <div
                  className="absolute inset-0 rounded-full opacity-15 blur-md"
                  style={{ backgroundColor: character.color }}
                />
                <span className="relative text-3xl">{character.emoji}</span>
              </div>
              <p className="text-[17px] text-ios-text/40 text-center">
                开始和{character.name}聊天吧
              </p>
              <p className="text-[13px] text-ios-text/20 mt-1">
                {character.persona.tone} · {character.persona.emotion_style}
              </p>
            </motion.div>
          )}

          {messages.map((msg, index) => {
            const prevMsg = index > 0 ? messages[index - 1] : null;
            const showTime =
              !prevMsg || prevMsg.role !== msg.role;

            return (
              <ChatBubble
                key={msg.id}
                message={msg}
                showTime={showTime}
                isLast={index === messages.length - 1}
              />
            );
          })}

          {/* 正在输入 */}
          <TypingIndicator visible={isTyping} />

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* 输入区域 */}
      <ChatInput
        onSend={handleSendMessage}
        quickReplies={quickReplies}
        disabled={isTyping}
      />
    </div>
  );
}
