export function safeIndex(index:number,length:number){if(length<=0)return 0;return ((Math.floor(index)%length)+length)%length}
