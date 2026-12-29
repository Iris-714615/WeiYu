import type { Line } from './words'

function normalize(value: string) { return value.toLowerCase().replace(/[^\p{L}\p{N}\u4e00-\u9fff]+/gu, '').slice(0, 160) }
function overlap(a: string, b: string) {
  const left = normalize(a)
  const right = normalize(b)
  if (!left || !right) return 0
  if (left === right) return 1
  const window = Math.min(18, left.length, right.length)
  let best = 0
  for (let size = window; size >= 5; size -= 1) {
    for (let index = 0; index <= left.length - size; index += 1) if (right.includes(left.slice(index, index + size))) best = Math.max(best, size / Math.max(left.length, right.length))
  }
  return best
}

export function repetitionScore(lines: Line[], candidate: string) {
  return Math.max(0, ...lines.filter((line) => line.role === 'assistant').slice(-4).map((line) => overlap(line.content, candidate)))
}

export function isRepetitive(lines: Line[], candidate: string) { return repetitionScore(lines, candidate) >= 0.72 }

export function diversityHint(lang: 'ja' | 'ko' | 'zh' | 'en') {
  return { en: 'Change the opening and sentence shape. Do not reuse the previous response.', ja: '前の返事と出だしと文型を変える。言い換えだけにしない。', ko: '앞선 답장과 시작과 문장 구조를 바꿔요. 단순히 바꿔 말하지 않아요.', zh: '改变开头和句式，不要只做同义改写。' }[lang]
}
