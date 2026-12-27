export const step009 = {
  version: "2.8.0",
  area: "账号",
  title: "校验会话标识",
  validate(value: unknown): boolean {
    return typeof value === 'string' && value.length >= 16;
  },
} as const;
