import { useEffect, useMemo, useState } from 'react'
import { ENTRIES } from '../data'
import { hasLiveDemo } from '../data/live'
import { CATEGORIES } from '../data/taxonomy'
import { useT, useLocale } from '../i18n'
import { defaultValues } from '../lib/controls'
import { clearTunedValues, readTunedValues, valuesForSheet } from '../lib/entryState'
import { resolveEntry } from '../lib/localize'
import type { Locale } from '../lib/prefs'
import { buildCheatSheet } from '../lib/prompt'
import { copyText } from '../lib/copy'
import { Button } from '../components/Button'
import { Checkbox } from '../components/Checkbox'
import { Clamp } from '../components/Clamp'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { useToast } from '../components/Toast'
import { IconCopy } from '../components/icons'

export function CheatSheetPage() {
  const t = useT()
  const locale = useLocale()
  const { notify } = useToast()
  const [selected, setSelected] = useState<string[]>([])
  const [useTuned, setUseTuned] = useState(false)
  const [hasTuned, setHasTuned] = useState(false)
  // 导出语言默认跟随界面语言；用户点过语言切换后以自己的选择为准
  const [lang, setLang] = useState<Locale | null>(null)

  // 本地存储只在挂载后读：预渲染没有 localStorage，首屏先按默认参数直出。
  // 这是同步浏览器存储这一外部系统，不是从 props 派生 state，故显式豁免该规则。
  useEffect(() => {
    const anyTuned = ENTRIES.some((entry) => readTunedValues(entry.slug))
    // oxlint-disable-next-line react/set-state-in-effect
    setHasTuned(anyTuned)
    // oxlint-disable-next-line react/set-state-in-effect
    setUseTuned(anyTuned)
  }, [])

  const exportLocale = lang ?? locale

  const items = useMemo(
    () =>
      ENTRIES.filter((entry) => selected.includes(entry.slug)).map((entry) => ({
        entry: resolveEntry(entry, exportLocale),
        // 带上是用户在词条页调过的值——不然调了半天等于白调
        values: useTuned ? valuesForSheet(entry) : defaultValues(entry),
      })),
    [selected, exportLocale, useTuned],
  )

  const sheet = useMemo(() => buildCheatSheet(items, exportLocale), [items, exportLocale])

  const toggle = (slug: string) => {
    setSelected((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]))
  }

  async function copySheet() {
    if (!sheet) return
    const ok = await copyText(sheet)
    notify(ok ? t('sheet.toast') : t('copy.manual'), ok ? 'ok' : 'error')
  }

  return (
    <div className="page pb-20">
      <PageHeader
        title={t('titles.cheatsheet')}
        lede={t('sheet.lede')}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setSelected(ENTRIES.map((entry) => entry.slug))}
            >
              {t('sheet.selectAll')}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setSelected([])}>
              {t('sheet.clear')}
            </Button>
          </div>
        }
      />

      <div className="grid gap-8 items-start gap-x-14 lg:grid-cols-[minmax(0,1fr)_28rem]">
        <div className="flex min-w-0 flex-col gap-10">
          {hasTuned ? (
            <div className="well flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
              <span className="text-caption">
                {useTuned ? t('sheet.tuned') : t('sheet.defaults')}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (useTuned) {
                    clearTunedValues()
                    setUseTuned(false)
                  } else {
                    setUseTuned(true)
                  }
                }}
                className="text-link cursor-pointer text-caption"
              >
                {useTuned ? t('sheet.resetTuned') : t('sheet.tuned')}
              </button>
            </div>
          ) : null}

          {CATEGORIES.map((category) => {
            const group = ENTRIES.filter((entry) => entry.category === category.id)
            if (group.length === 0) return null
            return (
              <fieldset key={category.id} data-hall={category.id} className="min-w-0">
                <legend className="wall mb-2 w-full px-3 py-2 font-display text-h3 font-extrabold">
                  {locale === 'en' ? category.nameEn : category.nameZh}
                </legend>
                <ul className="grid gap-x-6 sm:grid-cols-2">
                  {group.map((entry) => {
                    const checked = selected.includes(entry.slug)
                    return (
                      <li key={entry.slug}>
                        <label className="row-link flex min-h-11 cursor-pointer items-center gap-3 px-3 py-1.5">
                          <Checkbox checked={checked} onChange={() => toggle(entry.slug)} />
                          <span className="shrink-0 font-medium">
                            {locale === 'en' ? entry.nameEn : entry.nameZh}
                          </span>
                          <Clamp className="min-w-0 text-caption text-muted">
                            {locale === 'en' ? entry.nameZh : entry.nameEn}
                          </Clamp>
                          {hasLiveDemo(entry.slug) ? (
                            <span className="ml-auto shrink-0 text-micro font-semibold text-accent">
                              {t('sheet.liveBadge')}
                            </span>
                          ) : null}
                        </label>
                      </li>
                    )
                  })}
                </ul>
              </fieldset>
            )
          })}
        </div>

        <div className="flex min-w-0 flex-col gap-3 lg:sticky lg:top-20 lg:self-start">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-h3" aria-live="polite">
              {t('sheet.selected', { a: selected.length, b: ENTRIES.length })}
            </h2>
            <div className="flex items-center gap-1">
              {(['zh', 'en'] as Locale[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  aria-pressed={exportLocale === code}
                  onClick={() => setLang(code)}
                  className={`cursor-pointer rounded-[var(--radius-control)] px-2.5 py-1 text-caption transition-colors ${
                    exportLocale === code
                      ? 'bg-ink text-canvas'
                      : 'hover:bg-current/10'
                  }`}
                >
                  {code === 'zh' ? t('sheet.langZh') : t('sheet.langEn')}
                </button>
              ))}
            </div>
          </div>

          {selected.some((slug) => hasLiveDemo(slug)) ? (
            <p className="text-caption text-muted">{t('sheet.liveNote')}</p>
          ) : null}

          {sheet ? (
            <textarea
              readOnly
              value={sheet}
              aria-label={t('sheet.preview')}
              className="well scroll-thin max-h-[calc(100svh-15rem)] min-h-64 w-full p-4 text-caption leading-relaxed"
              onFocus={(event) => event.currentTarget.select()}
            />
          ) : (
            <EmptyState title={t('sheet.empty')} />
          )}
          {sheet ? (
            <Button onClick={copySheet}>
              <IconCopy size={18} />
              {t('sheet.copyAll')}
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
