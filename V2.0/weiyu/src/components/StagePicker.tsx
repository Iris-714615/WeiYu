"use client";
import { device } from "../lib/device";
import { useEffect, useState } from "react";

const examples = {
  小学阶段: "同桌拿走了我的彩笔，我想要回来。",
  初中阶段: "朋友总给我起外号，我想让他停下来。",
  高中阶段: "考试前我需要安静，想和家人商量复习时间。",
};
export function StagePicker({ onSample }: { onSample: (s: string) => void }) {
  const [band, setBand] = useState("初中阶段");
  function select(value: string) {
    const next = Object.hasOwn(examples, value) ? value : "初中阶段";
    setBand(next);
    onSample(examples[next as keyof typeof examples]);
  }
  useEffect(() => {
    try {
      select(device.getItem("weiyu-age-band") || "初中阶段");
    } catch {
      select("初中阶段");
    }
  }, []);
  return (
    <label className="flex items-center justify-between text-sm">
      练习示例
      <select
        className="rounded-xl bg-white p-2"
        value={band}
        onChange={(e) => {
          select(e.target.value);
          try {
            device.setItem("weiyu-age-band", e.target.value);
          } catch {}
        }}
      >
        {Object.keys(examples).map((item) => (
          <option key={item}>{item}</option>
        ))}
      </select>
    </label>
  );
}
