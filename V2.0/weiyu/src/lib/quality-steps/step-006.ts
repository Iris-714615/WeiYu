export const step006 = {
  version: "2.7.7",
  area: "安全",
  title: "限制来源数量",
  validate(value: unknown): boolean {
    return Array.isArray(value) && value.length <= 20;
  },
} as const;
