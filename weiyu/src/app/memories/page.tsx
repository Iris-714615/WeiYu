"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { MemoryCard, type MemoryItem } from "@/components/cards/MemoryCard";
import { TabBar } from "@/components/layout/TabBar";

// ─── 模拟记忆数据 ───

const MOCK_MEMORIES: MemoryItem[] = [
  {
    id: "1",
    date: new Date(Date.now() - 1 * 3600 * 1000).toISOString(),
    content: "累了就说一声，我一直在。",
    emotion: "warm",
    characterName: "温语",
    characterEmoji: "🌙",
  },
  {
    id: "2",
    date: new Date(Date.now() - 2 * 86400 * 1000).toISOString(),
    content: "有时候我觉得自己撑不住了……",
    emotion: "sad",
    characterName: "温语",
    characterEmoji: "🌙",
  },
  {
    id: "3",
    date: new Date(Date.now() - 4 * 86400 * 1000).toISOString(),
    content: "哈哈哈哈哈哈你说得对！我明天就去试试！",
    emotion: "happy",
    characterName: "小野",
    characterEmoji: "✨",
  },
  {
    id: "4",
    date: new Date(Date.now() - 7 * 86400 * 1000).toISOString(),
    content: "我在。",
    emotion: "calm",
    characterName: "默言",
    characterEmoji: "🌑",
  },
];

// ─── 记忆页 ───

export default function MemoriesPage() {
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMemories(MOCK_MEMORIES);
      setIsLoaded(true);
    }, 200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-dvh bg-ios-bg pb-[60px]">
      {/* 大标题 */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 250, damping: 28 }}
        className="px-5 pt-12 pb-2"
      >
        <h1 className="text-[34px] font-bold tracking-[0.37px] text-ios-text">
          记忆碎片
        </h1>
        <p className="text-[15px] text-ios-text/35 mt-1">
          {memories.length > 0
            ? `${memories.length} 条被珍藏的片段`
            : "收藏你珍贵的聊天片段"}
        </p>
      </motion.div>

      {/* 内容 */}
      <div className="px-5 pt-4">
        {!isLoaded ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-6 h-6 border-2 border-white/10 border-t-white/30 rounded-full animate-spin" />
          </div>
        ) : memories.length === 0 ? (
          /* 空状态 */
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col items-center justify-center py-20"
          >
            <div className="w-16 h-16 rounded-full bg-ios-text/[0.04] flex items-center justify-center mb-4">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" className="text-ios-text/15">
                <path
                  d="M18 20L12 16L6 20V5C6 3.89543 6.89543 3 8 3H16C17.1046 3 18 3.89543 18 5V20Z"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <p className="text-[17px] text-ios-text/40">还没有保存的记忆</p>
            <p className="text-[13px] text-ios-text/20 mt-1 text-center max-w-[260px]">
              长按聊天消息可以收藏，那些温暖的瞬间会被留在这里
            </p>
          </motion.div>
        ) : (
          <div className="relative">
            {/* 时间线起点 */}
            <div className="absolute left-[62px] top-0 bottom-0 w-[0.5px] bg-ios-text/[0.06]" />

            {memories.map((memory, index) => (
              <MemoryCard key={memory.id} memory={memory} index={index} />
            ))}
          </div>
        )}
      </div>

      <TabBar />
    </div>
  );
}
