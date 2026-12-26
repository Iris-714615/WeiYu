"use client";

import { useState, useRef, useCallback, type KeyboardEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

// ─── 发送箭头 SVG ───

function SendArrow() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 4L12 20M12 4L6 10M12 4L18 10"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ─── 输入组件 ───

interface ChatInputProps {
  onSend: (message: string) => void;
  quickReplies?: string[];
  disabled?: boolean;
}

/**
 * 毛玻璃底部输入区域
 *
 * 苹果风格：
 * - 毛玻璃背景
 * - 大圆角输入框
 * - 发送按钮有内容时发光
 * - 支持 Enter 发送
 * - 上方快捷回复胶囊
 */
export function ChatInput({ onSend, quickReplies = [], disabled = false }: ChatInputProps) {
  const [text, setText] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSend = useCallback(() => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText("");
    inputRef.current?.focus();
  }, [text, disabled, onSend]);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleSend();
    }
  };

  const hasText = text.trim().length > 0;

  return (
    <div className="glass-tab sticky bottom-0 z-40 safe-bottom">
      {/* 快捷回复 */}
      <AnimatePresence>
        {quickReplies.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex gap-2 px-4 pb-2 overflow-x-auto hide-scrollbar"
          >
            {quickReplies.map((reply, index) => (
              <motion.button
                key={`${reply}-${index}`}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => {
                  setText(reply);
                  inputRef.current?.focus();
                }}
                className="flex-shrink-0 px-3.5 py-1.5 text-[13px] text-ios-text/70 bg-ios-text/[0.08] rounded-[20px] border border-ios-text/[0.06] active:bg-ios-text/[0.14] active:scale-[0.97] transition-all"
              >
                {reply}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 输入区域 */}
      <div className="flex items-end gap-2.5 px-4 py-2.5">
        {/* 输入框 */}
        <div className="flex-1 relative">
          <input
            ref={inputRef}
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-label="聊天内容" placeholder="想练习哪句话？"
            maxLength={500}
            disabled={disabled}
            className="w-full h-[40px] px-4 text-[17px] text-ios-text bg-ios-text/[0.08] rounded-[20px] border border-ios-text/[0.06] placeholder:text-ios-text/25 focus:outline-none focus:border-ios-text/[0.14] focus:bg-ios-text/[0.1] transition-all disabled:opacity-50"
          />
          {text.length > 450 && (
            <span className="absolute right-3 -top-5 text-[10px] text-ios-text/40">{text.length}/500</span>
          )}
        </div>

        {/* 发送按钮 */}
        <motion.button
          aria-label="发送消息"
          onClick={handleSend}
          disabled={!hasText || disabled}
          whileTap={{ scale: 0.92 }}
          animate={{
            scale: hasText ? 1 : 0.95,
            backgroundColor: hasText
              ? "rgba(144,46,78,1)"
              : "rgba(255,255,255,0.06)",
            boxShadow: hasText
              ? "0 0 16px rgba(124,108,255,0.4)"
              : "0 0 0px rgba(124,108,255,0)",
          }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          className={cn(
            "w-[40px] h-[40px] rounded-full flex items-center justify-center flex-shrink-0",
            hasText ? "text-white" : "text-ios-text/20"
          )}
        >
          <SendArrow />
        </motion.button>
      </div>
    </div>
  );
}
