"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CHARACTERS } from "@/config/characters";
import { getStageLabel, getStageProgress } from "@/lib/utils";
import { TabBar } from "@/components/layout/TabBar";
import type { Character } from "@/types";

// ─── 关系阶段映射 ───

const STAGE_LABELS: Record<string, string> = {
  S0: "初识",
  S1: "熟悉",
  S2: "亲近",
  S3: "依赖",
};

// ─── 进度条组件 ───

function StageProgress({ stage = "S0" }: { stage?: string }) {
  const progress = getStageProgress(stage);
  const stageIndex = parseInt(stage.replace("S", ""));

  return (
    <div className="w-full">
      <div className="flex justify-between mb-1.5">
        {["初识", "熟悉", "亲近", "依赖"].map((label, i) => (
          <span
            key={label}
            className={`text-[11px] ${
              i <= stageIndex ? "text-ios-accent/80" : "text-ios-text/15"
            }`}
          >
            {label}
          </span>
        ))}
      </div>
      <div className="h-1 bg-ios-text/[0.06] rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-ios-accent/60 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ type: "spring", stiffness: 100, damping: 20, delay: 0.3 }}
        />
      </div>
    </div>
  );
}

// ─── 确认弹窗 ───

function SwitchConfirmDialog({
  currentName,
  newName,
  onConfirm,
  onCancel,
}: {
  currentName: string;
  newName: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-ios-bg/60 backdrop-blur-sm"
      onClick={onCancel}
    >
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        exit={{ y: 100 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-mobile mx-auto bg-[#1C1C1E]/95 backdrop-blur-2xl rounded-[24px] p-6 pb-8 border border-ios-text/[0.08]"
      >
        <h3 className="text-[17px] font-semibold text-ios-text text-center mb-2">
          切换陪伴角色
        </h3>
        <p className="text-[15px] text-ios-text/50 text-center mb-6">
          要换 <span className="text-ios-text/80">{newName}</span> 陪你聊天吗？当前和{" "}
          <span className="text-ios-text/80">{currentName}</span> 的对话会被保留。
        </p>

        <div className="flex gap-3">
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={onCancel}
            className="flex-1 py-3 text-[17px] text-ios-text/60 bg-ios-text/[0.06] rounded-[16px] border border-ios-text/[0.06]"
          >
            取消
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={onConfirm}
            className="flex-1 py-3 text-[17px] text-ios-text bg-ios-accent rounded-[16px]"
          >
            确认切换
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── 陪伴页 ───

export default function CompanionPage() {
  const [currentCharacter, setCurrentCharacter] = useState<Character>(CHARACTERS[0]!);
  const [stage, setStage] = useState("S1");
  const [showConfirm, setShowConfirm] = useState(false);
  const [pendingCharacter, setPendingCharacter] = useState<Character | null>(null);

  // 从 localStorage 恢复当前角色
  useEffect(() => {
    const saved = localStorage.getItem("weiyu-current-character");
    if (saved) {
      const found = CHARACTERS.find((c) => c.id === saved);
      if (found) setCurrentCharacter(found);
    }
    const savedStage = localStorage.getItem("weiyu-stage");
    if (savedStage) setStage(savedStage);
  }, []);

  const handleSwitch = (character: Character) => {
    if (character.id === currentCharacter.id) return;
    setPendingCharacter(character);
    setShowConfirm(true);
  };

  const handleConfirmSwitch = () => {
    if (!pendingCharacter) return;
    setCurrentCharacter(pendingCharacter);
    localStorage.setItem("weiyu-current-character", pendingCharacter.id);
    setShowConfirm(false);
    setPendingCharacter(null);
  };

  const otherCharacters = CHARACTERS.filter(
    (c) => c.id !== currentCharacter.id && c.isActive
  );

  return (
    <div className="min-h-dvh bg-ios-bg pb-[60px]">
      {/* 大标题 */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 250, damping: 28 }}
        className="px-5 pt-12 pb-4"
      >
        <h1 className="text-[34px] font-bold tracking-[0.37px] text-ios-text">TA们</h1>
      </motion.div>

      <div className="px-5 space-y-6">
        {/* 当前陪伴角色 - 大卡片 */}
        <motion.div
          key={currentCharacter.id}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 250, damping: 28 }}
          className="bg-ios-text/[0.05] backdrop-blur-2xl rounded-[24px] border border-ios-text/[0.08] p-6"
        >
          <div className="flex flex-col items-center">
            {/* 大头像 */}
            <div className="w-[88px] h-[88px] rounded-full relative flex items-center justify-center mb-4">
              <div
                className="absolute inset-0 rounded-full opacity-20 blur-md"
                style={{ backgroundColor: currentCharacter.color }}
              />
              <span className="relative text-[42px]">{currentCharacter.emoji}</span>
            </div>

            {/* 名字 + 标签 */}
            <h2 className="text-[22px] font-semibold text-ios-text mb-1">
              {currentCharacter.name}
            </h2>
            <div className="flex items-center gap-2 mb-5">
              <span className="text-[15px] text-ios-text/50">{currentCharacter.persona.tone}</span>
              <span className="w-1 h-1 rounded-full bg-white/15" />
              <span className="text-[13px] text-ios-text/30">
                {STAGE_LABELS[stage] ?? "初识"}
              </span>
            </div>

            {/* 关系进度条 */}
            <div className="w-full max-w-[280px] mb-5">
              <StageProgress stage={stage} />
            </div>

            {/* 继续聊天按钮 */}
            <motion.a
              href={`/chat/${currentCharacter.id}`}
              whileTap={{ scale: 0.96 }}
              className="w-full max-w-[200px] text-center py-3 text-[17px] font-medium text-ios-text bg-ios-accent/80 rounded-[16px]"
            >
              继续聊天
            </motion.a>
          </div>
        </motion.div>

        {/* 其他角色 */}
        {otherCharacters.length > 0 && (
          <div>
            <h3 className="text-[20px] font-semibold text-ios-text mb-3">其他角色</h3>
            <div className="space-y-2.5">
              {otherCharacters.map((character, index) => (
                <motion.div
                  key={character.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    type: "spring",
                    stiffness: 250,
                    damping: 28,
                    delay: 0.1 * index,
                  }}
                >
                  <button
                    onClick={() => handleSwitch(character)}
                    className="w-full flex items-center gap-4 p-4 bg-ios-text/[0.03] backdrop-blur-xl rounded-[16px] border border-ios-text/[0.05] active:bg-ios-text/[0.06] transition-colors"
                  >
                    <div className="w-[48px] h-[48px] rounded-full relative flex items-center justify-center">
                      <div
                        className="absolute inset-0 rounded-full opacity-15 blur-sm"
                        style={{ backgroundColor: character.color }}
                      />
                      <span className="relative text-xl">{character.emoji}</span>
                    </div>

                    <div className="flex-1 text-left">
                      <p className="text-[17px] font-medium text-ios-text">{character.name}</p>
                      <p className="text-[13px] text-ios-text/40">{character.persona.tone} · {character.persona.emotion_style}</p>
                    </div>

                    <span className="text-[13px] text-ios-accent/70 px-3 py-1 bg-ios-accent/8 rounded-[10px]">
                      切换
                    </span>
                  </button>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* 底部留白 */}
        <div className="h-4" />
      </div>

      {/* 确认弹窗 */}
      <AnimatePresence>
        {showConfirm && pendingCharacter && (
          <SwitchConfirmDialog
            currentName={currentCharacter.name}
            newName={pendingCharacter.name}
            onConfirm={handleConfirmSwitch}
            onCancel={() => {
              setShowConfirm(false);
              setPendingCharacter(null);
            }}
          />
        )}
      </AnimatePresence>

      <TabBar />
    </div>
  );
}
