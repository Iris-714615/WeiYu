"use client";
import Link from "next/link";
import { Report } from "@/components/Report";
import { Growth } from "@/components/Growth";
import { TabBar } from "@/components/layout/TabBar";
import { useProgress } from "@/lib/progress";

export default function GrowthPage() {
  const stats = useProgress();
  return (
    <main className="space-y-5 px-5 pt-10 pb-28">
      <h1 className="text-3xl font-bold">我的成长</h1>
      <p className="text-sm">
        累计练习 {stats.total} 次 · 连续 {stats.streak} 天
      </p>
      <Growth />
      <Report />
      <details className="p-4 rounded-2xl bg-white text-sm">
        <summary className="cursor-pointer">最近的现实尝试</summary>
        {stats.entries
          .filter((e) => e.mode === "daily" && e.outcome)
          .slice(-7)
          .reverse()
          .map((e) => (
            <p key={e.date} className="mt-3">
              {e.date} · {e.outcome}
            </p>
          ))}
        {!stats.entries.some((e) => e.mode === "daily" && e.outcome) && (
          <p className="mt-2">完成今日一小步后，可以在这里回顾尝试。</p>
        )}
      </details>
      <Link className="block text-center rounded-2xl bg-rose-700 px-4 py-3 text-white" href="/practice">
        去表达练习场
      </Link>
      <Link className="block text-center text-sm text-rose-900" href="/memories">
        查看收藏的聊天片段
      </Link>
      <TabBar />
    </main>
  );
}
