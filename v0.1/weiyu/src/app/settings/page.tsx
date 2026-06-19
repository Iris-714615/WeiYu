"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { CHARACTERS } from "@/config/characters";
import { getStageLabel } from "@/lib/utils";
import { TabBar } from "@/components/layout/TabBar";

// ─── 设置项箭头 ───

function ChevronRight() {
  return (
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
  );
}

// ─── 我的页面 ───

export default function SettingsPage() {
  const [currentCharacterId, setCurrentCharacterId] = useState<string>("wenyu");
  const [stage, setStage] = useState("S1");
  const [chatDays, setChatDays] = useState(7);

  useEffect(() => {
    const saved = localStorage.getItem("weiyu-current-character");
    if (saved) setCurrentCharacterId(saved);
    const savedStage = localStorage.getItem("weiyu-stage");
    if (savedStage) setStage(savedStage);

    // 模拟聊天天数
    const startDate = localStorage.getItem("weiyu-start-date");
    if (startDate) {
      const days = Math.floor(
        (Date.now() - new Date(startDate).getTime()) / 86400000
      );
      setChatDays(Math.max(1, days));
    } else {
      const now = new Date();
      localStorage.setItem("weiyu-start-date", now.toISOString());
      setChatDays(1);
    }
  }, []);

  const currentCharacter = CHARACTERS.find((c) => c.id === currentCharacterId) ?? CHARACTERS[0];

  if (!currentCharacter) return null;

  return (
    <div className="min-h-dvh bg-ios-bg pb-[60px]">
      {/* 大标题 */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 250, damping: 28 }}
        className="px-5 pt-12 pb-4"
      >
        <h1 className="text-[34px] font-bold tracking-[0.37px] text-ios-text">我的</h1>
      </motion.div>

      <div className="px-5 space-y-5">
        {/* 个人卡片 */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 250, damping: 28, delay: 0.1 }}
          className="bg-ios-text/[0.05] backdrop-blur-2xl rounded-[24px] border border-ios-text/[0.08] p-6"
        >
          <div className="flex items-center gap-4 mb-5">
            {/* 头像 */}
            <div className="w-[56px] h-[56px] rounded-full relative flex items-center justify-center">
              <div
                className="absolute inset-0 rounded-full opacity-20 blur-sm"
                style={{ backgroundColor: currentCharacter.color }}
              />
              <span className="relative text-2xl">{currentCharacter.emoji}</span>
            </div>

            <div>
              <p className="text-[17px] font-semibold text-ios-text">
                当前陪伴：{currentCharacter.name}
              </p>
              <p className="text-[13px] text-ios-text/40 mt-0.5">
                {getStageLabel(stage)} · 已陪伴 {chatDays} 天
              </p>
            </div>
          </div>

          {/* 关系总览 */}
          <div className="flex gap-4">
            <div className="flex-1 bg-ios-text/[0.04] rounded-[16px] p-3 text-center">
              <p className="text-[24px] font-semibold text-ios-text">{chatDays}</p>
              <p className="text-[11px] text-ios-text/35 mt-0.5">聊天天数</p>
            </div>
            <div className="flex-1 bg-ios-text/[0.04] rounded-[16px] p-3 text-center">
              <p className="text-[24px] font-semibold text-ios-text">
                {stage.replace("S", "")}
              </p>
              <p className="text-[11px] text-ios-text/35 mt-0.5">关系阶段</p>
            </div>
            <div className="flex-1 bg-ios-text/[0.04] rounded-[16px] p-3 text-center">
              <p className="text-[24px] font-semibold text-ios-text">4</p>
              <p className="text-[11px] text-ios-text/35 mt-0.5">记忆碎片</p>
            </div>
          </div>
        </motion.div>

        {/* 设置列表 */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 250, damping: 28, delay: 0.2 }}
          className="bg-ios-text/[0.03] rounded-[20px] border border-ios-text/[0.05] overflow-hidden"
        >
          {[
            { label: "通知设置", icon: "🔔" },
            { label: "隐私", icon: "🔒" },
            { label: "关于未语", icon: "💬" },
          ].map((item, index) => (
            <motion.button
              key={item.label}
              whileTap={{ scale: 0.98 }}
              className="w-full flex items-center gap-3 px-5 py-3.5 border-b border-ios-text/[0.04] last:border-b-0 active:bg-ios-text/[0.04] transition-colors"
            >
              <span className="text-lg">{item.icon}</span>
              <span className="flex-1 text-left text-[17px] text-ios-text/80">
                {item.label}
              </span>
              <ChevronRight />
            </motion.button>
          ))}
        </motion.div>

        {/* 版本号 */}
        <p className="text-center text-[13px] text-ios-text/15 pb-4">
          未语 v1.0
        </p>
      </div>

      <TabBar />
    </div>
  );
}
