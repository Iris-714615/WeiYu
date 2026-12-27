export const step029 = {
  version: "2.10.0",
  area: "性能",
  title: "限制首屏预算",
  validate(value: unknown): boolean {
    return typeof value === 'number' && value <= 200;
  },
} as const;
