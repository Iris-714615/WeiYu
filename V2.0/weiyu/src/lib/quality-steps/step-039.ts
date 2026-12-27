export const step039 = {
  version: "2.11.0",
  area: "发布",
  title: "校验部署标识",
  validate(value: unknown): boolean {
    return typeof value === 'string' && /^[a-z0-9-]+$/.test(value);
  },
} as const;
