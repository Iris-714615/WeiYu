export const step021 = {
  version: "2.9.2",
  area: "会话",
  title: "限制会话年龄",
  validate(value: unknown): boolean {
    return typeof value === 'number' && value >= 0 && value <= 86400000;
  },
} as const;
