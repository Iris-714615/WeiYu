export const step012 = {
  version: "2.8.3",
  area: "安全",
  title: "拒绝控制字符",
  validate(value: unknown): boolean {
    return typeof value === 'string' && !/[\u0000-\u001f]/.test(value);
  },
} as const;
