"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { CHARACTERS } from "@/config/characters";
import { formatLastActive } from "@/lib/utils";
import { TabBar } from "@/components/layout/TabBar";

// ─── 模拟聊天记录数据 ───

interface ChatPreview {
  characterId: string;
  lastMessage: string;
  lastActive: string;
  unread: boolean;
}

const MOCK_CHATS: ChatPreview[] = [
  {
    characterId: "wenyu",
    lastMessage: "晚安，做个好梦。",
    lastActive: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    unread: true,
  },
  {
    characterId: "moyan",
    lastMessage: "嗯。",
    lastActive: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    unread: false,
  },
];

// ─── 角色头像 ───

function Avatar({ emoji, color }: { emoji: string; color: string }) {
  return (
    <div className="w-[52px] h-[52px] rounded-full relative flex items-center justify-center flex-shrink-0">
      <div
        className="absolute inset-0 rounded-full opacity-20 blur-sm"
        style={{ backgroundColor: color }}
      />
      <span className="relative text-2xl">{emoji}</span>
    </div>
  );
}

// ─── 聊天列表页 ───

export default function ChatListPage() {
  const router = useRouter();
  const [chats, setChats] = useState<ChatPreview[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // 模拟加载聊天列表
    const timer = setTimeout(() => {
      setChats(MOCK_CHATS);
      setIsLoaded(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const getCharacterById = (id: string) => CHARACTERS.find((c) => c.id === id);

  return (
    <div className="min-h-dvh bg-ios-bg pb-[60px]">
      {/* 大标题 */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 250, damping: 28 }}
        className="px-5 pt-12 pb-4"
      >
        <h1 className="text-[34px] font-bold tracking-[0.37px] text-ios-text">聊天</h1>
      </motion.div>

      {/* 聊天列表 */}
      <div className="px-4">
        {chats.length === 0 && isLoaded ? (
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
                  d="M21 11.5C21 16.1944 16.9706 20 12 20C10.5964 20 9.26268 19.7298 8.045 19.2292L3 21L4.83763 16.2927C3.68337 14.9429 3 13.287 3 11.5C3 6.80558 7.02944 3 12 3C16.9706 3 21 6.80558 21 11.5Z"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <p className="text-[17px] text-ios-text/40">还没有对话</p>
            <p className="text-[13px] text-ios-text/20 mt-1">去发现页找一个声音吧</p>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: isLoaded ? 1 : 0 }}
            className="space-y-0.5 rounded-[20px] overflow-hidden bg-ios-text/[0.03] border border-ios-text/[0.05]"
          >
            {chats.map((chat, index) => {
              const character = getCharacterById(chat.characterId);
              if (!character) return null;

              return (
                <motion.button
                  key={chat.characterId}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    type: "spring",
                    stiffness: 250,
                    damping: 28,
                    delay: index * 0.08,
                  }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => router.push(`/chat/${chat.characterId}`)}
                  className="w-full flex items-center gap-3 px-4 py-3 border-b border-ios-text/[0.04] last:border-b-0 active:bg-ios-text/[0.04] transition-colors"
                >
                  <Avatar emoji={character.emoji} color={character.color} />

                  <div className="flex-1 min-w-0 text-left">
                    <div className="flex items-center justify-between">
                      <span className="text-[17px] font-medium text-ios-text">
                        {character.name}
                      </span>
                      <span className="text-[11px] text-ios-text/25 flex-shrink-0 ml-2">
                        {formatLastActive(chat.lastActive)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <p className="text-[15px] text-ios-text/40 truncate flex-1">
                        {chat.lastMessage}
                      </p>
                      {chat.unread && (
                        <div className="w-2 h-2 rounded-full bg-ios-accent flex-shrink-0" />
                      )}
                    </div>
                  </div>

                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="text-ios-text/10 flex-shrink-0"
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
            })}
          </motion.div>
        )}
      </div>

      <TabBar />
    </div>
  );
}
