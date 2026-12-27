export function normalizeInput(value:string,max=500){
  return value.normalize('NFKC').replace(/[\x00-\x1F\x7F]/g,'').trim().slice(0,max);
}
export function remainingInput(value:string,max=500){return Math.max(0,max-normalizeInput(value,max).length)}
