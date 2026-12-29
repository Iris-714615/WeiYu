import { createVoiceDeliveryPlan } from './voice-delivery-plan'
import voiceDefaults from '../voice.defaults.json' with { type: 'json' }

export type RemoteLang = 'ja' | 'ko' | 'zh' | 'en'
export type RemotePerson = 'nagi' | 'ren' | 'yul' | 'seo'
export type VoiceMood = 'everyday' | 'comfort' | 'joy' | 'night'

type ChatMessage = { role: 'user' | 'assistant' | 'system'; content: string }
type VoiceEntry = { speaker: string; resource_id: string; disabled?: boolean }

type VoiceEnv = {
  QWEN_API_KEY?: string
  QWEN_BASE_URL?: string
  QWEN_MODEL?: string
  QWEN_ASR_URL?: string
  QWEN_ASR_MODEL?: string
  WEIYU_DOUBAO_API_KEY?: string
  DOUBAO_API_KEY?: string
}

const langs: RemoteLang[] = ['ja', 'ko', 'zh', 'en']
const people: RemotePerson[] = ['nagi', 'ren', 'yul', 'seo']
const ttsEndpoint = 'https://openspeech.bytedance.com/api/v3/tts/unidirectional'
const defaultQwenBaseUrl = 'https://dashscope.aliyuncs.com/compatible-mode/v1'
const maxAudioBytes = 24_000 * 2 * 180

const directions: Record<RemotePerson, [number, string, Record<VoiceMood, [number, string]>]> = {
  nagi: [-12, '二十九岁的温柔男生，温润、亲近、慢热，像安静地坐在身旁说话，气息自然。', {
    everyday: [0, '语调柔和，句间留一点自然空隙。'], comfort: [-5, '轻声认真地听对方，不渲染悲伤，不急着安慰。'], joy: [6, '带一点自然笑意，真诚地分享对方的好心情。'], night: [-4, '声音轻柔，句尾自然收住，像睡前最后几句话。'],
  }],
  ren: [-5, '三十三岁的成熟男人，清冷可靠，沉着而有分量，短句干净，像熟悉的人在身边。', {
    everyday: [0, '稳定克制，不拖长句尾。'], comfort: [-5, '态度坚定而温和，放慢一点，认真回应对方。'], joy: [4, '难得露出笑意，简短而诚恳，保持稳重。'], night: [-4, '语气放轻，沉稳笃定，节奏舒缓。'],
  }],
  yul: [8, '二十五岁的年轻男生，明亮、真诚、有一点俏皮，像正在和喜欢的人聊天，清爽不喊叫。', {
    everyday: [0, '自然明快，有轻微跳跃的节奏。'], comfort: [-13, '收起兴奋，放慢语速，温柔认真地陪伴，仍保留年轻声线。'], joy: [5, '明显的笑意，轻快雀跃，像真心替朋友高兴，不夸张。'], night: [-10, '安静下来，温柔有点笑意，像轻轻道晚安。'],
  }],
  seo: [-1, '三十岁的爵士钢琴师，成熟醇厚、松弛从容，带一点幽默感和音乐般的自然节奏。', {
    everyday: [0, '不经意的笑意，句尾松弛，重音轻巧。'], comfort: [-8, '收起玩笑和暧昧，真诚、安静，有分寸地回应。'], joy: [4, '含着笑的轻快语气，俏皮但不过火。'], night: [-7, '声音温暖松弛，慢慢收束，留一点余韵。'],
  }],
}
const languageDirections: Record<RemoteLang, string> = {
  en: '用自然流畅的会话英语，按英语母语习惯读音、停顿和重音。',
  ja: '用自然标准日语，按日语母语习惯断句、读音和重音。',
  ko: '用自然标准韩语，按韩国母语习惯读音、断句和语尾。',
  zh: '用自然普通话，按中文口语习惯停顿和重音。',
}

function nonEmpty(value: unknown) {
  return typeof value === 'string' && value.trim() ? value.trim() : ''
}
function qwenKey(env: VoiceEnv) { return nonEmpty(env.QWEN_API_KEY) }
function doubaoKey(env: VoiceEnv) { return nonEmpty(env.WEIYU_DOUBAO_API_KEY) || nonEmpty(env.DOUBAO_API_KEY) }
function qwenBaseUrl(env: VoiceEnv) {
  const raw = nonEmpty(env.QWEN_BASE_URL) || defaultQwenBaseUrl
  try {
    const url = new URL(raw)
    if (url.protocol !== 'https:') return defaultQwenBaseUrl
    return url.href.replace(/\/$/, '')
  } catch {
    return defaultQwenBaseUrl
  }
}
function voiceEntry(lang: RemoteLang, person: RemotePerson): VoiceEntry | null {
  const group = (voiceDefaults as Record<string, Record<string, VoiceEntry>>)[lang]
  const voice = group?.[person]
  return voice && !voice.disabled && nonEmpty(voice.speaker) && nonEmpty(voice.resource_id) ? voice : null
}
function voiceAvailability(env: VoiceEnv) {
  const enabled = Boolean(doubaoKey(env))
  return Object.fromEntries(langs.map(lang => [lang, people.filter(person => enabled && voiceEntry(lang, person))])) as Record<RemoteLang, RemotePerson[]>
}

export function remoteVoiceCapabilities(env: VoiceEnv) {
  const configured = Boolean(doubaoKey(env))
  const available = voiceAvailability(env)
  return {
    status: 'ok',
    online: configured,
    configured,
    state: configured ? 'ready' : 'unconfigured',
    voices: available,
  }
}

export async function qwenChat(request: Request, env: VoiceEnv) {
  const key = qwenKey(env)
  if (!key) return new Response(JSON.stringify({ error: 'qwen_not_configured' }), { status: 503, headers: { 'Content-Type': 'application/json' } })
  const raw = await request.text()
  if (!raw || raw.length > 120_000) return new Response(JSON.stringify({ error: 'invalid_request' }), { status: 400, headers: { 'Content-Type': 'application/json' } })
  let payload: Record<string, unknown>
  try { payload = JSON.parse(raw) as Record<string, unknown> } catch {
    return new Response(JSON.stringify({ error: 'invalid_request' }), { status: 400, headers: { 'Content-Type': 'application/json' } })
  }
  if (!Array.isArray(payload.messages) || !payload.messages.length) {
    return new Response(JSON.stringify({ error: 'invalid_request' }), { status: 400, headers: { 'Content-Type': 'application/json' } })
  }
  payload.model = nonEmpty(env.QWEN_MODEL) || 'qwen4-35b-a3b'
  payload.chat_template_kwargs = { enable_thinking: false }
  let upstream: Response
  try {
    upstream = await fetch(`${qwenBaseUrl(env)}/chat/completions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(45_000),
    })
  } catch {
    return new Response(JSON.stringify({ error: 'qwen_unreachable' }), { status: 502, headers: { 'Content-Type': 'application/json' } })
  }
  if (!upstream.ok) {
    const detail = await upstream.json().catch(() => null) as { error?: { code?: unknown; type?: unknown } } | null
    const code = nonEmpty(detail?.error?.code) || nonEmpty(detail?.error?.type)
    const error = code === 'insufficient_quota'
      ? 'qwen_quota_exhausted'
      : code === 'access_denied'
        ? 'qwen_access_denied'
        : code === 'model_not_found'
          ? 'qwen_model_not_found'
          : 'qwen_upstream_failed'
    const status = code === 'insufficient_quota' || code === 'access_denied' ? 503 : 502
    return new Response(JSON.stringify({ error }), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } })
  }
  const headers = new Headers(upstream.headers)
  headers.set('Cache-Control', 'no-store')
  headers.set('Content-Type', 'application/json; charset=utf-8')
  return new Response(upstream.body, { status: upstream.status, headers })
}

function direction(lang: RemoteLang, person: RemotePerson, mood: VoiceMood) {
  const [baseSpeed, character, scenes] = directions[person]
  const [offset, scene] = scenes[mood] ?? scenes.everyday
  const plan = createVoiceDeliveryPlan(lang, person, mood)
  return {
    speed: Math.round((baseSpeed + offset + plan.speed) / 2),
    text: `${languageDirections[lang]}${character}${scene}${plan.pausing}保持真实对话感，不要播音腔。`,
  }
}
function base64Bytes(value: string) {
  const binary = atob(value)
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index)
  return bytes
}
function wav(pcm: Uint8Array) {
  const output = new Uint8Array(44 + pcm.length)
  const view = new DataView(output.buffer)
  const text = (offset: number, value: string) => value.split('').forEach((char, index) => view.setUint8(offset + index, char.charCodeAt(0)))
  text(0, 'RIFF'); view.setUint32(4, 36 + pcm.length, true); text(8, 'WAVE'); text(12, 'fmt ')
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true); view.setUint32(24, 24_000, true)
  view.setUint32(28, 48_000, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true); text(36, 'data'); view.setUint32(40, pcm.length, true)
  output.set(pcm, 44)
  return output
}

export async function doubaoVoice(request: Request, env: VoiceEnv) {
  const key = doubaoKey(env)
  if (!key) return new Response(JSON.stringify({ error: 'voice_not_configured' }), { status: 503, headers: { 'Content-Type': 'application/json' } })
  const body = await request.json().catch(() => null) as { id?: string; lang?: string; text?: string; mood?: string } | null
  const person = body?.id as RemotePerson
  const lang = body?.lang as RemoteLang
  const mood = (body?.mood || 'everyday') as VoiceMood
  const text = nonEmpty(body?.text)
  if (!people.includes(person) || !langs.includes(lang) || !['everyday', 'comfort', 'joy', 'night'].includes(mood) || !text || text.length > 800) {
    return new Response(JSON.stringify({ error: 'invalid_request' }), { status: 400, headers: { 'Content-Type': 'application/json' } })
  }
  const voice = voiceEntry(lang, person)
  if (!voice) return new Response(JSON.stringify({ error: 'voice_unavailable' }), { status: 503, headers: { 'Content-Type': 'application/json' } })
  const tuned = direction(lang, person, mood)
  let upstream: Response
  try {
    upstream = await fetch(ttsEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': key,
        'X-Api-Resource-Id': voice.resource_id,
        'X-Api-Request-Id': crypto.randomUUID(),
      },
      body: JSON.stringify({
        user: { uid: 'weiyu-product' },
        req_params: {
          text,
          speaker: voice.speaker,
          audio_params: { format: 'pcm', sample_rate: 24_000, speech_rate: tuned.speed },
          additions: JSON.stringify({ explicit_language: lang === 'zh' ? 'zh-cn' : lang, context_texts: [tuned.text] }),
        },
      }),
      signal: AbortSignal.timeout(45_000),
    })
  } catch {
    return new Response(JSON.stringify({ error: 'voice_unreachable' }), { status: 502, headers: { 'Content-Type': 'application/json' } })
  }
  if (!upstream.ok) return new Response(JSON.stringify({ error: 'voice_upstream_failed' }), { status: 502, headers: { 'Content-Type': 'application/json' } })
  const lines = (await upstream.text()).split(/\r?\n/)
  const chunks: Uint8Array[] = []
  let total = 0
  let finished = false
  for (const line of lines) {
    if (!line.trim()) continue
    let packet: { code?: number; data?: string }
    try { packet = JSON.parse(line) as { code?: number; data?: string } } catch { continue }
    if (packet.code === 20000000) { finished = true; break }
    if (packet.code !== undefined && packet.code !== 0) return new Response(JSON.stringify({ error: 'voice_upstream_rejected' }), { status: 502, headers: { 'Content-Type': 'application/json' } })
    if (packet.data) {
      const chunk = base64Bytes(packet.data)
      total += chunk.length
      if (total > maxAudioBytes) return new Response(JSON.stringify({ error: 'voice_too_long' }), { status: 413, headers: { 'Content-Type': 'application/json' } })
      chunks.push(chunk)
    }
  }
  if (!finished || !total) return new Response(JSON.stringify({ error: 'voice_empty' }), { status: 502, headers: { 'Content-Type': 'application/json' } })
  const pcm = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) { pcm.set(chunk, offset); offset += chunk.length }
  return new Response(wav(pcm), { headers: { 'Content-Type': 'audio/wav', 'Cache-Control': 'no-store' } })
}
export async function transcribeAudio(request: Request, env: VoiceEnv, lang: RemoteLang) {
  const key = qwenKey(env)
  if (!key) return new Response(JSON.stringify({ error: 'transcription_not_configured' }), { status: 503, headers: { 'Content-Type': 'application/json' } })
  if (!langs.includes(lang)) return new Response(JSON.stringify({ error: 'invalid_language' }), { status: 400, headers: { 'Content-Type': 'application/json' } })
  const contentType = request.headers.get('content-type')?.split(';', 1)[0] || 'audio/webm'
  if (!contentType.startsWith('audio/')) return new Response(JSON.stringify({ error: 'invalid_audio' }), { status: 400, headers: { 'Content-Type': 'application/json' } })
  const bytes = await request.arrayBuffer()
  if (!bytes.byteLength || bytes.byteLength > 8_000_000) return new Response(JSON.stringify({ error: 'audio_too_large' }), { status: 413, headers: { 'Content-Type': 'application/json' } })
  const form = new FormData()
  form.append('file', new File([bytes], `recording.${contentType.split('/')[1] || 'webm'}`, { type: contentType }))
  form.append('model', nonEmpty(env.QWEN_ASR_MODEL) || 'qwen3-asr-flash')
  form.append('language', lang)
  try {
    const upstream = await fetch(`${nonEmpty(env.QWEN_ASR_URL) || `${qwenBaseUrl(env)}/audio/transcriptions`}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}` },
      body: form,
      signal: AbortSignal.timeout(45_000),
    })
    if (!upstream.ok) return new Response(JSON.stringify({ error: 'transcription_upstream_failed' }), { status: 502, headers: { 'Content-Type': 'application/json' } })
    const payload = await upstream.json().catch(() => null) as { text?: unknown } | null
    const text = nonEmpty(payload?.text)
    if (!text) return new Response(JSON.stringify({ error: 'transcription_empty' }), { status: 502, headers: { 'Content-Type': 'application/json' } })
    return new Response(JSON.stringify({ text }), { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } })
  } catch {
    return new Response(JSON.stringify({ error: 'transcription_unreachable' }), { status: 502, headers: { 'Content-Type': 'application/json' } })
  }
}