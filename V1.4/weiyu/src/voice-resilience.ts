const cooldown = 60_000
const failures = new Map<string, { count: number; at: number }>()

export function canTryVoice(key: string, now = Date.now()) {
  const last = failures.get(key)
  return !last || last.count < 3 || now - last.at >= cooldown
}

export function recordVoiceFailure(key: string, now = Date.now()) {
  const last = failures.get(key)
  if (!canTryVoice(key, now)) return
  const count = last && now - last.at < cooldown ? last.count + 1 : 1
  failures.set(key, { count, at: now })
}

export function recordVoiceSuccess(key: string) {
  failures.delete(key)
}

function backoff(signal?: AbortSignal | null) {
  signal?.throwIfAborted()
  return new Promise<void>((resolve, reject) => {
    const cancel = () => {
      clearTimeout(timer)
      reject(signal?.reason)
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', cancel)
      resolve()
    }, 450)
    signal?.addEventListener('abort', cancel, { once: true })
  })
}

export async function fetchVoiceWithRetry(input: RequestInfo | URL, init: RequestInit) {
  for (let attempt = 0; ; attempt++) {
    init.signal?.throwIfAborted()
    try {
      const response = await fetch(input, init)
      if (response.ok || attempt || ![408, 500, 502, 503, 504].includes(response.status)) return response
      await response.body?.cancel()
    } catch (error) {
      if (attempt || init.signal?.aborted || !(error instanceof TypeError)) throw error
    }
    await backoff(init.signal)
  }
}
