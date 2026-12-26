import { device } from "./device";
import { useEffect, useState } from "react";
import { CHARACTERS } from "@/config/characters";
import { readChatState, type StoredChatMessage } from "./chat-storage";
import { day } from "./progress";
import { isLateNight } from "./utils";

export function todayCount(messages: StoredChatMessage[], now: Date) {
  const today = day(now);
  return messages.filter((m) => m.role === "user" && day(new Date(m.createdAt)) === today).length;
}
export function chatLimit(n: number, minutes: number, night: boolean) {
  if (n >= 40) return { stop: true, text: "今天已经聊了 40 条。休息一下，明天再练。" };
  if (minutes >= 30)
    return { stop: true, text: "这次练习满 30 分钟了。请离开屏幕，距上条消息满 10 分钟后再回来。" };
  if (minutes >= 20) return { stop: false, text: "练习已满 20 分钟，起来活动一下吧。" };
  return { stop: false, text: night ? "夜深了，留一句给明天，早点休息吧。" : "" };
}
type Usage = { start: number; last: number; count: number; date: string };
const key = "weiyu-chat-time";
export function usage(old: Partial<Usage> | null, now: Date, count: number, send = false): Usage {
  const time = now.getTime(),
    date = day(now);
  const same = old?.date === date;
  const total = same && typeof old.count === "number" && Number.isSafeInteger(old.count) ? old.count : 0;
  const active =
    same &&
    typeof old.start === "number" &&
    typeof old.last === "number" &&
    old.start <= old.last &&
    old.last <= time &&
    time - old.last < 600000;
  return {
    start: active ? old!.start! : time,
    last: send || !active ? time : old!.last!,
    date,
    count: Math.max(total, count) + (send ? 1 : 0),
  };
}
function getUsage(now: Date, count: number, send: boolean) {
  let old = null;
  try {
    old = JSON.parse(device.getItem(key) || "null");
  } catch {}
  const next = usage(old, now, count, send);
  const limit = chatLimit(
    next.count - (send ? 1 : 0),
    (now.getTime() - next.start) / 60000,
    isLateNight(now),
  );
  if (send && !limit.stop)
    try {
      device.setItem(key, JSON.stringify(next));
    } catch {}
  return limit;
}
export function noteSend() {
  const now = new Date();
  const existing = CHARACTERS.reduce(
    (sum, c) => sum + todayCount(readChatState(c.id)?.messages ?? [], now),
    0,
  );
  return getUsage(now, existing, true);
}
export function useLimit(id: string, list: StoredChatMessage[]) {
  const [now, set] = useState<Date | null>(null);
  useEffect(() => {
    const sync = () => set(new Date());
    const timer = setInterval(sync, 15000);
    sync();
    const events = ["storage", "focus", "weiyu:chat-updated"];
    events.forEach((e) => window.addEventListener(e, sync));
    return () => {
      clearInterval(timer);
      events.forEach((e) => window.removeEventListener(e, sync));
    };
  }, []);
  if (!now) return { stop: false, text: "" };
  const count = CHARACTERS.reduce(
    (sum, c) => sum + todayCount(c.id === id ? list : (readChatState(c.id)?.messages ?? []), now),
    0,
  );
  return getUsage(now, count, false);
}
