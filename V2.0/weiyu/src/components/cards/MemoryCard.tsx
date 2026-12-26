"use client";

import { motion } from "framer-motion";
import { formatDate } from "@/lib/utils";

// ─── 记忆数据类型 ───

export interface MemoryItem {
  id: string;
  date: string;
  content: string;
  emotion: string;
  characterId?: string;
  characterName?: string;
  characterEmoji?: string;
}

// ─── 情绪 emoji 映射 ───

const EMOTION_EMOJI: Record<string, string> = {
  happy: "😊",
  sad: "😢",
  tired: "😴",
  calm: "😌",
  anxious: "😰",
  warm: "💛",
  lonely: "🌙",
  grateful: "🙏",
  emotional: "💭",
};

interface MemoryCardProps {
  memory: MemoryItem;
  index: number;
  remove?: () => void;
}

/**
 * 记忆卡片组件
 *
 * 时间线布局，显示被标记的聊天片段和情绪标签
 */
export function MemoryCard({ memory, index, remove }: MemoryCardProps) {
  const emoji = EMOTION_EMOJI[memory.emotion] ?? "💭";

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{
        type: "spring",
        stiffness: 250,
        damping: 28,
        delay: index * 0.06,
      }}
      className="relative flex gap-4 pl-2"
    >
      {/* 时间线 */}
      <div className="flex flex-col items-center flex-shrink-0">
        {/* 日期 */}
        <span className="text-[11px] text-stone-600 w-12 text-right pt-1">
          {formatDate(memory.date)}
        </span>
        {/* 时间线圆点 */}
        <div className="relative flex items-center justify-center mt-1.5">
          <div className="w-[8px] h-[8px] rounded-full bg-white/15" />
          {/* 竖线 */}
          <div className="absolute top-2 w-[0.5px] h-[calc(100%+16px)] bg-ios-text/[0.06]" />
        </div>
      </div>

      {/* 卡片内容 */}
      <div className="flex-1 min-w-0 break-words pb-6">
        <div className="bg-ios-text/[0.04] backdrop-blur-xl rounded-[16px] border border-ios-text/[0.06] p-4">
          {/* 情绪标签 */}
          <div className="flex items-center gap-2 mb-2.5">
            <span className="text-lg">{emoji}</span>
            <span className="text-[11px] text-stone-600">
              {memory.characterName && `${memory.characterEmoji ?? ""} ${memory.characterName} · `}
              当时的心情
            </span>
          </div>
          {/* 聊天片段 */}
          <p className="text-[15px] text-ios-text/80 leading-relaxed">&ldquo;{memory.content}&rdquo;</p>
          {remove && (
            <button className="text-sm underline mt-3 text-rose-900" onClick={remove}>
              取消收藏
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
