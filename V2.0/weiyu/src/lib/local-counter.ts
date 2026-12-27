export type Counter=Record<string,number>;
export function increment(counter:Counter,name:string){return {...counter,[name]:(counter[name]||0)+1}}
export function total(counter:Counter){return Object.values(counter).reduce((a,b)=>a+b,0)}
