export const step046 = {
  version: "2.11.7",
  area: "内容",
  title: "限制外部链接",
  validate(value: unknown): boolean {
    return typeof value === 'string' && !value.startsWith('javascript:');
  },
} as const;
