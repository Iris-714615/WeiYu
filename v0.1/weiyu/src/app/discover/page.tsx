"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CHARACTERS } from "@/config/characters";
import { QUOTES, isLateNight, getLateNightMessage } from "@/lib/utils";
import { TabBar } from "@/components/layout/TabBar";
import { GlassHeader } from "@/components/layout/GlassHeader";

// ─── 声波动画 Logo ───

function SoundWaveLogo() {
  return (
    <motion.div
      className="relative w-[72px] h-[72px] mx-auto mb-4"
      animate={{ scale: [1, 1.03, 1] }}
      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
    >
      {/* 外圈光晕 */}
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(124,108,255,0.15) 0%, transparent 70%)",
        }}
        animate={{ opacity: [0.3, 0.7, 0.3], scale: [0.9, 1.15, 0.9] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      />
      {/* 内圈光晕 */}
      <motion.div
        className="absolute inset-[8px] rounded-full bg-ios-accent/10"
        animate={{ opacity: [0.4, 0.8, 0.4] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
      />
      {/* 中心图标 */}
      <div className="absolute inset-0 flex items-center justify-center">
        <svg
          width="36"
          height="36"
          viewBox="0 0 48 48"
          fill="none"
          className="text-ios-accent"
        >
          {/* 声波条 */}
          <motion.rect
            x="6" y="18" width="3" height="12" rx="1.5" fill="currentColor"
            animate={{ height: ["12px", "24px", "8px", "12px"] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
            style={{ transformOrigin: "center" }}
          />
          <motion.rect
            x="11" y="14" width="3" height="20" rx="1.5" fill="currentColor"
            animate={{ height: ["20px", "8px", "28px", "20px"] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut", delay: 0.15 }}
            style={{ transformOrigin: "center" }}
          />
          <motion.rect
            x="16" y="10" width="3" height="28" rx="1.5" fill="currentColor"
            animate={{ height: ["28px", "18px", "32px", "28px"] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
            style={{ transformOrigin: "center" }}
          />
          <motion.rect
            x="21" y="6" width="3" height="36" rx="1.5" fill="currentColor"
            animate={{ height: ["36px", "28px", "30px", "36px"] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut", delay: 0.45 }}
            style={{ transformOrigin: "center" }}
          />
          <motion.rect
            x="26" y="10" width="3" height="28" rx="1.5" fill="currentColor"
            animate={{ height: ["28px", "18px", "32px", "28px"] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
            style={{ transformOrigin: "center" }}
          />
          <motion.rect
            x="31" y="14" width="3" height="20" rx="1.5" fill="currentColor"
            animate={{ height: ["20px", "8px", "28px", "20px"] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut", delay: 0.15 }}
            style={{ transformOrigin: "center" }}
          />
          <motion.rect
            x="36" y="18" width="3" height="12" rx="1.5" fill="currentColor"
            animate={{ height: ["12px", "24px", "8px", "12px"] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
            style={{ transformOrigin: "center" }}
          />
        </svg>
      </div>
    </motion.div>
  );
}

// ─── 金句卡片 ───

function QuoteCard({ quotes }: { quotes: string[] }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);

  const next = useCallback(() => {
    setDirection(1);
    setIndex((prev) => (prev + 1) % quotes.length);
  }, [quotes.length]);

  const prev = useCallback(() => {
    setDirection(-1);
    setIndex((prev) => (prev - 1 + quotes.length) % quotes.length);
  }, [quotes.length]);

  // 自动切换
  useEffect(() => {
    const interval = setInterval(next, 5000);
    return () => clearInterval(interval);
  }, [next]);

  return (
    <div className="relative px-4">
      <motion.div
        className="relative overflow-hidden rounded-[20px] bg-ios-text/[0.05] backdrop-blur-2xl border border-ios-text/[0.06] p-6"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 250, damping: 28, delay: 0.3 }}
      >
        <AnimatePresence mode="wait" custom={direction}>
          <motion.p
            key={index}
            custom={direction}
            initial={{ opacity: 0, x: direction * 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -direction * 30 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="text-[17px] text-ios-text/80 text-center leading-relaxed"
          >
            &ldquo;{quotes[index]}&rdquo;
          </motion.p>
        </AnimatePresence>

        {/* 左右切换按钮 */}
        <div className="flex justify-center gap-2 mt-4">
          {quotes.map((_, i) => (
            <button
              key={i}
              onClick={() => { setDirection(i > index ? 1 : -1); setIndex(i); }}
              className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                i === index ? "bg-ios-accent w-4" : "bg-white/15"
              }`}
            />
          ))}
        </div>
      </motion.div>
    </div>
  );
}

// ─── 发现页面 ───

export default function DiscoverPage() {
  const [isNight, setIsNight] = useState(false);
  const [nightMessage, setNightMessage] = useState("");

  useEffect(() => {
    setIsNight(isLateNight());
    setNightMessage(getLateNightMessage());
  }, []);

  return (
    <div className="min-h-dvh bg-ios-bg pb-[60px]">
      <GlassHeader showAuth />
      {/* 主内容区 */}
      <div className="px-5 pt-4 pb-8">
        {/* Logo 区域 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 28 }}
          className="text-center mb-6"
        >
          <SoundWaveLogo />

          <motion.h1
            className="text-[34px] font-bold tracking-[0.37px] text-ios-text mb-1.5"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, type: "spring", stiffness: 200, damping: 28 }}
          >
            未语
          </motion.h1>

          <motion.p
            className="text-[15px] text-ios-text/40"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, type: "spring", stiffness: 200, damping: 28 }}
          >
            未说出口的，会被轻轻回应
          </motion.p>
        </motion.div>

        {/* 金句卡片 */}
        <QuoteCard quotes={QUOTES} />

        {/* 深夜模式提示 */}
        <AnimatePresence>
          {isNight && nightMessage && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ type: "spring", stiffness: 250, damping: 28, delay: 0.5 }}
              className="mt-4 mx-4 flex items-center gap-2.5 px-4 py-3 rounded-[16px] bg-ios-accent/5 border border-[ios-accent]/10"
            >
              <span className="text-lg">🌙</span>
              <p className="text-[13px] text-ios-accent/80">{nightMessage}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 今日角色推荐 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, type: "spring", stiffness: 250, damping: 28 }}
          className="mt-8"
        >
          <h3 className="text-[20px] font-semibold text-ios-text px-1 mb-4">
            今日角色推荐
          </h3>

          <div className="flex gap-3 overflow-x-auto px-1 pb-2 hide-scrollbar">
            {CHARACTERS.filter((c) => c.isActive).map((character, index) => (
              <motion.div
                key={character.id}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 250,
                  damping: 28,
                  delay: 0.5 + index * 0.1,
                }}
                className="flex-shrink-0 w-[160px]"
              >
                <div className="bg-ios-text/[0.04] backdrop-blur-2xl rounded-[20px] border border-ios-text/[0.06] p-4 flex flex-col items-center gap-3">
                  {/* 头像 */}
                  <div
                    className="w-[56px] h-[56px] rounded-full flex items-center justify-center text-2xl relative"
                  >
                    <div
                      className="absolute inset-0 rounded-full opacity-25 blur-sm"
                      style={{ backgroundColor: character.color }}
                    />
                    <span className="relative">{character.emoji}</span>
                  </div>

                  <div className="text-center">
                    <p className="text-[17px] font-semibold text-ios-text">{character.name}</p>
                    <p className="text-[13px] text-ios-text/40 mt-0.5">{character.persona.tone}</p>
                  </div>

                  <motion.a
                    href={`/chat/${character.id}`}
                    whileTap={{ scale: 0.96 }}
                    className="w-full text-center text-[15px] text-ios-accent bg-ios-accent/8 rounded-[10px] py-2 inline-block"
                  >
                    开始聊天
                  </motion.a>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      <TabBar />
    </div>
  );
}
