export const steps=['让肩膀松下来，照自己的节奏呼吸。','想一件可以留给明天的事。','今天先到这里，放下屏幕。'];
export function stepAt(index:number){return steps[Math.min(steps.length-1,Math.max(0,index))]!}
