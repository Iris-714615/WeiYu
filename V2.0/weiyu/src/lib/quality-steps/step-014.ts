export const step014 = {
  version: "2.8.5",
  area: "可观测性",
  title: "限制事件标签数量",
  validate(value: unknown): boolean {
    return Array.isArray(value) && value.length <= 12;
  },
} as const;
