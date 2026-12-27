export const step017 = {
  version: "2.8.8",
  area: "隐私",
  title: "确认同意版本存在",
  validate(value: unknown): boolean {
    return typeof value === 'string' && /^v\d+$/.test(value);
  },
} as const;
