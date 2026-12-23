import { useMemo, useState } from 'react'
import { ENTRY_META } from '../data/meta'
import { useLocale, useT } from '../i18n'
import { resolveMeta } from '../lib/localize'
import { reverseLookup, type ReverseReason, type ReverseResult } from '../lib/reverseLookup'
import { Link } from '../lib/router'
import { entryPath } from '../lib/routes'
import { buttonClass } from '../components/Button'
import { EmptyState } from '../components/EmptyState'
import { Tag } from '../components/Meta'
import { PageHeader } from '../components/PageHeader'

/** 把占位文案拆成两条可命中的示例：第一行是 CSS，第二行去掉口语连接词 */
function exampleFromPlaceholder(placeholder: string): { css: string; text: string } {
  const [first = '', second = ''] = placeholder.split('\n')
  return {
    css: first.trim(),
    text: second.replace(/^[^：:]{1,12}[：:]\s*/, '').trim(),
  }
}

const REASON_KEY = {
  css: 'reverse.whyCss',
  keyword: 'reverse.whyKeyword',
  text: 'reverse.whyText',
} as const

function ReasonList({ reasons }: { reasons: ReverseReason[] }) {
  const t = useT()
  return (
    <ul className="flex flex-wrap gap-1.5">
      {reasons.map((reason) => (
        <li key={`${reason.kind}:${reason.value}`}>
          <Tag code={reason.kind === 'css'}>{t(REASON_KEY[reason.kind], { x: reason.value })}</Tag>
        </li>
      ))}
    </ul>
  )
}

export function ReversePage() {
  const t = useT()
  const locale = useLocale()
  const [input, setInput] = useState('')
  const [submitted, setSubmitted] = useState('')
  const result: ReverseResult | null = useMemo(
    () => (submitted ? reverseLookup(ENTRY_META, submitted) : null),
    [submitted],
  )

  const example = exampleFromPlaceholder(t('reverse.placeholder'))

  function run(raw: string) {
    setInput(raw)
    setSubmitted(raw.trim())
  }

  function clear() {
    setInput('')
    setSubmitted('')
  }

  return (
    <div className="page pb-20">
      <PageHeader title={t('titles.reverse')} lede={t('reverse.lede')} />

      <div className="grid items-start gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
        {/* 输入舱：左边贴代码或口语描述，右边立刻给排名 */}
        <section className="flex flex-col gap-3 lg:sticky lg:top-20">
          <label htmlFor="reverse-input" className="label-mono">
            {t('reverse.inputLabel')}
          </label>
          <textarea
            id="reverse-input"
            value={input}
            rows={6}
            placeholder={t('reverse.placeholder')}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
                event.preventDefault()
                run(input)
              }
            }}
            className="scroll-thin min-h-[13rem] max-h-[24rem] w-full rounded-[var(--radius-control)] border-2 border-ink bg-raised p-4 font-mono text-caption text-ink outline-none transition-shadow placeholder:text-muted focus:shadow-[0_0_0_4px_var(--accent-soft)]"
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => run(example.css)}
              className={buttonClass({ variant: 'secondary', size: 'sm' })}
            >
              {t('reverse.exampleCss')}
            </button>
            <button
              type="button"
              onClick={() => run(example.text)}
              className={buttonClass({ variant: 'secondary', size: 'sm' })}
            >
              {t('reverse.exampleText')}
            </button>
            <button
              type="button"
              onClick={() => run(input)}
              className={buttonClass({ variant: 'primary', size: 'sm' })}
            >
              {t('reverse.submit')}
            </button>
            <button
              type="button"
              onClick={clear}
              className={buttonClass({ variant: 'ghost', size: 'sm' })}
            >
              {t('reverse.clear')}
            </button>
          </div>
          <p className="text-micro text-muted">{t('reverse.hint')}</p>
        </section>

        <section className="flex min-w-0 flex-col gap-6">
          {result === null ? (
            <EmptyState
              title={t('reverse.empty')}
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <Link to="/browse" className={buttonClass({ variant: 'secondary', size: 'sm' })}>
                    {t('reverse.tryBrowse')}
                  </Link>
                  <Link to="/feel" className={buttonClass({ variant: 'secondary', size: 'sm' })}>
                    {t('reverse.tryFeel')}
                  </Link>
                </div>
              }
            />
          ) : (
            <>
              {result.properties.length > 0 ? (
                <div className="flex flex-col gap-2">
                  <p className="text-caption text-muted">{t('reverse.detected', { n: result.properties.length })}</p>
                  <ul className="flex flex-wrap gap-1.5">
                    {result.properties.map((property) => (
                      <li key={property}>
                        <Tag code>{property}</Tag>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {result.hits.length > 0 ? (
                <>
                  <h2 className="text-h2">{t('reverse.results', { n: result.hits.length })}</h2>
                  <ol className="flex flex-col gap-2">
                    {result.hits.map((hit) => {
                      const meta = resolveMeta(hit.entry, locale)
                      return (
                        <li
                          key={hit.entry.slug}
                          data-hall={hit.entry.category}
                          className="plate relative grid sm:grid-cols-[7rem_minmax(0,1fr)]"
                        >
                          <div className="wall relative flex items-end p-3 sm:min-h-32">
                            <p className="text-caption font-semibold tabular-nums">
                              {t('reverse.score', { n: hit.score })}
                            </p>
                          </div>
                          <div className="flex flex-col gap-2 p-5">
                            <h3 className="flex flex-wrap items-baseline gap-x-3">
                              <Link
                                to={entryPath(hit.entry.slug)}
                                className="text-h2 no-underline after:absolute after:inset-0"
                              >
                                {locale === 'en' ? meta.nameEn : meta.nameZh}
                              </Link>
                              <span className="font-sans text-body font-medium text-muted">
                                {locale === 'en' ? meta.nameZh : meta.nameEn}
                              </span>
                            </h3>
                            <p className="text-caption text-ink-2">{meta.oneLiner}</p>
                            <ReasonList reasons={hit.reasons} />
                          </div>
                        </li>
                      )
                    })}
                  </ol>
                </>
              ) : (
                <EmptyState
                  title={t('reverse.noMatch')}
                  action={
                    <Link to="/aliases" className={buttonClass({ variant: 'secondary', size: 'sm' })}>
                      {t('reverse.aliasLink')}
                    </Link>
                  }
                />
              )}
            </>
          )}
        </section>
      </div>
    </div>
  )
}
