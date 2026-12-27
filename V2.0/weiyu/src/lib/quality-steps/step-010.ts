export const step010 = {
  version: "2.8.1",
  area: "账号",
  title: "校验过期时间",
  validate(value: unknown): boolean {
    return typeof value === "number" && value > Date.now();
  },
} as const;
