export const step030 = {
  version: "2.10.1",
  area: "性能",
  title: "限制接口响应时间",
  validate(value: unknown): boolean {
    return typeof value === 'number' && value <= 1500;
  },
} as const;
