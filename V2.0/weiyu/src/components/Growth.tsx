"use client";
import { useProgress, read, type Mode } from "@/lib/progress";
import { useEffect, useState } from "react";

const abilities = [
  ["认识情绪", "emotion_recognition", ["emotion"]],
  ["清楚表达", "clear_expression", ["expression"]],
  ["社交练习", "social_practice", ["roleplay"]],
  ["自我调节", "self_regulation", ["emotion", "rest"]],
  ["现实连接", "real_world_support", ["daily"]],
] as const;

export function Growth() {
  const stats = useProgress();
  const [legacy, setLegacy] = useState<Record<string, number>>({});
  useEffect(() => {
    const scores = read("weiyu-growth-scores");
    if (scores && typeof scores === "object") setLegacy(scores as Record<string, number>);
  }, []);
  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm">
      <div className="flex items-baseline justify-between">
        <h2 className="font-bold">我的五项练习</h2>
        <span className="text-sm text-rose-800">本周 {stats.week} 次</span>
      </div>
      <p className="mt-2 text-xs leading-5 text-stone-600">
        进度表示练习量。每次增加两格，满 100 格后仍记录次数。
      </p>
      {abilities.map(([label, key, modes]) => {
        const old = legacy[key];
        const value = Math.min(
          100,
          (typeof old === "number" && Number.isFinite(old) ? Math.max(0, old) : 0) +
            stats.entries.filter((e) => (modes as readonly Mode[]).includes(e.mode)).length * 2,
        );
        return (
          <label key={key} className="mt-4 block text-sm">
            <span className="flex justify-between">
              {label}
              <span>{value}/100</span>
            </span>
            <progress className="w-full h-2 accent-rose-600" value={value} max="100" />
          </label>
        );
      })}
      <div className="rounded-2xl bg-rose-50 p-4 mt-5">
        <h3 className="text-sm font-semibold">近 7 天 · 有 {stats.activeDays} 天练过</h3>
        <div className="flex justify-between gap-1.5 my-4" aria-label="近七天练习分布">
          {stats.days.map((n, i) => (
            <div className="flex flex-col items-center flex-1 gap-1 text-xs" key={i}>
              <span>{n}</span>
              <div className="h-10 w-3 flex items-end">
                <div
                  className="bg-[#9b415d] w-full rounded-full"
                  style={{ height: n ? Math.max(5, (n * 40) / Math.max(...stats.days)) : 2 }}
                />
              </div>
              <span className="text-center">{i === 6 ? "今天" : i === 5 ? "昨天" : 6 - i + "天前"}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-stone-700">
          近七天 {stats.last7} 次 · 前七天 {stats.previous} 次
        </p>
      </div>
      <div className="flex gap-2 flex-wrap mt-3">
        {stats.badges.map((b) => (
          <span key={b} className="text-xs rounded-full bg-teal-50 text-teal-900 p-2">
            ✓ {b}
          </span>
        ))}
      </div>
    </section>
  );
}
