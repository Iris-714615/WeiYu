import { day, shift, type Mode } from "./progress";
import { options } from "./workshop";

// 仅从日期和固定模式构造摘要，绝不拼接用户内容。
export function weekly(entries: { mode: Mode; date: string }[], now: Date, previous: boolean) {
  const start = shift(now, -((now.getDay() + 6) % 7) - (previous ? 7 : 0));
  const end = previous ? shift(start, 6) : now;
  const rows = entries.filter((e) => e.date >= day(start) && e.date <= day(end));
  const counts = options.map(
    ([mode, name]) => name + " " + rows.filter((e) => e.mode === mode).length + " 次",
  );
  const note = rows.some((e) => e.mode === "daily")
    ? "可以问问孩子，哪一次尝试让你感到自在？"
    : "可以先听孩子说，等对方愿意时再提供建议。";
  return [
    day(start) + " 至 " + day(end),
    "练习 " + rows.length + " 次，共 " + new Set(rows.map((e) => e.date)).size + " 天",
    ...counts,
    note,
  ].join("\n");
}
