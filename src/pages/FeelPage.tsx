import { useRef } from 'react'
import { flushSync } from 'react-dom'
import { useQueryUpdater, useRoute } from '../lib/router'
import { animateResultUpdate } from '../lib/listMotion'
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
  const route = useRoute()
  const update = useQueryUpdater()
  const resultRef = useRef<HTMLElement>(null)
  const choices = (key: string, options: readonly {id:string}[]) => [...new Set((route.query.get(key)??'').split(','))].filter(id=>options.some(option=>option.id===id))
  const scenes = choices('scene',SCENES)
  const feels = choices('feel',FEELS)
  const intents = choices('intent',INTENTS)
  const apply = (patch:Record<string,string|null>) => animateResultUpdate(resultRef.current,()=>flushSync(()=>update(patch)))


  const results = ENTRY_META.filter((entry) => {
    if (scenes.length > 0 && !entry.scenes.some((scene) => scenes.includes(scene))) return false
    if (feels.length > 0 && !entry.feel.some((item) => feels.includes(item))) return false
    if (intents.length > 0 && !entry.intent.some((item) => intents.includes(item))) return false
    return true
  })

  const answered = scenes.length + feels.length + intents.length > 0

  const reset = () => {
    apply({scene:null,feel:null,intent:null})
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
          onToggle={(value) => apply({feel:toggle(feels,value).join(',')})}
        />
        <FilterRow
          size="lg"
          legend={t('feel.q1')}
          options={SCENES.map((item) => ({ value: item.id, label: pick(item.label, locale) }))}
          selected={scenes}
          onToggle={(value) => apply({scene:toggle(scenes,value).join(',')})}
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
          onToggle={(value) => apply({intent:toggle(intents,value).join(',')})}
        />
      </div>

      <section ref={resultRef} className="flex flex-col gap-8">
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
            {results.map((entry,index) => (
              <SpecimenPlate key={entry.slug} entry={entry} eager={index<3} />
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
