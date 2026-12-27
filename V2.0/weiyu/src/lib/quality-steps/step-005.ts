export const step005 = {
  version: "2.7.6",
  area: "安全",
  title: "识别 HTTPS 地址",
  validate(value: unknown): boolean {
    return typeof value === 'string' && value.startsWith('https://');
  },
} as const;
