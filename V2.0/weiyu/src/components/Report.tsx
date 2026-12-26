"use client";
import { useState } from "react";
import { weekly } from "@/lib/report";
import { useProgress } from "@/lib/progress";
export function Report() {
  const [previous, pick] = useState(false);
  const [notice, tell] = useState("");
  const stats = useProgress();
  const text = weekly(stats.entries, new Date(stats.today + "T12:00:00"), previous);
  return (
    <details className="rounded-2xl bg-white p-5 text-sm">
      <summary className="cursor-pointer font-semibold">给家人看的练习周报</summary>
      <p className="my-3 text-stone-600 leading-6">
        仅汇总本机练习类型、次数和天数。不含原文、具体场景和个人反馈。由你决定是否复制，没有自动发送。
      </p>
      <select
        aria-label="周报周期"
        className="bg-rose-50 rounded-lg p-2"
        value={previous ? "last" : "this"}
        onChange={(e) => {
          tell("");
          pick(e.target.value === "last");
        }}
      >
        <option value="this">本周至今</option>
        <option value="last">上一周</option>
      </select>
      <p className="leading-7 whitespace-pre-line my-3">{text}</p>
      <button
        className="underline py-2 text-rose-900"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            tell("已复制，请确认接收人后再分享。");
          } catch {
            tell("请选中上方摘要手动复制。");
          }
        }}
      >
        只复制以上摘要
      </button>
      <span role="status">{notice}</span>
    </details>
  );
}
