export const step018 = {
  version: "2.8.9",
  area: "隐私",
  title: "识别可删除数据范围",
  validate(value: unknown): boolean {
    return Array.isArray(value) && value.every((v) => typeof v === 'string');
  },
} as const;
