export function cleanSentence(value:string){return value.replace(/[。]{2,}/g,'。').replace(/\\s{2,}/g,' ').trim()}
export function hasForbiddenClaim(value:string){return /已经替你联系|我是你的唯一|专业诊断/.test(value)}
