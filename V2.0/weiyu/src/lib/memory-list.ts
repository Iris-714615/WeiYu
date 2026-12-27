export function uniqueMemories<T extends {id:string}>(items:T[],max=100){return items.filter((x,i,a)=>a.findIndex(y=>y.id===x.id)===i).slice(0,max)}
