export const privacyVersion='v1';
export function consentRecord(at:string){return {version:privacyVersion,scope:'local-only',acceptedAt:at}}
export function isConsent(value:unknown){const v=value as any;return !!v&&v.version===privacyVersion&&v.scope==='local-only'&&typeof v.acceptedAt==='string'}
