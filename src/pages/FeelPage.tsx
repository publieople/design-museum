import { useMemo, useState } from 'react'
import { ENTRY_META } from '../data/meta'
import { FEELS, INTENTS, SCENES } from '../data/taxonomy'
import { useLocale, useT } from '../i18n'
import { pick } from '../i18n/pick'
import { buttonClass } from '../components/Button'
import { EmptyState } from '../components/EmptyState'
import { FilterRow } from '../components/FilterRow'
import { PageHeader } from '../components/PageHeader'
import { SpecimenPlate } from '../components/SpecimenPlate'

function toggle(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
}

export function FeelPage() {
  const t = useT()
  const locale = useLocale()
  const [scenes, setScenes] = useState<string[]>([])
  const [feels, setFeels] = useState<string[]>([])
  const [intents, setIntents] = useState<string[]>([])

  const results = useMemo(
    () =>
      ENTRY_META.filter((entry) => {
        if (scenes.length > 0 && !entry.scenes.some((scene) => scenes.includes(scene))) return false
        if (feels.length > 0 && !entry.feel.some((item) => feels.includes(item))) return false
        if (intents.length > 0 && !entry.intent.some((item) => intents.includes(item))) return false
        return true
      }),
    [scenes, feels, intents],
  )

  const answered = scenes.length + feels.length + intents.length > 0

  const reset = () => {
    setScenes([])
    setFeels([])
    setIntents([])
  }

  return (
    <div className="page pb-20">
      <PageHeader title={t('titles.feel')} lede={t('feel.lede')} />

      <div className="grid gap-x-12 gap-y-10 pb-16 lg:grid-cols-3">
        <FilterRow
          size="lg"
          legend={t('feel.q2')}
          options={FEELS.map((item) => ({
            value: item.id,
            label: pick(item.label, locale),
            hint: pick(item.hint, locale),
          }))}
          selected={feels}
          onToggle={(value) => setFeels((current) => toggle(current, value))}
        />
        <FilterRow
          size="lg"
          legend={t('feel.q1')}
          options={SCENES.map((item) => ({ value: item.id, label: pick(item.label, locale) }))}
          selected={scenes}
          onToggle={(value) => setScenes((current) => toggle(current, value))}
        />
        <FilterRow
          size="lg"
          legend={t('feel.q3')}
          options={INTENTS.map((item) => ({
            value: item.id,
            label: pick(item.label, locale),
            hint: pick(item.hint, locale),
          }))}
          selected={intents}
          onToggle={(value) => setIntents((current) => toggle(current, value))}
        />
      </div>

      <section className="flex flex-col gap-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="text-h2">{answered ? t('feel.candidates') : t('feel.all')}</h2>
          <div className="flex items-baseline gap-4 text-caption">
            <span aria-live="polite">{t('home.unit', { n: results.length })}</span>
            {answered ? (
              <button type="button" onClick={reset} className="text-link cursor-pointer">
                {t('feel.reset')}
              </button>
            ) : null}
          </div>
        </div>

        {results.length === 0 ? (
          <EmptyState
            title={t('feel.empty')}
            action={
              <button type="button" onClick={reset} className={buttonClass({ size: 'sm' })}>
                {t('feel.reset')}
              </button>
            }
          />
        ) : (
          <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((entry) => (
              <SpecimenPlate key={entry.slug} entry={entry} />
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
