"use client";

import { type ReactNode } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

// ─── 毛玻璃卡片变体 ───

type GlassVariant = "default" | "elevated" | "subtle" | "interactive";

interface GlassCardProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
  variant?: GlassVariant;
  className?: string;
  padding?: "none" | "sm" | "md" | "lg";
  borderRadius?: "sm" | "md" | "lg" | "xl";
}

const variantStyles: Record<GlassVariant, string> = {
  default: "bg-ios-text/[0.06] backdrop-blur-2xl border border-ios-text/[0.08]",
  elevated:
    "bg-ios-text/[0.08] backdrop-blur-2xl border border-ios-text/[0.1] shadow-lg shadow-black/30",
  subtle:
    "bg-ios-text/[0.03] backdrop-blur-xl border border-ios-text/[0.04]",
  interactive:
    "bg-ios-text/[0.06] backdrop-blur-2xl border border-ios-text/[0.08] active:scale-[0.98] transition-transform",
};

const paddingStyles: Record<string, string> = {
  none: "p-0",
  sm: "p-3",
  md: "p-4",
  lg: "p-6",
};

const radiusStyles: Record<string, string> = {
  sm: "rounded-[10px]",
  md: "rounded-[16px]",
  lg: "rounded-[20px]",
  xl: "rounded-[24px]",
};

/**
 * 通用毛玻璃卡片组件
 *
 * 提供统一的毛玻璃效果卡片，支持多种变体和动效。
 * 基于 Framer Motion 实现入场动画。
 */
export function GlassCard({
  children,
  variant = "default",
  className,
  padding = "md",
  borderRadius = "md",
  ...motionProps
}: GlassCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className={cn(
        variantStyles[variant],
        paddingStyles[padding],
        radiusStyles[borderRadius],
        className
      )}
      {...motionProps}
    >
      {children}
    </motion.div>
  );
}
