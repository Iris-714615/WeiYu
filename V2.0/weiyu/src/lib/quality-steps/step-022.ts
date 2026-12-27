export const step022 = {
  version: "2.9.3",
  area: "会话",
  title: "识别安全 Cookie 属性",
  validate(value: unknown): boolean {
    return typeof value === 'string' && value.includes('HttpOnly');
  },
} as const;
