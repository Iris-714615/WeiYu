export const step034 = {
  version: "2.10.5",
  area: "运维",
  title: "限制发布通道",
  validate(value: unknown): boolean {
    return value === 'stable' || value === 'preview';
  },
} as const;
