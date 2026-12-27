export const step032 = {
  version: "2.10.3",
  area: "发布",
  title: "确认功能开关类型",
  validate(value: unknown): boolean {
    return typeof value === 'boolean';
  },
} as const;
