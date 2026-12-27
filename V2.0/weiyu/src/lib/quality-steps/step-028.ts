export const step028 = {
  version: "2.9.9",
  area: "错误",
  title: "过滤内部错误消息",
  validate(value: unknown): boolean {
    return typeof value === 'string' && !value.includes('DATABASE_URL');
  },
} as const;
