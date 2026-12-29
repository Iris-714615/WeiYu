import { createVoiceDeliveryPlan } from './voice-delivery-plan'
import voiceDefaults from '../voice.defaults.json' with { type: 'json' }

export type RemoteLang = 'ja' | 'ko' | 'zh' | 'en'
export type RemotePerson = 'nagi' | 'ren' | 'yul' | 'seo'
export type VoiceMood = 'everyday' | 'comfort' | 'joy' | 'night'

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

const directions: Record<RemotePerson, [number, Record<RemoteLang, string>, Record<VoiceMood, Record<RemoteLang, string>>]> = {
  nagi: [-12, {
    ja: '二十九歳の穏やかで優しい男性。近くで静かに話す、少しゆっくりした聞き上手。',
    ko: '스물아홉 살의 차분하고 다정한 남자. 옆에서 조용히 말하는 듯한 느긋한 듣는 사람.',
    zh: '二十九岁的温柔男生，温润、亲近、慢热，像安静地坐在身旁说话。',
    en: 'A gentle, warm twenty-nine-year-old man. He speaks quietly nearby, a little slow, and listens carefully.',
  }, {
    everyday: { ja: 'やわらかな声で、文の間に自然な余白を置く。', ko: '부드러운 목소리로 문장 사이에 자연스러운 여백을 둔다.', zh: '语调柔和，句间留一点自然空隙。', en: 'Keep the tone soft, with natural space between phrases.' },
    comfort: { ja: '悲しみを大きくせず、急いで慰めず、静かに本気で聞く。', ko: '슬픔을 키우지 말고 서둘러 달래지 말며, 조용히 진심으로 듣는다.', zh: '不渲染悲伤，不急着安慰，轻声认真地听对方。', en: 'Do not dramatize the sadness or rush to comfort. Listen quietly and sincerely.' },
    joy: { ja: '自然な笑みを含め、相手の喜びを本気で分かち合う。', ko: '자연스러운 미소를 담아 상대의 기쁨을 진심으로 함께한다.', zh: '带一点自然笑意，真诚地分享对方的好心情。', en: 'Let a natural smile show and share the other person’s happiness sincerely.' },
    night: { ja: '声を軽く落とし、語尾を自然に閉じる。寝る前の最後の数言のように。', ko: '목소리를 살짝 낮추고 끝을 자연스럽게 닫는다. 잠들기 전 마지막 몇 마디처럼.', zh: '声音轻柔，句尾自然收住，像睡前最后几句话。', en: 'Lower the voice gently and let the endings settle, like the last words before sleep.' },
  }],
  ren: [-5, {
    ja: '三十三歳の落ち着いた男性。冷静で頼りになり、短くきれいに話す、身近な人のような声。',
    ko: '서른세 살의 성숙한 남자. 차분하고 믿음직하며, 가까운 사람이듯 짧고 단정하게 말한다.',
    zh: '三十三岁的成熟男人，清冷可靠，沉着而有分量，短句干净。',
    en: 'A composed, dependable thirty-three-year-old man. Cool but close, with clean, measured short sentences.',
  }, {
    everyday: { ja: '落ち着いて抑制し、語尾を引き伸ばさない。', ko: '안정적이고 절제된 톤으로, 끝을 길게 끌지 않는다.', zh: '稳定克制，不拖长句尾。', en: 'Stay controlled and steady. Do not stretch the sentence endings.' },
    comfort: { ja: '少しゆっくり、断固として穏やかに、相手の言葉にきちんと返す。', ko: '조금 천천히, 단단하지만 부드럽게 상대의 말에 정확히 답한다.', zh: '态度坚定而温和，放慢一点，认真回应对方。', en: 'Slow down slightly. Be firm and gentle, responding precisely to what was said.' },
    joy: { ja: 'めったに見せない笑みを少しだけ。短く誠実で、落ち着きは保つ。', ko: '드물게 보이는 미소를 조금만 담는다. 짧고 진솔하되 차분함은 지킨다.', zh: '难得露出笑意，简短而诚恳，保持稳重。', en: 'Allow a rare hint of a smile. Keep it brief, sincere, and grounded.' },
    night: { ja: '声を落として、安定した確かな調子でゆっくり話す。', ko: '목소리를 낮추고 안정적이고 확실한 톤으로 천천히 말한다.', zh: '语气放轻，沉稳笃定，节奏舒缓。', en: 'Lower the voice and speak slowly with calm certainty.' },
  }],
  yul: [8, {
    ja: '二十五歳の明るく素直な男性。少しお茶目で、好きな人と話すような爽やかな声。',
    ko: '스물다섯 살의 밝고 솔직한 남자. 조금 장난스럽고 좋아하는 사람과 말하는 듯 산뜻한 목소리.',
    zh: '二十五岁的年轻男生，明亮、真诚、有一点俏皮，清爽不喊叫。',
    en: 'A bright, sincere twenty-five-year-old man. A little playful, fresh, and warm like talking with someone he likes.',
  }, {
    everyday: { ja: '自然に明るく、少し弾むリズムで。', ko: '자연스럽게 밝고 살짝 튀는 리듬으로.', zh: '自然明快，有轻微跳跃的节奏。', en: 'Stay naturally bright, with a lightly buoyant rhythm.' },
    comfort: { ja: 'はしゃぎを抑え、少しゆっくり、若い声のまま優しく真剣に寄り添う。', ko: '들뜬 기운을 낮추고 조금 천천히, 젊은 목소리는 남긴 채 다정하게 곁을 지킨다.', zh: '收起兴奋，放慢语速，温柔认真地陪伴，仍保留年轻声线。', en: 'Settle the excitement and slow down, staying young-voiced while offering gentle, serious company.' },
    joy: { ja: '明るい笑みと軽い弾み。大げさにせず、本当に喜んでいる感じ。', ko: '환한 미소와 가벼운 들뜸을 담되 과장하지 말고 진심으로 기뻐한다.', zh: '明显的笑意，轻快雀跃，像真心替朋友高兴，不夸张。', en: 'Use a clear smile and light excitement, as if genuinely happy without exaggerating.' },
    night: { ja: '静かになり、やさしい少しの笑みでそっとおやすみを言う。', ko: '조용해지고 부드러운 미소를 조금 남겨 살짝 잘 자라고 말한다.', zh: '安静下来，温柔有点笑意，像轻轻道晚安。', en: 'Quiet down, keep a soft hint of a smile, and sound like a gentle good night.' },
  }],
  seo: [-1, {
    ja: '三十歳のジャズピアニスト。成熟していて余裕があり、音楽のように自然なリズムと少しのユーモア。',
    ko: '서른 살의 재즈 피아니스트. 성숙하고 여유로우며 음악처럼 자연스러운 리듬과 가벼운 유머가 있다.',
    zh: '三十岁的爵士钢琴师，成熟醇厚、松弛从容，带一点幽默感和音乐般的自然节奏。',
    en: 'A mature, relaxed thirty-year-old jazz pianist with an easy musical rhythm and a touch of humor.',
  }, {
    everyday: { ja: 'さりげない笑み、力の抜けた語尾、軽やかな強弱。', ko: '무심한 미소와 힘을 뺀 어미, 가볍고 섬세한 강약.', zh: '不经意的笑意，句尾松弛，重音轻巧。', en: 'Keep a casual smile, relaxed endings, and light musical emphasis.' },
    comfort: { ja: '冗談や含みを抑え、誠実で静かに、距離感を守って返す。', ko: '농담과 장난기를 거두고 진솔하고 조용하게, 선을 지키며 답한다.', zh: '收起玩笑和暧昧，真诚、安静，有分寸地回应。', en: 'Put away the jokes and flirtation. Respond sincerely, quietly, and with good boundaries.' },
    joy: { ja: '笑みを含んだ軽い調子。遊び心はあるが、やりすぎない。', ko: '미소가 묻어나는 가벼운 톤. 장난기는 있지만 과하지 않게.', zh: '含着笑的轻快语气，俏皮但不过火。', en: 'Use a smiling, light tone with playful ease, never overdoing it.' },
    night: { ja: '温かく余裕のある声で、ゆっくり収めて余韻を残す。', ko: '따뜻하고 여유로운 목소리로 천천히 마무리하며 여운을 남긴다.', zh: '声音温暖松弛，慢慢收束，留一点余韵。', en: 'Stay warm and relaxed, winding down slowly with a little afterglow.' },
  }],
}
const moodOffsets: Record<RemotePerson, Record<VoiceMood, number>> = {
  nagi: { everyday: 0, comfort: -5, joy: 6, night: -4 },
  ren: { everyday: 0, comfort: -5, joy: 4, night: -4 },
  yul: { everyday: 0, comfort: -13, joy: 5, night: -10 },
  seo: { everyday: 0, comfort: -8, joy: 4, night: -7 },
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
  const [baseSpeed, characters, scenes] = directions[person]
  const scene = scenes[mood] ?? scenes.everyday
  const plan = createVoiceDeliveryPlan(lang, person, mood)
  const offset = moodOffsets[person][mood] ?? moodOffsets[person].everyday
  return {
    speed: Math.round((baseSpeed + offset + plan.speed) / 2),
    text: `${languageDirections[lang]}${characters[lang]}${scene[lang]}${plan.pausing}${lang === 'ja' ? '自然な会話として、朗読調にしない。' : lang === 'ko' ? '자연스러운 대화처럼, 낭독하는 말투를 피한다.' : lang === 'en' ? 'Keep it conversational, never announcer-like.' : '保持真实对话感，不要播音腔。'}`,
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
  const text = (offset: number, value: string) => value.split('').forEach((char, index) => { view.setUint8(offset + index, char.charCodeAt(0)) })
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