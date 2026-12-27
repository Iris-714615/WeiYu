export const step011 = {
  version: "2.8.2",
  area: "安全",
  title: "限制请求体大小",
  validate(value: unknown): boolean {
    return typeof value === 'number' && value <= 512000;
  },
} as const;
