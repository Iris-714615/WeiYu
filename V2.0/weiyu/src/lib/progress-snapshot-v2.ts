export function snapshot(entries:Array<{date:string;mode:string}>,asOf:string){
  const rows=entries.filter(e=>e.date<=asOf).slice(-30);
  return {asOf,total:rows.length,modes:Array.from(new Set(rows.map(e=>e.mode)))};
}
