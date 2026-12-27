export const step020 = {
  version: "2.9.1",
  area: "存储",
  title: "校验导出格式",
  validate(value: unknown): boolean {
    return value === 'weiyu-local-v1';
  },
} as const;
