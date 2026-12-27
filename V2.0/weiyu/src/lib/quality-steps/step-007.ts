export const step007 = {
  version: "2.7.8",
  area: "隐私",
  title: "识别本机范围",
  validate(value: unknown): boolean {
    return value === 'local-only';
  },
} as const;
