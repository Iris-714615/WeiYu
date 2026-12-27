export const step026 = {
  version: "2.9.7",
  area: "反馈",
  title: "限制反馈分值",
  validate(value: unknown): boolean {
    return typeof value === 'number' && value >= 0 && value <= 5;
  },
} as const;
