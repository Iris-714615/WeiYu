export function reportRows(value:unknown){return Array.isArray(value)?value.filter(x=>x&&typeof x.date==='string'):[]}
