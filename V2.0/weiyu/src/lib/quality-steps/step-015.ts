export const step015 = {
  version: "2.8.6",
  area: "支持",
  title: "验证求助链接",
  validate(value: unknown): boolean {
    return typeof value === 'string' && value.startsWith('https://');
  },
} as const;
