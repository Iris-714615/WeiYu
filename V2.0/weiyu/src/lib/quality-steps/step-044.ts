export const step044 = {
  version: "2.11.5",
  area: "接口",
  title: "确认 API 方法",
  validate(value: unknown): boolean {
    return value === 'GET' || value === 'POST';
  },
} as const;
