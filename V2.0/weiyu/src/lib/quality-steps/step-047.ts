export const step047 = {
  version: "2.11.8",
  area: "内容",
  title: "确认文案审核状态",
  validate(value: unknown): boolean {
    return value === 'approved' || value === 'pending';
  },
} as const;
