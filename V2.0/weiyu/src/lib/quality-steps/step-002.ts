export const step002 = {
  version: "2.7.3",
  area: "配置",
  title: "限制环境变量名称长度",
  validate(value: unknown): boolean {
    return typeof value === 'string' && value.length <= 160;
  },
} as const;
