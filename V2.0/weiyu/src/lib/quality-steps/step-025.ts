export const step025 = {
  version: "2.9.6",
  area: "安全",
  title: "识别需要人工支持",
  validate(value: unknown): boolean {
    return value === true;
  },
} as const;
