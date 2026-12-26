"use client";
import { useEffect, useState } from "react";
import { taskFor } from "@/lib/tasks";
import { device } from "@/lib/device";
import { read } from "@/lib/progress";

export function Daily({ date, done }: { date: string; done: boolean }) {
  const [band, select] = useState("初中阶段");
  const [offset, change] = useState(0);
  const [fail, error] = useState(false);
  useEffect(() => {
    let current = "初中阶段";
    try {
      current = device.getItem("weiyu-age-band") || current;
    } catch {}
    const saved = read("weiyu-task") as { date?: string; offset?: number; band?: string } | null;
    const same = saved?.date === date && typeof saved.band === "string";
    select(same && done ? saved.band! : current);
    change(
      same && typeof saved.offset === "number" && Number.isSafeInteger(saved.offset) && saved.offset >= 0
        ? saved.offset
        : 0,
    );
  }, [date, done]);
  useEffect(() => {
    if (date === "2020-01-01" || done) return;
    const timer = setTimeout(() => {
      try {
        device.setItem("weiyu-task", JSON.stringify({ date, offset, band }));
      } catch {
        error(true);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [offset, date, band, done]);
  return (
    <>
      <p className="mt-3 text-xs text-stone-600">{band} · 今日一小步</p>
      <p className="my-4 text-lg leading-8" aria-live="polite">
        {taskFor(band, date, offset)}
      </p>
      {!done && (
        <button className="text-sm py-2 underline" onClick={() => change((offset + 1) % 4)}>
          换一个任务
        </button>
      )}
      {fail && <p role="status">暂时不能保存选择。</p>}
    </>
  );
}
