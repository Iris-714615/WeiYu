"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

// ─── 消息类型 ───

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt?: string;
  memory?: boolean;
}

// ─── 气泡组件 ───

interface ChatBubbleProps {
  message: ChatMessage;
  showTime?: boolean;
  isLast?: boolean;
  onSave?: (message: ChatMessage) => void;
}

/**
 * 苹果 iMessage 风格聊天气泡
 *
 * - 用户消息：右对齐，紫色毛玻璃，右下尖角
 * - AI消息：左对齐，深色毛玻璃，左下尖角
 * - 系统消息：居中，小字淡色
 */
export function ChatBubble({ message, showTime = false, isLast = false, onSave }: ChatBubbleProps) {
  const isUser = message.role === "user";
  const isSystem = message.role === "system";

  // 系统消息
  if (isSystem) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="flex justify-center px-4 my-1.5"
      >
        <span className="text-[11px] text-ios-text/30 text-center px-3 py-1">
          {message.content}
        </span>
      </motion.div>
    );
  }

  // 格式化时间
  const timeStr = message.createdAt
    ? new Date(message.createdAt).toLocaleTimeString("zh-CN", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        type: "spring",
        stiffness: 350,
        damping: 28,
        delay: isLast ? 0.05 : 0,
      }}
      className={cn(
        "flex px-4 my-[4px]",
        isUser ? "justify-end" : "justify-start"
      )}
    >
      <div className={cn("flex flex-col max-w-[80%]", isUser ? "items-end" : "items-start")}>
        {/* 气泡 */}
        <div
          className={cn(
            "relative px-3.5 py-2.5 text-[17px] leading-[1.4] break-words",
            isUser
              ? "bg-ios-accent/30 backdrop-blur-xl rounded-[18px] rounded-br-[6px] text-ios-text"
              : "bg-ios-text/[0.06] backdrop-blur-xl rounded-[18px] rounded-bl-[6px] text-ios-text"
          )}
        >
          {message.content}
        </div>

        <div className="flex items-center gap-2 mt-1 px-1">
          {showTime && timeStr && <span className="text-[11px] text-ios-text/25">{timeStr}</span>}
          {onSave && (
            <button
              type="button"
              onClick={() => onSave(message)}
              className="text-[11px] text-ios-accent/70 hover:text-ios-accent transition-colors"
              aria-pressed={!!message.memory}
              aria-label={message.memory?"取消收藏这条消息":"收藏这条消息"}
            >
              {message.memory?"取消收藏":"收藏"}
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
