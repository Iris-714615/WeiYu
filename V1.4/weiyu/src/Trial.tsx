import { useState } from 'react'
import { copy, trial, trialKey, record, today } from './album'
import type { Lang } from './words'
import type { Person } from './cast'

export function Trial({ lang, id }: { lang: Lang; id: Person }) {
  const t = copy[lang]
  const [data, update] = useState(trial)
  function answer(group: string, value: number) {
    if (!data) return
    const latest = trial()
    if (!latest) return
    latest.events = latest.events.filter(
      (e) => !(e.id === id && e.lang === lang && e.date === today() && e.event.startsWith(group)),
    )
    localStorage.setItem(trialKey, JSON.stringify(latest))
    record(lang, id, group + value)
    update(trial())
  }
  function download() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(trial(), null, 2)], { type: 'application/json' }),
    )
    const a = document.createElement('a')
    a.href = url
    a.download = 'weiyu-' + today() + '.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return (
    <div className="survey">
      <p>{t.consented}</p>
      {!data ? (
        <button type="button"
          className="main"
          onClick={() => {
            localStorage.setItem(trialKey, JSON.stringify({ participant: crypto.randomUUID(), events: [] }))
            record(lang, id, 'optIn')
            update(trial())
          }}
        >
          {{ en: 'Agree and join', zh: '同意并参加', ko: '동의하고 참여하기', ja: '同意して参加' }[lang]}
        </button>
      ) : (
        <>
          {[
            [t.rate, t.options, 'feeling'],
            [t.offer, t.plans, 'plan'],
          ].map(([label, choices, group]) => (
            <fieldset key={String(group)}>
              <legend>{label}</legend>
              {(choices as string[]).map((choice, i) => (
                <button type="button"
                  key={choice}
                  aria-pressed={data.events.some(
                    (e) =>
                      e.id === id && e.lang === lang && e.date === today() && e.event === String(group) + i,
                  )}
                  onClick={() => answer(String(group), i)}
                >
                  {choice}
                </button>
              ))}
            </fieldset>
          ))}
          <button type="button" className="main" onClick={download}>
            {t.export}
          </button>
          <button type="button"
            onClick={() => {
              if (confirm(t.clear + '?')) {
                localStorage.removeItem(trialKey)
                update(null)
              }
            }}
          >
            {t.clear}
          </button>
        </>
      )}
    </div>
  )
}
