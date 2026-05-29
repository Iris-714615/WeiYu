"use client";

import { type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

// ─── 返回箭头 SVG ───

function BackArrow() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path
        d="M15 6L9 12L15 18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MoreIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="6" r="1.5" fill="currentColor" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
      <circle cx="12" cy="18" r="1.5" fill="currentColor" />
    </svg>
  );
}

// ─── 毛玻璃顶部栏 ───

interface GlassHeaderProps {
  /** 标题文本 */
  title?: string;
  /** 是否显示返回按钮 */
  showBack?: boolean;
  /** 返回按钮点击回调 (默认 router.back) */
  onBack?: () => void;
  /** 右侧自定义内容 */
  rightContent?: ReactNode;
  /** 标题下方副文本 (如在线状态) */
  subtitle?: ReactNode;
  /** 自定义类名 */
  className?: string;
  /** 是否使用紧凑模式 */
  compact?: boolean;
}

/**
 * 毛玻璃顶部导航栏
 *
 * 苹果风格：毛玻璃背景 + 细边框 + SF 字体标题
 */
export function GlassHeader({
  title,
  showBack = false,
  onBack,
  rightContent,
  subtitle,
  className = "",
  compact = false,
}: GlassHeaderProps) {
  const router = useRouter();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      router.back();
    }
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className={`glass-nav sticky top-0 z-40 safe-top ${compact ? "h-[44px]" : "h-[48px]"} ${className}`}
    >
      <div className="flex items-center justify-between h-full px-4">
        {/* 左侧 */}
        <div className="flex items-center min-w-[60px]">
          {showBack && (
            <button
              onClick={handleBack}
              className="flex items-center justify-center w-8 h-8 -ml-1.5 text-ios-text/80 active:opacity-50 transition-opacity"
              aria-label="返回"
            >
              <BackArrow />
            </button>
          )}
        </div>

        {/* 中间 */}
        <div className="flex flex-col items-center justify-center flex-1 min-w-0">
          {title && (
            <span className="text-[17px] font-semibold text-ios-text truncate max-w-[200px]">
              {title}
            </span>
          )}
          {subtitle && (
            <div className="text-[11px] text-ios-text/40 mt-[-1px]">{subtitle}</div>
          )}
        </div>

        {/* 右侧 */}
        <div className="flex items-center justify-end min-w-[60px]">
          {rightContent ?? (showBack ? (
            <button
              className="flex items-center justify-center w-8 h-8 text-ios-text/50 active:opacity-50 transition-opacity"
              aria-label="更多"
            >
              <MoreIcon />
            </button>
          ) : null)}
        </div>
      </div>
    </motion.header>
  );
}
