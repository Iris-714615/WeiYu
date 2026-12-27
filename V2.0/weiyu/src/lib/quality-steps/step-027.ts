export const step027 = {
  version: "2.9.8",
  area: "错误",
  title: "限制公开错误码",
  validate(value: unknown): boolean {
    return typeof value === 'string' && /^WEIYU_[A-Z_]+$/.test(value);
  },
} as const;
