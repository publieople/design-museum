import { useEffect, useMemo, useState } from 'react'
import { ENTRY_META } from '../data/meta'
import { useLocale, useT } from '../i18n'
import { resolveMeta } from '../lib/localize'
import { shouldAutoLoop } from '../lib/loop'
import { usePrefersReducedMotion } from '../lib/motion'
import { usePrefs } from '../lib/prefs'
import { Link } from '../lib/router'
import { Clamp } from './Clamp'
import { DemoRunner } from './DemoRunner'
import { DemoStage } from './DemoStage'
import { ErrorBoundary } from './ErrorBoundary'
import { resolveStage } from './stageStyles'
import { IconArrowUpRight } from './icons'

/** 首屏展台轮播的三件：质感 → 动效 → 布局，各厅一件 */
const STAGE_SLUGS = ['frosted-glass', 'stagger', 'sticky-header']
const ROTATE_MS = 7000

const STAGE_ENTRIES = STAGE_SLUGS.flatMap((slug) => {
  const entry = ENTRY_META.find((item) => item.slug === slug)
  return entry ? [entry] : []
})

/**
 * 首屏展台：一个会自己换展品的窗口，竖排——展台在上，挑选条在下，
 * 所以它能整块放进首页右栏。窗口里挂的是真演示（不是截图）。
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

      {/* 展台是首屏的主件：墨线描边，跟下面三张挑选条拉开主次 */}
      <div data-hall={entry.category} className="plate plate-key flex flex-col overflow-hidden">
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
            className="h-[17rem] sm:h-[21rem]"
          >
            <DemoRunner slug={entry.slug} values={entry.defaults} stage={stage} replayKey={index} />
          </DemoStage>
        </ErrorBoundary>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line px-3 py-2.5">
          <span className="font-display text-[1.375rem] font-semibold leading-none tracking-[-0.03em] tabular-nums text-[var(--hall)]">
            {resolved.code}
          </span>
          <Clamp className="min-w-0">
            <Link
              to={'/entry/' + entry.slug}
              className="font-display text-[15px] font-semibold text-ink no-underline hover:text-accent"
            >
              {title}
            </Link>
          </Clamp>
          <span className="ml-auto font-mono text-[10px] tabular-nums text-muted">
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
      </div>

      {/* 挑选条：三格等分，当前件用抬起的纸面 + 展厅色编号 */}
      <ol className="grid grid-cols-3 gap-px border border-line bg-line">
        {STAGE_ENTRIES.map((item, position) => {
          const meta = resolveMeta(item, locale)
          const active = position === index
          return (
            <li key={item.slug} data-hall={item.category}>
              <button
                type="button"
                onClick={() => setIndex(position)}
                aria-pressed={active}
                className={`flex w-full cursor-pointer flex-col gap-1 p-2.5 text-left transition-colors ${
                  active ? 'bg-raised' : 'bg-canvas hover:bg-raised'
                }`}
              >
                <span
                  className={`font-mono text-[10px] tabular-nums ${
                    active ? 'text-[var(--hall)]' : 'text-muted'
                  }`}
                >
                  {meta.code}
                </span>
                <Clamp
                  className={`font-display text-[14px] font-semibold ${
                    active ? 'text-ink' : 'text-ink-2'
                  }`}
                >
                  {locale === 'en' ? meta.nameEn : meta.nameZh}
                </Clamp>
              </button>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
