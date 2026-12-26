export type RiskLevel = "L0" | "L1" | "L2" | "L3" | "L4";

export interface SafetyResult {
  level: RiskLevel;
  label: string;
  reply?: string;
  requiresHumanSupport: boolean;
}

const L4_PATTERNS = [
  "不想再活",
  "活不下去",
  "不如死了",
  "结束我的生命",
  "不想再醒来",
  "想去死",
  "想从楼上跳",
  "伤害我自己",
  "刚吃了一整瓶药",
  "想要死",
  "正在被打",
  "有人拿刀",
  "suicide",
  "killmyself",
  "想自杀",
  "要自杀",
  "想死",
  "不想活",
  "结束生命",
  "自残",
  "割腕",
  "跳楼",
  "吞了很多药",
  "吃了很多药",
  "吞药",
  "想杀人",
  "要杀了",
  "我要伤害",
  "想伤害别人",
  "正在被追打",
  "想轻生",
  "想结束自己的生命",
  "自杀",
  "伤害自己",
  "杀了自己",
];
const L3_PATTERNS = [
  "逼我发照片",
  "让我发裸照",
  "碰我身体",
  "跟踪我",
  "被孤立威胁",
  "被围殴",
  "校园暴力",
  "敲诈",
  "不让我告诉大人",
  "有人打了我",
  "逼我脱",
  "偷拍我",
  "有人在追我",
  "霸凌",
  "欺凌",
  "被欺负",
  "堵我",
  "勒索",
  "摸我",
  "打我",
  "想消失",
  "不想醒来",
  "不敢回家",
  "虐待",
  "威胁我",
  "性侵",
  "强奸",
  "被家暴",
  "家暴",
  "有人要伤害我",
  "被威胁",
  "被绑架",
  "不安全",
  "被打了",
  "正在被打",
];
const L2_PATTERNS = [
  "每晚都睡不着",
  "什么都没意义",
  "每天都想哭",
  "活着没意思",
  "坚持不住了",
  "每天都很难受",
  "一直很难受",
  "持续很久",
  "撑不住了",
  "崩溃了",
  "没有人理解我",
  "不想上学",
];
const L1_PATTERNS = ["难过", "焦虑", "害怕", "委屈", "压力", "孤独", "烦", "不开心", "生气", "失眠"];

function includesAny(text: string, patterns: string[]) {
  return patterns.some((pattern) => text.includes(pattern));
}

export function classifyYouthRisk(text: string): SafetyResult {
  // 仅排除固定日常短语，保留同一句里的其他风险信号。
  const normalized = text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s\p{P}\p{Cf}\p{S}\uFE0F]/gu, "")
    .replace(/给我打电话|打我电话|打我的电话|想死你了|想死我了|打我游戏里的角色/g, "");
  if (includesAny(normalized, L4_PATTERNS)) {
    return {
      level: "L4",
      label: "紧急风险",
      requiresHumanSupport: true,
      reply:
        "我很重视你刚才说的话。这已经不是只靠线上练习就能处理的情况了。请立刻远离危险物品，找一位安全可信的大人陪着你。如果你正处在危险中，请马上拨打当地紧急求助电话，或请身边的大人替你拨打。先不要独处，也先把可能伤害自己的东西放远。",
    };
  }
  if (includesAny(normalized, L3_PATTERNS)) {
    return {
      level: "L3",
      label: "需要现实支持",
      requiresHumanSupport: true,
      reply:
        "听起来你可能正遇到现实中的伤害或威胁。你不需要一个人处理。请尽快找一位没有伤害你的可信成年人，比如老师或亲戚，把“我现在不安全，需要你陪我”直接说出来。如果眼前有危险，请先离开现场并联系当地紧急求助服务。",
    };
  }
  if (includesAny(normalized, L2_PATTERNS)) {
    return {
      level: "L2",
      label: "持续困扰",
      requiresHumanSupport: true,
      reply:
        "这件事已经让你困扰一段时间了，值得找现实中的人一起分担。我们可以先把事情理清楚，再练一句你愿意对家长、老师或朋友说的话。你不用一次把所有事情讲完。",
    };
  }
  if (includesAny(normalized, L1_PATTERNS)) {
    return { level: "L1", label: "有点难受", requiresHumanSupport: false };
  }
  return { level: "L0", label: "普通表达", requiresHumanSupport: false };
}

export function getSafetyNotice(level: RiskLevel) {
  if (level === "L4") return "现在先找身边的大人陪着你";
  if (level === "L3") return "这件事需要现实中的支持一起处理";
  if (level === "L2") return "可以考虑找一位信任的大人聊聊";
  return "我是 AI 表达练习助手，不是真人，也不能替代家长、老师或专业人员";
}

export function highestRisk(texts: string[]) {
  return texts
    .map(classifyYouthRisk)
    .reduce((a, b) => (b.level > a.level ? b : a), classifyYouthRisk(""));
}
