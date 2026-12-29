import type { Lang } from './words'
import type { Person } from './cast'
import type { VoiceMood } from './voice-delivery'

export type VoiceLetterRecord = { id: string; person: Person; lang: Lang; text: string; mood: VoiceMood; createdAt: string; status: 'ready' | 'deleted' }
const key = 'weiyu.voice-letters.v1'
export function readVoiceLetters(): VoiceLetterRecord[] { if (typeof window === 'undefined') return []; try { const value = JSON.parse(localStorage.getItem(key) ?? '[]'); return Array.isArray(value) ? value.filter((item) => item && typeof item.text === 'string' && item.status !== 'deleted') : [] } catch { return [] } }
export function saveVoiceLetter(record: Omit<VoiceLetterRecord, 'createdAt' | 'status'>) { const next = [{ ...record, createdAt: new Date().toISOString(), status: 'ready' as const }, ...readVoiceLetters().filter((item) => item.id !== record.id)].slice(0, 50); localStorage.setItem(key, JSON.stringify(next)); return next }
export function deleteVoiceLetter(id: string) { const next = readVoiceLetters().map((item) => item.id === id ? { ...item, status: 'deleted' as const } : item); localStorage.setItem(key, JSON.stringify(next)) }
