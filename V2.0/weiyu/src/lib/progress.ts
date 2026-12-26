import { device } from "./device";
import { useState, useEffect } from "react";
export const modes = ["expression", "emotion", "roleplay", "daily", "rest"] as const;
export type Mode = (typeof modes)[number];
type Entry = { date: string; mode: Mode; scene?: string; outcome?: string };
export const progressKey = "weiyu-progress-v2";
const count = (v: unknown) => (typeof v === "number" && Number.isSafeInteger(v) && v > 0 ? v : 0);
export function day(d: Date) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function shift(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
}
export function read(key: string): unknown {
  try {
    return JSON.parse(device.getItem(key) || "null");
  } catch {
    return null;
  }
}
function load() {
  const stored = read(progressKey);
  if (stored && typeof stored === "object" && "entries" in stored && Array.isArray(stored.entries)) {
    const entries: Entry[] = stored.entries.filter(
      (e) =>
        e && modes.includes(e.mode) && typeof e.date === "string" && /^\d{4}-\d\d-\d\d$/.test(e.date),
    );
    return { entries, offset: count("offset" in stored ? stored.offset : 0) };
  }
  return { entries: [] as Entry[], offset: 0 };
}
export function summarize(entries: Entry[], now: Date, offset = 0, legacyDates: string[] = []) {
  const today = day(now);
  const monday = day(shift(now, -((now.getDay() + 6) % 7)));
  const dates = entries.map((e) => e.date).concat(legacyDates);
  const unique = new Set(dates);
  let streak = 0;
  while (unique.has(day(shift(now, -streak)))) streak++;
  const last7 = dates.filter((d) => d >= day(shift(now, -6)) && d <= today);
  const previous = dates.filter((d) => d >= day(shift(now, -13)) && d <= day(shift(now, -7))).length;
  const types = new Set(entries.map((e) => e.mode));
  const badges = [
    [entries.length + offset > 0, "第一次开口"],
    [types.size === 5, "五种练习都试过"],
    [types.has("daily"), "走进生活"],
    [new Set(last7).size >= 3, "七天里练了三天"],
  ] as const;
  return {
    last7: last7.length,
    previous,
    activeDays: new Set(last7).size,
    badges: badges.filter(([done]) => done).map(([, name]) => name),
    today,
    streak,
    total: entries.length + offset,
    daily: entries.some((e) => e.date === today && e.mode === "daily"),
    rested: entries.some((e) => e.date === today && e.mode === "rest"),
    week: dates.filter((d) => d >= monday && d <= today).length,
    days: Array.from({ length: 7 }, (_, i) => dates.filter((d) => d === day(shift(now, i - 6))).length),
    entries,
  };
}
export function finish(mode: Mode, now = new Date(), scene?: string) {
  const data = load();
  const date = day(now);
  if (
    (mode === "daily" || mode === "rest") &&
    data.entries.some((e) => e.date === date && e.mode === mode)
  )
    return false;
  data.entries.push({ date, mode, scene });
  if (data.entries.length > 5000) data.offset += data.entries.splice(0, 1000).length;
  try {
    device.setItem(progressKey, JSON.stringify(data));
    window.dispatchEvent(new Event("weiyu:practice-updated"));
    return true;
  } catch {
    return false;
  }
}
export const outcomes = ["说出口了", "试了一部分", "想再练练"];
export function reflect(outcome: string, now = new Date()) {
  if (!outcomes.includes(outcome)) return false;
  const data = load();
  const entry = data.entries.find((e) => e.date === day(now) && e.mode === "daily");
  if (!entry) return false;
  entry.outcome = outcome;
  try {
    device.setItem(progressKey, JSON.stringify(data));
    window.dispatchEvent(new Event("weiyu:practice-updated"));
    return true;
  } catch {
    return false;
  }
}
export function useProgress() {
  const [stats, set] = useState(() => summarize([], new Date(2020, 0, 1)));
  useEffect(() => {
    const sync = () => {
      const { entries, offset } = load();
      const dates = read("weiyu-practice-dates");
      set(
        summarize(
          entries,
          new Date(),
          offset + count(read("weiyu-practice-count")),
          Array.isArray(dates)
            ? dates.filter((d) => typeof d === "string" && /^\d{4}-\d\d-\d\d$/.test(d))
            : [],
        ),
      );
    };
    sync();
    const id = setInterval(sync, 30000);
    const events = ["storage", "weiyu:practice-updated", "focus", "pageshow"];
    events.forEach((name) => window.addEventListener(name, sync));
    return () => {
      clearInterval(id);
      events.forEach((name) => window.removeEventListener(name, sync));
    };
  }, []);
  return stats;
}
