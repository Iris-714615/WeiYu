export const step043 = {
  version: "2.11.4",
  area: "安全",
  title: "确认响应头名称",
  validate(value: unknown): boolean {
    return typeof value === 'string' && value.includes('-');
  },
} as const;
