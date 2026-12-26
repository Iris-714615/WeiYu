"use client";
import { useLimit, noteSend } from "@/lib/limits";
import { useState, useRef, useEffect } from "react";
import { useParams, notFound } from "next/navigation";
import { getCharacterById } from "@/config/characters";
import { ChatBubble } from "@/components/chat/ChatBubble";
import { ChatInput } from "@/components/chat/ChatInput";
import { GlassHeader } from "@/components/layout/GlassHeader";
import { Support } from "@/components/Support";
import { generateTempId, isLateNight } from "@/lib/utils";
import { deviceKey } from "@/lib/device";
import { readChatState, writeChatState, type StoredChatMessage } from "@/lib/chat-storage";
import { coach } from "@/lib/coach";

function message(role: StoredChatMessage["role"], content: string): StoredChatMessage {
  return { id: generateTempId(), role, content, createdAt: new Date().toISOString() };
}
export default function ChatPage() {
  const { characterId } = useParams<{ characterId: string }>();
  const person = getCharacterById(characterId);
  if (!person) return notFound();
  return <Session key={characterId} id={characterId} name={person.name} />;
}
function Session({ id, name }: { id: string; name: string }) {
  const [list, setList] = useState<StoredChatMessage[]>([]);
  const limit = useLimit(id, list);
  const current = useRef<StoredChatMessage[]>([]);
  const [ready, setReady] = useState(false);
  const [risk, setRisk] = useState<{ message: string; level: string } | null>(null);
  const [notice, setNotice] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function reload(event?: StorageEvent) {
      if (event && event.key !== null && event.key !== deviceKey("weiyu-" + id + "-state")) return;
      const old = readChatState(id)?.messages;
      current.current = old?.length
        ? old
        : [message("assistant", "今天想练习哪句话？可以只说一件小事。")];
      setList(current.current);
      setReady(true);
    }
    reload();
    window.addEventListener("storage", reload);
    return () => window.removeEventListener("storage", reload);
  }, [id]);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [list.length]);
  function persist(next: StoredChatMessage[]) {
    current.current = next;
    setList(next);
    if (
      !writeChatState(id, { messages: next, greetingSent: true, relation: readChatState(id)?.relation })
    )
      setNotice("本机无法保存。离开页面后新消息可能丢失。");
  }
  function send(text: string) {
    if (!ready || risk) return;
    const local = coach(text, id, isLateNight());
    if (local.safety.requiresHumanSupport) {
      setRisk({ message: local.reply, level: local.safety.level });
      return;
    }
    if (limit.stop) return;
    const check = noteSend();
    if (check.stop) {
      setNotice(check.text);
      return;
    }
    setNotice("");
    persist([...current.current, message("user", text), message("assistant", local.reply)]);
  }
  return (
    <div className="flex h-dvh flex-col">
      <GlassHeader
        title={name + " · AI 表达练习"}
        showBack
        rightContent={
          <a className="text-sm" href="/practice">
            去练习
          </a>
        }
      />
      <p className="px-4 py-2 text-xs leading-5">
        这里用预设话术练习沟通，无法替代老师或医生。回复在浏览器中生成，普通消息仅保存在本机。请勿填写真实姓名和联系方式。
      </p>
      {risk ? (
        <main className="overflow-y-auto p-4">
          <p role="alert" className="leading-7">
            {risk.message}
          </p>
          <Support urgent level={risk.level} />
          <a className="underline" href="/discover">
            结束这次练习
          </a>
        </main>
      ) : (
        <>
          <div className="flex-1 min-h-0 overflow-y-auto" role="log">
            {list.map((m) => (
              <ChatBubble
                key={m.id}
                message={m}
                showTime
                onSave={() => {
                  persist(current.current.map((a) => (a.id === m.id ? { ...a, memory: !a.memory } : a)));
                }}
              />
            ))}
            <div ref={end} />
          </div>
          {notice && (
            <p role="status" className="px-4 text-sm">
              {notice}
            </p>
          )}
          <div className="px-4 max-h-[44dvh] overflow-auto">
            <Support />
          </div>
          {limit.text && (
            <p className="px-4 pb-2 text-sm" role="status">
              {limit.text}
            </p>
          )}
          <ChatInput
            disabled={!ready || limit.stop}
            onSend={send}
            quickReplies={limit.text ? [] : ["我想拒绝同学", "想和家长谈谈", "考试有压力"]}
          />
        </>
      )}
    </div>
  );
}
