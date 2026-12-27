export function validUsername(value:unknown){return typeof value==='string'&&value.trim().length>=2&&value.trim().length<=20}
export function validEmail(value:unknown){return typeof value==='string'&&value.includes('@')&&value.includes('.')&&value.length<=160}
export function validPassword(value:unknown){return typeof value==='string'&&value.length>=6&&value.length<=72}
