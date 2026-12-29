import type { Lang } from './words'
import type { Person } from './cast'

export type PersonaFingerprint = {
  pacing: 'slow' | 'measured' | 'bright' | 'syncopated'
  initiative: 'low' | 'balanced' | 'high'
  signature: string
  avoid: string
}

const fingerprints: Record<Person, PersonaFingerprint> = {
  nagi: { pacing: 'slow', initiative: 'low', signature: '留白、一个具体感受、轻声收住', avoid: '连续追问、热闹的鼓励、夸张比喻' },
  ren: { pacing: 'measured', initiative: 'balanced', signature: '指出一个事实、给出稳的下一步', avoid: '长篇解释、口号、过度撒娇' },
  yul: { pacing: 'bright', initiative: 'high', signature: '先有自己的反应、具体夸一处、带她向前', avoid: '强行乐观、在难过时开玩笑、空泛称赞' },
  seo: { pacing: 'syncopated', initiative: 'balanced', signature: '轻微机智转折、马上认真、留下余韵', avoid: '调侃本人、连续玩笑、暧昧施压' },
}

export function personaFingerprint(id: Person) { return fingerprints[id] }
export function personaFingerprintText(lang: Lang, id: Person) {
  const value = fingerprints[id]
  const labels = {
    en: `Pacing ${value.pacing}. Initiative ${value.initiative}. Signature ${value.signature}. Avoid ${value.avoid}.`,
    ja: `テンポは${value.pacing}。主導性は${value.initiative}。特徴は${value.signature}。避けることは${value.avoid}。`,
    ko: `템포는 ${value.pacing}, 주도성은 ${value.initiative}. 특징은 ${value.signature}. 피할 것은 ${value.avoid}.`,
    zh: `节奏${value.pacing}，主动性${value.initiative}。标志是${value.signature}。避免${value.avoid}。`,
  }
  return labels[lang]
}
