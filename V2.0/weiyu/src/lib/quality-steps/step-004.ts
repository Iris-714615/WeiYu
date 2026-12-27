export const step004 = {
  version: "2.7.5",
  area: "数据库",
  title: "拒绝空连接结果",
  validate(value: unknown): boolean {
    return Boolean(value);
  },
} as const;
