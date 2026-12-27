export function validUsername(value:unknown){return typeof value==='string'&&/^[\\w\\u4e00-\\u9fa5-]{2,20}$/.test(value.trim())}
export function validEmail(value:unknown){return typeof value==='string'&&/^\\S+@\\S+\\.\\S+$/.test(value)&&value.length<=160}
export function validPassword(value:unknown){return typeof value==='string'&&value.length>=6&&value.length<=72}
