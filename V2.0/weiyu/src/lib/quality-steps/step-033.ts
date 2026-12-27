export const step033 = {
  version: "2.10.4",
  area: "运维",
  title: "校验维护窗口",
  validate(value: unknown): boolean {
    return typeof value === 'number' && value >= 0 && value <= 1440;
  },
} as const;
