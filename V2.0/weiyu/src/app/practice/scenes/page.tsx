"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { bands, topics, findScenes } from "@/lib/scenes";
import { useProgress } from "@/lib/progress";
import { device } from "@/lib/device";
import { TabBar } from "@/components/layout/TabBar";
import { Support } from "@/components/Support";

export default function SceneLibrary() {
  const [band, select] = useState<string>("初中阶段");
  useEffect(() => {
    try {
      select(bands.find((b) => b === device.getItem("weiyu-age-band")) ?? "初中阶段");
    } catch {}
  }, []);
  const [topic, filter] = useState("");
  const [query, search] = useState("");
  const { entries } = useProgress();
  const completed = new Set(entries.map((e) => e.scene));
  const [fresh, setFresh] = useState(false);
  const matched = findScenes(band, topic, query);
  const list = matched.filter((s) => !fresh || !completed.has(s.id));
  return (
    <main className="library min-h-dvh px-5 pt-8 pb-28 bg-[#fff9f6]">
      <Link href="/practice" className="text-sm text-rose-900">
        ← 回到练习场
      </Link>
      <h1 className="my-4 text-3xl font-bold">生活场景库</h1>
      <div className="flex flex-wrap gap-2 mb-4">
        {bands.map((b) => (
          <button
            key={b}
            aria-pressed={band === b}
            className="rounded-full py-3 px-4 bg-white text-sm aria-pressed:bg-[#843951] aria-pressed:text-white"
            onClick={() => {
              select(b);
              try {
                device.setItem("weiyu-age-band", b);
              } catch {}
            }}
          >
            {b}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="search"
          maxLength={50}
          aria-label="搜索场景"
          className="min-w-0 flex-1 rounded-xl px-3 py-3"
          placeholder="试试「外号」或「考试」"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <select
          aria-label="场景分类"
          value={topic}
          onChange={(e) => filter(e.target.value)}
          className="bg-white rounded-xl p-2 text-sm"
        >
          <option value="">所有分类</option>
          {topics.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
      <label className="block mt-4 text-sm">
        <input type="checkbox" checked={fresh} onChange={(e) => setFresh(e.target.checked)} />{" "}
        只看还没练过的 · 已练 {matched.filter((s) => completed.has(s.id)).length}/{matched.length}
      </label>
      {!list.length && (
        <button
          onClick={() => {
            filter("");
            search("");
            setFresh(false);
          }}
          className="my-3 underline"
        >
          暂时没找到，清空筛选
        </button>
      )}
      <p className="my-3 text-sm text-stone-600" role="status">
        {list.length} 个场景 · 选一张试着念出来
      </p>
      <section className="grid gap-3 sm:grid-cols-2">
        {list.map((s) => (
          <article className="rounded-2xl bg-white p-5 shadow-sm" key={s.id}>
            <p className="text-xs text-rose-900">
              {s.category} · 对{s.person}说
            </p>
            <h2 className="mt-2 font-semibold">
              {s.title}
              {completed.has(s.id) && <small className="text-teal-800">　✓ 已练过</small>}
            </h2>
            <p className="my-2 text-sm leading-6">{s.fact}。</p>
            <details className="text-sm text-teal-900">
              <summary className="cursor-pointer py-2">试试这样开口</summary>我希望
              {s.person === "老师" ? "您" : "你"}能{s.need}。
            </details>
            <Link
              className="inline-block mt-3 border-t pt-3 text-sm text-rose-900 font-semibold"
              href={"/practice?scene=" + s.id}
            >
              带入练习 →
            </Link>
          </article>
        ))}
      </section>
      <Support />
      <TabBar />
    </main>
  );
}
