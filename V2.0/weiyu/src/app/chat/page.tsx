"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { CHARACTERS } from "@/config/characters";
import { formatLastActive } from "@/lib/utils";
import { TabBar } from "@/components/layout/TabBar";
import { readChatState, writeChatState } from "@/lib/chat-storage";

interface ChatPreview {
  characterId: string;
  lastMessage: string;
  lastActive: string;
  unread: boolean;
  messages: string[];
}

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
  const [notice, tell] = useState("");
  const [chats, setChats] = useState<ChatPreview[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const loadChats = () => {
      const nextChats = CHARACTERS.flatMap((character) => {
        const state = readChatState(character.id);
        const lastMessage = state?.messages.filter((message) => message.role !== "system").at(-1);
        if (!lastMessage) return [];
        return [
          {
            characterId: character.id,
            lastMessage: lastMessage.content,
            lastActive: lastMessage.createdAt,
            unread: false,
            messages:
              state?.messages
                .filter((m) => m.role !== "system")
                .map((m) => m.content)
                .reverse() ?? [],
          },
        ];
      }).sort((a, b) => new Date(b.lastActive).getTime() - new Date(a.lastActive).getTime());
      setChats(nextChats);
      setIsLoaded(true);
    };
    loadChats();
    window.addEventListener("weiyu:chat-updated", loadChats);
    window.addEventListener("storage", loadChats);
    return () => {
      window.removeEventListener("weiyu:chat-updated", loadChats);
      window.removeEventListener("storage", loadChats);
    };
  }, []);

  const getCharacterById = (id: string) => CHARACTERS.find((c) => c.id === id);
  const term = query.trim().toLowerCase();
  const visibleChats = chats.flatMap((chat) => {
    const name = getCharacterById(chat.characterId)?.name;
    if (!term || name?.toLowerCase().includes(term)) return [chat];
    const match = chat.messages.find((m) => m.toLowerCase().includes(term));
    if (!match) return [];
    const start = Math.max(0, match.toLowerCase().indexOf(term) - 6);
    return [{ ...chat, lastMessage: (start ? "…" : "") + match.slice(start) }];
  });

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
        <p className="mt-2 mb-3 text-sm">选择一个 AI 练习助手 · 使用预设话术</p>
        <div className="flex flex-wrap gap-2">
          {CHARACTERS.filter((c) => c.isActive).map((c) => (
            <a className="rounded-full bg-white py-3 px-4 text-sm" key={c.id} href={"/chat/" + c.id}>
              {c.emoji} {c.name}
            </a>
          ))}
        </div>
      </motion.div>

      <div className="px-5 py-2 text-sm">
        <a href="/memories" className="underline">
          查看聊天收藏
        </a>
        <p role="status">{notice}</p>
      </div>
      <div className="px-4">
        {isLoaded && chats.length > 0 && (
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索角色或消息"
            aria-label="搜索角色或消息"
            className="mb-3 w-full rounded-xl border border-ios-text/[0.07] bg-ios-text/[0.03] px-4 py-2.5 text-sm text-ios-text outline-none placeholder:text-ios-text/30 focus:border-ios-accent/40"
          />
        )}
        {visibleChats.length === 0 && isLoaded ? (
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
            <p className="text-[17px] text-stone-600">
              {chats.length === 0 ? "还没有对话" : "没有找到匹配的对话"}
            </p>
            <p className="text-[13px] text-stone-600 mt-1">
              {chats.length === 0 ? "从一次沟通练习开始吧" : "换个关键词试试"}
            </p>
            <button
              onClick={() => (query ? setQuery("") : router.push("/discover"))}
              className="mt-5 rounded-full bg-ios-accent px-5 py-2 text-sm text-white active:scale-95 transition-transform"
            >
              {query ? "清空搜索" : "回到首页"}
            </button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: isLoaded ? 1 : 0 }}
            className="space-y-0.5 rounded-[20px] overflow-hidden bg-ios-text/[0.03] border border-ios-text/[0.05]"
          >
            {visibleChats.map((chat, index) => {
              const character = getCharacterById(chat.characterId);
              if (!character) return null;

              return (
                <div key={chat.characterId} className="bg-white">
                  <motion.button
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
                        <span className="text-[17px] font-medium text-ios-text">{character.name}</span>
                        <span className="text-[11px] text-stone-600 flex-shrink-0 ml-2">
                          {formatLastActive(chat.lastActive)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <p className="text-[15px] text-stone-600 truncate flex-1">{chat.lastMessage}</p>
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
                  <button
                    className="block ml-auto px-4 py-2 text-sm text-rose-900"
                    onClick={() => {
                      if (!confirm("删除与" + character.name + "的本机对话和关联收藏？删除后无法恢复。"))
                        return;
                      tell(
                        writeChatState(character.id, { messages: [] })
                          ? "已删除这段对话和关联收藏。"
                          : "本机删除失败，请检查存储权限。",
                      );
                    }}
                  >
                    删除对话
                  </button>
                </div>
              );
            })}
          </motion.div>
        )}
      </div>

      <TabBar />
    </div>
  );
}
