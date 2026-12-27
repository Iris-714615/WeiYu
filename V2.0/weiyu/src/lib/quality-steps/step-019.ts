export const step019 = {
  version: "2.9.0",
  area: "存储",
  title: "限制本机缓存大小",
  validate(value: unknown): boolean {
    return typeof value === 'number' && value >= 0 && value <= 5242880;
  },
} as const;
