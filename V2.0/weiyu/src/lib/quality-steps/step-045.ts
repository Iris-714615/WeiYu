export const step045 = {
  version: "2.11.6",
  area: "输入",
  title: "限制文本长度",
  validate(value: unknown): boolean {
    return typeof value === 'string' && value.length <= 500;
  },
} as const;
