export const step023 = {
  version: "2.9.4",
  area: "网络",
  title: "生成无缓存策略",
  validate(value: unknown): boolean {
    return value === 'no-store';
  },
} as const;
