export const step037 = {
  version: "2.10.8",
  area: "支持",
  title: "校验支持时段",
  validate(value: unknown): boolean {
    return typeof value === 'number' && value >= 0 && value < 24;
  },
} as const;
