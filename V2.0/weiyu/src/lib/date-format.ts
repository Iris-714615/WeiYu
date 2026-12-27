export function formatChineseDate(value:string){const d=new Date(value);return Number.isNaN(d.getTime())?'日期未知':d.toLocaleDateString('zh-CN',{year:'numeric',month:'short',day:'numeric'})}
