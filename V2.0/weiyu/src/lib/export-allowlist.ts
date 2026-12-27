export function allowedExportKeys(keys:string[]){return keys.filter(k=>/^weiyu[-:][A-Za-z0-9_-]+$/.test(k)).slice(0,100)}
