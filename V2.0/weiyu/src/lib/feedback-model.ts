export const feedbackOptions=['很有帮助','有点帮助','还需要调整'] as const;
export function feedbackLabel(value:string){return (feedbackOptions as readonly string[]).includes(value)?value:'未选择'}
