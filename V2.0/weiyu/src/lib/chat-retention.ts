export function retain<T>(items:T[],max=200){return items.slice(Math.max(0,items.length-max))}
