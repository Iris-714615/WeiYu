"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import type { Character } from "@/types";

// ─── 角色头像 ───

interface AvatarProps {
  emoji: string;
  color: string;
  size?: "sm" | "md" | "lg" | "xl";
  showOnline?: boolean;
}

function CharacterAvatar({ emoji, color, size = "md", showOnline = false }: AvatarProps) {
  const sizeMap = { sm: 40, md: 56, lg: 72, xl: 96 };
  const px = sizeMap[size];

  return (
    <div className="relative flex-shrink-0" style={{ width: px, height: px }}>
      {/* 渐变底色 */}
      <div
        className="absolute inset-0 rounded-full opacity-30 blur-sm"
        style={{ backgroundColor: color }}
      />
      {/* Emoji 显示 */}
      <div
        className="absolute inset-0 rounded-full flex items-center justify-center text-2xl"
        style={{ fontSize: size === "xl" ? "44px" : size === "lg" ? "36px" : "28px" }}
      >
        {emoji}
      </div>
      {/* 在线绿点 */}
      {showOnline && (
        <div className="absolute bottom-0.5 right-0.5 w-3 h-3 bg-green-400 rounded-full border-2 border-black animate-online-pulse" />
      )}
    </div>
  );
}

// ─── 角色卡片变体 ───

type CardVariant = "horizontal" | "vertical" | "compact";

interface CharacterCardProps {
  character: Character;
  variant?: CardVariant;
  subtitle?: string;
  onClick?: () => void;
  className?: string;
}

/**
 * 角色卡片组件
 *
 * 支持三种变体：
 * - horizontal: 发现页的水平滚动卡片
 * - vertical: 陪伴页的大卡片
 * - compact: 聊天列表的紧凑卡片
 */
export function CharacterCard({
  character,
  variant = "horizontal",
  subtitle,
  onClick,
  className,
}: CharacterCardProps) {
  const router = useRouter();

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      router.push(`/chat/${character.id}`);
    }
  };

  if (variant === "compact") {
    return (
      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={handleClick}
        className={cn(
          "w-full flex items-center gap-3 px-4 py-3",
          "bg-ios-text/[0.04] border-b border-ios-text/[0.04]",
          "active:bg-ios-text/[0.06] transition-colors",
          className
        )}
      >
        <CharacterAvatar emoji={character.emoji} color={character.color} size="md" />
        <div className="flex-1 min-w-0 text-left">
          <p className="text-[17px] font-medium text-ios-text">{character.name}</p>
          {subtitle && (
            <p className="text-[15px] text-ios-text/40 truncate mt-0.5">{subtitle}</p>
          )}
        </div>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          className="text-ios-text/15 flex-shrink-0"
        >
          <path
            d="M9 6L15 12L9 18"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </motion.button>
    );
  }

  if (variant === "vertical") {
    return (
      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={handleClick}
        className={cn(
          "flex flex-col items-center gap-3 p-5",
          "bg-ios-text/[0.06] backdrop-blur-2xl rounded-[20px] border border-ios-text/[0.08]",
          "active:bg-ios-text/[0.08] transition-all",
          className
        )}
      >
        <CharacterAvatar emoji={character.emoji} color={character.color} size="lg" />
        <div className="text-center">
          <p className="text-[17px] font-semibold text-ios-text">{character.name}</p>
          <p className="text-[13px] text-ios-text/40 mt-0.5">{character.persona.tone}</p>
        </div>
        {subtitle && (
          <span className="text-[11px] text-ios-accent bg-ios-accent/10 px-2.5 py-1 rounded-full">
            {subtitle}
          </span>
        )}
      </motion.button>
    );
  }

  // horizontal — 发现页默认
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      onClick={handleClick}
      className={cn(
        "flex items-center gap-4 p-4 w-full",
        "bg-ios-text/[0.06] backdrop-blur-2xl rounded-[20px] border border-ios-text/[0.08]",
        "active:bg-ios-text/[0.08] transition-all",
        className
      )}
    >
      <CharacterAvatar emoji={character.emoji} color={character.color} size="lg" />
      <div className="flex-1 text-left min-w-0">
        <p className="text-[17px] font-semibold text-ios-text">{character.name}</p>
        <p className="text-[15px] text-ios-text/50 mt-0.5">{character.persona.tone} · {character.persona.emotion_style}</p>
      </div>
      <div className="flex-shrink-0 px-4 py-2 text-[15px] text-ios-accent bg-ios-accent/10 rounded-full">
        开始聊天
      </div>
    </motion.button>
  );
}
