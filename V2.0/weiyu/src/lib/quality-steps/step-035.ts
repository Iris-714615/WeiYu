export const step035 = {
  version: "2.10.6",
  area: "隐私",
  title: "确认遥测同意",
  validate(value: unknown): boolean {
    return value === true || value === false;
  },
} as const;
