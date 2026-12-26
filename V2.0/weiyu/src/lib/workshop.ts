import { classifyYouthRisk } from "./youth-safety";

export const options = [
  ["expression", "说清楚一件事", "换三种说法，选一句像自己的"],
  ["emotion", "整理情绪", "从感受找到真正的需要"],
  ["roleplay", "演练沟通", "跟同学、家长或老师练一回"],
  ["daily", "今日一小步", "在生活中试一句"],
  ["rest", "睡前放下", "让今天停在这里"],
] as const;
export function modeFrom(value: string | null) {
  return options.find(([key]) => key === value)?.[0] ?? "expression";
}
export function exercise(text: string, person: string, feeling: string, need: string) {
  const risk = classifyYouthRisk(text);
  if (risk.requiresHumanSupport) return { risk, lines: [] };
  const fact = text.trim().replace(/[。？！!?]+$/, "");
  if (!fact) return { risk, lines: [] };
  const you = person === "老师" ? "您" : "你";
  const opening =
    person === "老师"
      ? "老师，您现在方便吗？"
      : person === "家长"
        ? "我想留几分钟和你聊聊。"
        : "我有件事想和你商量。";
  const heart = "我感到" + feeling;
  return {
    risk,
    lines: [
      { label: "温和版", text: opening + fact + "。" + heart + "，" + you + "愿意" + need + "吗？" },
      { label: "直接版", text: fact + "。" + heart + "，请" + you + need + "。" },
      {
        label: "保护自己版",
        text:
          heart +
          "，想先把话说完。" +
          fact +
          "。我希望" +
          you +
          "能" +
          need +
          "。如果现在不方便，我们可以稍后再谈。",
      },
    ],
  };
}
