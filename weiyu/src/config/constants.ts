/**
 * 业务常量定义
 *
 * 包含：情绪词表、深夜时段、延迟策略、触发阈值等
 */

// ─── 深夜时段 ───

/** 深夜开始时间 (小时) */
export const LATE_NIGHT_START = 22;
/** 深夜结束时间 (小时) */
export const LATE_NIGHT_END = 6;

// ─── 响应延迟策略 (秒) ───

export const RESPONSE_DELAYS: Record<string, [number, number]> = {
  /** 普通聊天: 1-2s */
  normal: [1, 2],
  /** 情绪态: 2-4s */
  emotional: [2, 4],
  /** 亲密态: 3-6s */
  intimate: [3, 6],
};

// ─── 情绪关键词表 ───

/** 疲惫类情绪词 */
export const TIRED_KEYWORDS = [
  "累", "困", "疲惫", "乏力", "不想动", "没力气",
  "加班", "熬夜", "通宵", "没睡好",
];

/** 孤独类情绪词 */
export const LONELY_KEYWORDS = [
  "孤独", "寂寞", "一个人", "没人", "空荡荡",
  "想找人说话", "无聊", "闷", "冷清",
];

/** 低落类情绪词 */
export const SAD_KEYWORDS = [
  "难过", "不开心", "哭", "伤心", "难受", "委屈",
  "郁闷", "烦", "低落", "沮丧", "失望",
];

/** 焦虑类情绪词 */
export const ANXIOUS_KEYWORDS = [
  "焦虑", "紧张", "担心", "害怕", "不安", "慌",
  "压力", "不知所措",
];

/** 依赖表达词 (触发关系升级) */
export const DEPENDENCY_KEYWORDS = [
  "想你", "离不开你", "还好有你", "只有你",
  "习惯了", "有你在", "陪我", "别走",
];

/** TTS 触发关键词 */
export const TTS_TRIGGER_KEYWORDS = [
  "晚安", "陪着你", "我在", "想你", "喜欢你", "乖",
  "抱抱", "别难过", "没事的",
];

// ─── 主动消息配置 ───

/** 前端轮询间隔 (毫秒) */
export const PROACTIVE_POLL_INTERVAL = 30000;

/** 深夜陪伴: 未互动时间范围 (分钟) */
export const LATE_NIGHT_IDLE_MIN = 30;
export const LATE_NIGHT_IDLE_MAX = 90;

/** 生活分享每日最大次数 */
export const LIFE_SHARE_MAX_PER_DAY = 1;

// ─── LLM 默认配置 ───

export const LLM_DEFAULT_CONFIG = {
  model: "gpt-4o",
  temperature: 0.8,
  maxTokens: 500,
  stream: true,
};

// ─── 密码安全 ───

export const BCRYPT_ROUNDS = 12;
export const PASSWORD_MIN_LENGTH = 8;

// ─── JWT ───

export const JWT_MAX_AGE_SECONDS = 7 * 24 * 60 * 60; // 7天

// ─── 消息分页 ───

export const MESSAGE_PAGE_SIZE = 50;

// ─── 图片延迟 ───

/** 图片生成延迟范围 (秒) */
export const IMAGE_DELAY_MIN = 7;
export const IMAGE_DELAY_MAX = 20;

/** 图片轮询间隔 (毫秒) */
export const IMAGE_POLL_INTERVAL = 5000;

// ─── "正在输入" 配置 ───

/** "正在输入..." 显示概率 */
export const TYPING_INDICATOR_PROBABILITY = 0.65;

// ─── 静默态配置 ───

/** 静默态触发时间 (分钟) */
export const SILENT_MODE_TIMEOUT = 5;
