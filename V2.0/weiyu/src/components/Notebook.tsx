"use client";
import { device } from "../lib/device";
import { useEffect, useState } from "react";
import { read } from "@/lib/progress";

const key = "weiyu-saved-lines";
function lines(): string[] {
  const list = read(key);
  return Array.isArray(list)
    ? list.filter((x) => typeof x === "string" && x.length <= 600).slice(0, 6)
    : [];
}
function write(next: string[]) {
  try {
    device.setItem(key, JSON.stringify(next));
    window.dispatchEvent(new Event("weiyu:lines"));
    return true;
  } catch {
    return false;
  }
}
export function SaveLine({ text, remove = false }: { text: string; remove?: boolean }) {
  const [status, set] = useState("");
  return (
    <div className="mt-1 flex flex-wrap items-center gap-4 text-sm text-rose-800">
      <button
        className="py-2"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            set("已复制");
          } catch {
            set("请长按或选中文字复制");
          }
        }}
      >
        复制
      </button>
      <button
        className="py-2"
        onClick={() => {
          const rest = lines().filter((v) => v !== text);
          set(
            write(remove ? rest : [text, ...rest].slice(0, 6))
              ? remove
                ? "已移除"
                : "已保存到本机"
              : "浏览器无法保存",
          );
        }}
      >
        {remove ? "移除" : "保存这句"}
      </button>
      <span role="status">{status}</span>
    </div>
  );
}
export function Notebook() {
  const [items, set] = useState<string[]>([]);
  useEffect(() => {
    const sync = () => set(lines());
    sync();
    window.addEventListener("weiyu:lines", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("weiyu:lines", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return (
    <details className="rounded-2xl bg-white p-4 text-sm">
      <summary className="cursor-pointer">我保存的句子 · {items.length}/6</summary>
      <p className="my-2 text-xs text-stone-600">只保留最近六句，共用浏览器的人也可能看到。</p>
      {items.map((line) => (
        <div key={line} className="border-t pt-3 break-words">
          {line}
          <SaveLine text={line} remove />
        </div>
      ))}
    </details>
  );
}
