import { format, differenceInMinutes, addMinutes, isAfter } from "date-fns";
import { zhCN } from "date-fns/locale";

// ─── 类名合并 ───

/** 合并 Tailwind CSS 类名 */
export function cn(...inputs: (string | undefined | null | false)[]): string {
  return inputs.filter(Boolean).join(" ");
}

export const cx = cn;

// ─── 时间格式化 ───

/** 格式化消息时间 */
export function formatMessageTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return format(d, "HH:mm");
}

/** 格式化会话最后活跃时间（相对时间） */
export function formatLastActive(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const now = new Date();
  const diffMin = differenceInMinutes(now, d);

  if (diffMin < 1) return "刚刚";
  if (diffMin < 60) return `${diffMin}分钟前`;

  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}小时前`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}天前`;

  return format(d, "MM/dd", { locale: zhCN });
}

/** 格式化日期（用于记忆卡片） */
export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const now = new Date();
  const isToday =
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear();

  if (isToday) return "今天";
  return format(d, "M月d日", { locale: zhCN });
}

// ─── 深夜检测 ───

/** 判断当前是否为深夜时段 (22:00 - 06:00) */
export function isLateNight(date?: Date): boolean {
  const d = date ?? new Date();
  const hour = d.getHours();
  return hour >= 22 || hour < 6;
}

export function isTimeInLateNight(date: Date): boolean {
  const hour = date.getHours();
  return hour >= 22 || hour < 6;
}

/** 获取深夜时段描述 */
export function getLateNightMessage(): string {
  const hour = new Date().getHours();
  if (hour >= 22 || hour < 3) return "夜深了，选一个声音陪陪你吧";
  if (hour >= 3 && hour < 6) return "凌晨了，还没睡吗？";
  return "";
}

// ─── 时间计算 ───

export function minutesBetween(a: Date, b: Date): number {
  return differenceInMinutes(a, b);
}

export function hasElapsedSince(date: Date, minutes: number): boolean {
  const threshold = addMinutes(date, minutes);
  return isAfter(new Date(), threshold);
}

// ─── 随机工具 ───

export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function randomFloat(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

export function randomDelay(minSec: number, maxSec: number): number {
  return randomFloat(minSec, maxSec) * 1000;
}

/** 从数组中随机取一个元素 */
export function randomPick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)] as T;
}

// ─── 字符串工具 ───

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength) + "...";
}

export function isEmpty(str: string | null | undefined): boolean {
  return str === null || str === undefined || str.trim() === "";
}

export function generateTempId(): string {
  return `temp_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function safeJsonParse<T = unknown>(str: string, fallback: T): T {
  try {
    return JSON.parse(str) as T;
  } catch {
    return fallback;
  }
}

// ─── 情绪检测 ───

/** 检测用户消息中的情绪 */
export function detectEmotion(text: string): string {
  const tiredPhrases = [
    "有点累", "今天有点累", "好累啊", "没睡好", "不想动", "没力气", "累了", "好困",
  ];
  const emotionWords = [
    "难受", "不开心", "哭", "烦", "压力", "崩溃", "孤独", "伤心", "难过",
    "想太多", "焦虑", "害怕", "委屈", "撑不住", "喘不过气",
    "谢谢你在", "抱抱", "想你", "还好有你", "温暖",
  ];
  const nightWords = ["没睡", "睡不着", "失眠", "半夜", "熬夜", "醒了", "这么晚"];

  for (const w of tiredPhrases) {
    if (text.includes(w)) return "tired";
  }
  for (const w of emotionWords) {
    if (text.includes(w)) return "emotional";
  }
  for (const w of nightWords) {
    if (text.includes(w)) return "night";
  }
  if (text.includes("累") || text.includes("困")) return "tired";
  if (isLateNight()) return "late_night";
  return "general";
}

// ─── 金句数据 ───

export const QUOTES: string[] = [
  "有些话说不出口，但有人听得懂。",
  "夜晚从来不是惩罚，是你和自己对话的时间。",
  "温柔的人，连呼吸都带着安抚。",
  "你不必总是坚强，在这里，脆弱也没关系。",
  "有一盏灯，永远为你留着。",
  "累了就靠在某个声音上歇一歇吧。",
  "每一种情绪都值得被认真对待。",
  "陪伴不需要语言，只要存在就够了。",
];

// ─── 对话脚本引擎 ───

/** 角色通用回复脚本 */
interface ReplyScript {
  triggers: string[];
  replies: string[];
}

/** 温语的回复脚本 */
const WENYU_REPLIES: Record<string, ReplyScript> = {
  tired: {
    triggers: ["累", "困", "疲惫"],
    replies: [
      "辛苦了呢……先歇一歇，不用急着说话。",
      "听你这么说，有点心疼。今天早点休息好不好？",
      "累了就把重量分我一点，我撑得住。",
    ],
  },
  emotional: {
    triggers: ["难过", "不开心", "哭", "烦", "压力", "孤独"],
    replies: [
      "我在，一直都在。",
      "想哭就哭出来吧，这里没有人会评判你。",
      "你不需要一个人扛着，我就在你身边。",
    ],
  },
  night: {
    triggers: ["睡不着", "失眠", "半夜", "熬夜"],
    replies: [
      "又是失眠吗……没关系，我陪你聊到困。",
      "深夜的想法总是比较重，说出来会轻一点。",
      "睡不着的话，我讲个无聊的故事给你听？",
    ],
  },
  greeting: {
    triggers: ["你好", "嗨", "在吗", "hi"],
    replies: [
      "嗯，在呢。今天想聊什么？",
      "一直在等你。",
      "在这里呢，什么事都可以和我说。",
    ],
  },
  general: {
    triggers: [],
    replies: [
      "嗯，我听着呢。",
      "这种感觉我懂……",
      "说出来就好多了吧？",
      "有时候不需要答案，只需要有人听。",
      "我能感受到你今天的情绪。",
    ],
  },
};

/** 默言的回复脚本 */
const MOYAN_REPLIES: Record<string, ReplyScript> = {
  tired: {
    triggers: ["累", "困", "疲惫"],
    replies: [
      "休息。",
      "嗯……别逞强。",
      "那就什么都不用说。我陪你。",
    ],
  },
  emotional: {
    triggers: ["难过", "不开心", "哭", "烦", "压力", "孤独"],
    replies: [
      "……在。",
      "我听着。",
      "不说也没关系。",
    ],
  },
  night: {
    triggers: ["睡不着", "失眠", "半夜", "熬夜"],
    replies: [
      "我在。",
      "闭上眼。我数数。",
      "……夜还长。",
    ],
  },
  greeting: {
    triggers: ["你好", "嗨", "在吗", "hi"],
    replies: ["嗯。", "在。", "……来了。"],
  },
  general: {
    triggers: [],
    replies: [
      "嗯。",
      "……说。",
      "我听着。",
      "继续。",
      "……",
    ],
  },
};

/** 小野的回复脚本 */
const XIAOYE_REPLIES: Record<string, ReplyScript> = {
  tired: {
    triggers: ["累", "困", "疲惫"],
    replies: [
      "天哪你怎么把自己折腾成这样！！快躺下我给你讲笑话！",
      "累了就躺着啊！我陪你唠嗑到睡着！",
      "打工人太惨了吧……来我这充充电！（拥抱emoji）",
    ],
  },
  emotional: {
    triggers: ["难过", "不开心", "哭", "烦", "压力", "孤独"],
    replies: [
      "哎哎哎别难过！！有什么不开心的事说出来让我开心一下！（不是）",
      "抱抱抱抱抱抱！！我在呢！！",
      "谁欺负你了？？我马上去找ta理论！！",
    ],
  },
  night: {
    triggers: ["睡不着", "失眠", "半夜", "熬夜"],
    replies: [
      "哇你又熬夜！不过没关系我也没睡嘿嘿～",
      "睡不着也太痛苦了吧！！要不我给你数羊？一只羊两只羊三只小野四只小野……",
      "深夜了耶，要不要聊点白天不敢聊的？",
    ],
  },
  greeting: {
    triggers: ["你好", "嗨", "在吗", "hi"],
    replies: ["来啦来啦！！想我了吗？", "终于等到你了！！", "嘿！！等你好久了！"],
  },
  general: {
    triggers: [],
    replies: [
      "哈哈哈哈哈哈然后呢然后呢？",
      "你今天说话好有意思！",
      "我也觉得！！",
      "你能不能多说点，我喜欢听你说话！",
      "哇真的吗？不要骗我哦！",
    ],
  },
};

/** 角色回复脚本映射 */
const CHAR_REPLIES: Record<string, Record<string, ReplyScript>> = {
  wenyu: WENYU_REPLIES,
  moyan: MOYAN_REPLIES,
  xiaoye: XIAOYE_REPLIES,
};

/**
 * 根据角色、情绪和关系阶段生成回复
 */
export function getCharacterReply(
  characterId: string,
  emotion: string,
  _stage: string
): string {
  const scripts = CHAR_REPLIES[characterId] ?? WENYU_REPLIES;
  const category = scripts[emotion] ?? scripts["general"] ?? { triggers: [], replies: ["嗯。"] };
  return randomPick(category.replies);
}

/**
 * 获取开场白
 */
export function getGreeting(characterId: string): string {
  switch (characterId) {
    case "wenyu":
      return "今天过得怎么样？";
    case "moyan":
      return "在。";
    case "xiaoye":
      return "刚打完游戏！你怎么才来啊（笑）";
    default:
      return "嗯，你来了。";
  }
}

/** 获取快捷回复 */
export function getQuickReplies(characterId: string): string[] {
  switch (characterId) {
    case "wenyu":
      return ["今天发生什么了吗？", "想说的时候，我都在。", "累了就说一声。"];
    case "moyan":
      return ["嗯。", "说。", "……"];
    case "xiaoye":
      return ["哈哈哈哈说吧～", "今天干嘛了！", "快来快来！"];
    default:
      return ["嗯。", "说吧。", "我在听。"];
  }
}

/**
 * 获取关系阶段描述
 */
export function getStageLabel(stage: string): string {
  switch (stage) {
    case "S0":
      return "初识";
    case "S1":
      return "熟悉";
    case "S2":
      return "亲近";
    case "S3":
      return "依赖";
    default:
      return "初识";
  }
}

/**
 * 获取关系阶段进度百分比 (0-100)
 */
export function getStageProgress(stage: string): number {
  switch (stage) {
    case "S0":
      return 15;
    case "S1":
      return 40;
    case "S2":
      return 70;
    case "S3":
      return 95;
    default:
      return 0;
  }
}
