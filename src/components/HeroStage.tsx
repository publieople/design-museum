import { useEffect, useMemo, useState } from 'react'
import { ENTRY_META } from '../data/meta'
import { demoShapeLabel } from '../data/taxonomy'
import { useLocale, useT } from '../i18n'
import { resolveMeta } from '../lib/localize'
import { shouldAutoLoop } from '../lib/loop'
import { usePrefersReducedMotion } from '../lib/motion'
import { usePrefs } from '../lib/prefs'
import { Link } from '../lib/router'
import { DemoRunner } from './DemoRunner'
import { DemoStage } from './DemoStage'
import { ErrorBoundary } from './ErrorBoundary'
import { resolveStage } from './stageStyles'
import { IconArrowRight, IconArrowUpRight } from './icons'

/** 首屏展台轮播的三件：质感 → 动效 → 布局，各厅一件 */
const STAGE_SLUGS = ['frosted-glass', 'stagger', 'sticky-header']
const ROTATE_MS = 7000

const STAGE_ENTRIES = STAGE_SLUGS.flatMap((slug) => {
  const entry = ENTRY_META.find((item) => item.slug === slug)
  return entry ? [entry] : []
})

/**
 * 首屏展台：一个会自己换展品的窗口。
 * 窗口里挂的是真演示（不是截图），右侧是这一档的三件展品与进度。
 * 悬停、聚焦或关掉循环都会暂停轮播；开了减少动态效果就停在第一件。
 */
export function HeroStage() {
  const t = useT()
  const locale = useLocale()
  const { stage: stagePref } = usePrefs()
  const reduced = usePrefersReducedMotion()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  const entry = STAGE_ENTRIES[index] ?? STAGE_ENTRIES[0]
  const stage = useMemo(() => (entry ? resolveStage(entry, stagePref) : 'light'), [entry, stagePref])
  const resolved = useMemo(() => (entry ? resolveMeta(entry, locale) : null), [entry, locale])

  useEffect(() => {
    if (reduced || paused || STAGE_ENTRIES.length < 2) return
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % STAGE_ENTRIES.length)
    }, ROTATE_MS)
    return () => window.clearInterval(timer)
  }, [paused, reduced])

  if (!entry || !resolved) return null

  const title = locale === 'en' ? resolved.nameEn : resolved.nameZh

  return (
    <section
      aria-labelledby="home-stage"
      className="flex flex-col gap-3"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false)
      }}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line pb-2">
        <h2 id="home-stage" className="label-mono text-accent">
          {t('home.stageTitle')}
        </h2>
        <div className="flex items-baseline gap-3">
          <p className="font-mono text-[11px] text-muted">{t('home.stageHint')}</p>
          <button
            type="button"
            onClick={() => setPaused((current) => !current)}
            aria-pressed={paused}
            className="cursor-pointer font-mono text-[11px] text-ink-2 transition-colors hover:text-accent"
          >
            {paused ? t('home.stagePlay') : t('home.stagePause')}
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_14rem]">
        <div className="plate flex flex-col overflow-hidden">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line px-3 py-2">
            <span className="stamp">{resolved.code}</span>
            <span className="min-w-0 truncate font-display text-[15px] font-semibold text-ink">{title}</span>
            <span className="ml-auto font-mono text-[10px] text-muted">
              {String(index + 1).padStart(2, '0')} / {String(STAGE_ENTRIES.length).padStart(2, '0')}
            </span>
            <Link
              to={'/entry/' + entry.slug}
              className="inline-flex items-center gap-1 font-mono text-[11px] text-accent no-underline hover:underline"
            >
              {t('home.stageEnter')}
              <IconArrowUpRight size={12} />
            </Link>
          </div>

          <ErrorBoundary label={entry.slug} message={t('error.renderFailed')}>
            <DemoStage
              flush
              chrome={false}
              stage={stage}
              shape={entry.demo.shape}
              loopable={shouldAutoLoop(entry)}
              onStageChange={() => {}}
              onReplay={() => setIndex((current) => current)}
              fill
              className="h-[19rem]"
            >
              <DemoRunner slug={entry.slug} values={entry.defaults} stage={stage} replayKey={index} />
            </DemoStage>
          </ErrorBoundary>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line px-3 py-2 font-mono text-[10px] text-muted">
            <span>{demoShapeLabel(entry.demo.shape, locale)}</span>
            <span className="truncate">{resolved.oneLiner}</span>
            <span className="ml-auto flex items-center gap-1" aria-hidden="true">
              {STAGE_ENTRIES.map((item, position) => (
                <span
                  key={item.slug}
                  className={`h-0.5 w-6 ${position === index ? 'bg-accent' : 'bg-line'}`}
                />
              ))}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <p className="label-mono">{t('home.stagePick')}</p>
          <ol className="flex flex-col border-t border-line">
            {STAGE_ENTRIES.map((item, position) => {
              const meta = resolveMeta(item, locale)
              const active = position === index
              return (
                <li key={item.slug} className="border-b border-line">
                  <button
                    type="button"
                    onClick={() => setIndex(position)}
                    aria-pressed={active}
                    className={`flex w-full cursor-pointer items-baseline gap-2 px-1 py-3 text-left transition-colors ${
                      active ? 'text-accent' : 'text-ink-2 hover:text-ink'
                    }`}
                  >
                    <span className="font-mono text-[10px]">{meta.code}</span>
                    <span className="min-w-0 flex-1 truncate font-display text-[15px] font-semibold">
                      {locale === 'en' ? meta.nameEn : meta.nameZh}
                    </span>
                    <IconArrowRight size={12} className={active ? 'opacity-100' : 'opacity-0'} />
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
