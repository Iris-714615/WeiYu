export const step036 = {
  version: "2.10.7",
  area: "隐私",
  title: "识别数据分类",
  validate(value: unknown): boolean {
    return value === 'public' || value === 'private' || value === 'sensitive';
  },
} as const;
