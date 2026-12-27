export const step038 = {
  version: "2.10.9",
  area: "运维",
  title: "确认服务等级",
  validate(value: unknown): boolean {
    return value === 'standard' || value === 'critical';
  },
} as const;
