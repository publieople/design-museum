import { useMemo, useRef, useState, type CSSProperties } from 'react'
import { flushSync } from 'react-dom'
import { ENTRY_META, featuredMeta } from '../data/meta'
import { CATEGORIES } from '../data/taxonomy'
import type { EntryMeta } from '../data/types'
import { preloadDemo } from '../demos/registry'
import { useLocale, useT, type StringKey } from '../i18n'
import type { Locale } from '../lib/prefs'
import { usePrefs } from '../lib/prefs'
import { hangSlots, type HangSlot } from '../lib/hang'
import { resolveMeta } from '../lib/localize'
import { shouldAutoLoop, thumbnailIsStill } from '../lib/loop'
import { usePrefersReducedMotion } from '../lib/motion'
import { useReplayKey } from '../lib/replay'
import { Link, useQueryUpdater, useRoute } from '../lib/router'
import { markExhibit, withWallTransition } from '../lib/viewTransition'
import { useInView } from '../lib/viewport'
import { DemoRunner } from '../components/DemoRunner'
import { DemoStage } from '../components/DemoStage'
import { ErrorBoundary } from '../components/ErrorBoundary'
import { HallTabs } from '../components/HallTabs'
import { SearchBox } from '../components/SearchBox'
import { hangsOnWall, resolveStage, wallStageFor } from '../components/stageStyles'
import { IconArrowRight, IconPause, IconPlay } from '../components/icons'

/** 开馆时墙上挂的十一件：自己会动、颜色与黑白相间，每间厅至少一件 */
const OPENING_SLUGS = [
  'aurora-gradient',
  'stagger',
  'typewriter',
  'frosted-glass',
  'marquee',
  'gradient-border',
  'spring',
  'dock-magnify',
  'mesh-gradient',
  'count-up',
  'variable-font',
]

const OPENING = OPENING_SLUGS.flatMap((slug) => ENTRY_META.find((entry) => entry.slug === slug) ?? [])

// 不等挂上墙才开始下载，免得代码到了之后再一件件往返
if (typeof window !== 'undefined') OPENING_SLUGS.forEach((slug) => void preloadDemo(slug))

/** 一次性动画每隔这么久重放一遍，不然墙过几秒就静止了 */
const REPLAY_MS = 5200
/** 相邻几件错开重放：同时重来像整面墙在闪，也会把开销挤在同一帧 */
const REPLAY_STEP_MS = 640

const ROUTES: { to: string; have: StringKey; sample: StringKey; tool: StringKey; code?: boolean }[] = [
  { to: '/reverse', have: 'home.haveCss', sample: 'home.haveCssSample', tool: 'nav.reverse', code: true },
  { to: '/feel', have: 'home.haveFeel', sample: 'home.haveFeelSample', tool: 'nav.feel' },
  { to: '/compare', have: 'home.havePair', sample: 'home.havePairSample', tool: 'nav.compare' },
  { to: '/cheatsheet', have: 'home.havePage', sample: 'home.havePageSample', tool: 'nav.cheatsheet' },
]

const CJK = /[\u4e00-\u9fff]/

/** 每件展品取一个最像人话的叫法：中文界面取第一个中文俗称，英文界面取第一个英文的 */
function nicknameOf(entry: EntryMeta, locale: Locale): string {
  const wantsCjk = locale !== 'en'
  return (
    entry.aliases.find((alias) => CJK.test(alias) === wantsCjk) ??
    (wantsCjk ? entry.nameZh : entry.nameEn)
  )
}

interface HangingProps {
  entry: EntryMeta
  slot: HangSlot
  /** 选中了这间厅：灯常亮，不用等悬停 */
  lit: boolean
  /** 在墙上排第几 */
  order: number
  playing: boolean
}

/** 墙上的一件：展台里是活的演示，名字写在下面 */
function Hanging({ entry, slot, lit, order, playing }: HangingProps) {
  const t = useT()
  const locale = useLocale()
  const { stage: stagePref, dark } = usePrefs()
  const { ref, inView } = useInView<HTMLLIElement>({ rootMargin: '120px' })
  const nicheRef = useRef<HTMLDivElement | null>(null)
  const [replayKey, replay] = useReplayKey()

  const resolved = resolveMeta(entry, locale)
  const wall = hangsOnWall(stagePref)
  const stage = wall ? wallStageFor(dark) : resolveStage(entry, stagePref)

  return (
    <li
      ref={ref}
      data-hall={entry.category}
      data-slug={entry.slug}
      data-row={slot.row}
      data-wide={slot.wide}
      className="hang-item exhibit relative"
      style={{ '--span': slot.span, '--tile': `tile-${entry.slug}` } as CSSProperties}
    >
      <div ref={nicheRef} className="niche" data-lit={lit}>
        <ErrorBoundary label={entry.slug} message={t('error.renderFailed')}>
          <DemoStage
            fill
            wall={wall}
            stage={stage}
            shape={entry.demo.shape}
            still={thumbnailIsStill(entry)}
            loopable={playing && inView && shouldAutoLoop(entry)}
            autoReplayMs={REPLAY_MS + (order % 5) * REPLAY_STEP_MS}
            onReplay={replay}
            className="h-full"
          >
            {inView ? (
              <DemoRunner
                slug={entry.slug}
                values={entry.defaults}
                stage={stage}
                replayKey={replayKey}
                paused={!playing}
                fit
              />
            ) : null}
          </DemoStage>
        </ErrorBoundary>
      </div>
      <h3 className="mt-2.5 flex items-baseline gap-2 text-caption">
        <Link
          to={`/entry/${entry.slug}`}
          onClick={(event) => {
            if (!event.metaKey && !event.ctrlKey && !event.shiftKey) markExhibit(nicheRef.current)
          }}
          className="whitespace-nowrap no-underline"
        >
          {locale === 'en' ? resolved.nameEn : resolved.nameZh}
          <span className="absolute inset-0" aria-hidden="true" />
        </Link>
        <span className="truncate font-normal text-muted">
          {locale === 'en' ? resolved.nameZh : resolved.nameEn}
        </span>
      </h3>
    </li>
  )
}

/**
 * 首页：一句话、一个搜索框，下面就是挂满活展品的墙。
 * 选一间展厅，墙当场重新布置，那间厅的灯亮起来。
 */
export function HomePage() {
  const t = useT()
  const locale = useLocale()
  const [query, setQuery] = useState('')
  const [playing, setPlaying] = useState(true)
  const reduced = usePrefersReducedMotion()
  // 选中的展厅记在地址里：看完展品退回来，墙还是离开时的样子
  const route = useRoute()
  const updateQuery = useQueryUpdater()
  const asked = route.query.get('hall') ?? ''
  const hall = CATEGORIES.some((category) => category.id === asked) ? asked : ''

  const hanging = hall ? ENTRY_META.filter((entry) => entry.category === hall) : OPENING
  const slots = hangSlots(hanging.length)

  const nicknames = useMemo(
    () => featuredMeta().map((entry) => ({ entry, text: nicknameOf(entry, locale) })),
    [locale],
  )

  const selectHall = (next: string) => {
    if (next === hall) return
    withWallTransition(() => flushSync(() => updateQuery({ hall: next || null })))
  }

  return (
    <div className="page">
      <header className="grid items-end gap-x-12 gap-y-8 pb-8 pt-8 sm:pt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] xl:grid-cols-[minmax(0,1fr)_minmax(0,30rem)]">
        <h1 className="text-display">
          <span className="block">{t('home.h1a')}</span>
          <span className="block">{t('home.h1b')}</span>
        </h1>
        <div className="flex flex-col gap-4">
          <p className="text-ink-2">{t('home.lede')}</p>
          <SearchBox value={query} onChange={setQuery} />
        </div>
      </header>

      <section aria-label={t('home.nowShowing')} className="flex flex-col gap-4">
        <h2 className="sr-only">{t('home.nowShowing')}</h2>
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
          <HallTabs active={hall} onSelect={selectHall} />
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-caption">
            {reduced ? null : (
              <button
                type="button"
                onClick={() => setPlaying((value) => !value)}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 text-muted transition-colors hover:text-ink"
              >
                {playing ? <IconPause size={16} /> : <IconPlay size={16} />}
                {t(playing ? 'home.pause' : 'home.play')}
              </button>
            )}
            <Link
              to={hall ? `/browse?cat=${hall}` : '/browse'}
              className="text-link inline-flex items-center gap-1.5"
            >
              {t('home.collection', { n: ENTRY_META.length })}
              <IconArrowRight size={16} />
            </Link>
          </div>
        </div>
        <ul className="hang">
          {hanging.map((entry, index) => {
            const slot = slots[index]
            return slot ? (
              <Hanging key={entry.slug} entry={entry} slot={slot} lit={hall !== ''} order={index} playing={playing} />
            ) : null
          })}
        </ul>
      </section>

      <section className="grid gap-x-16 gap-y-8 pt-28 sm:pt-40 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div>
          <h2 className="text-h2">{t('home.nickTitle')}</h2>
          <p className="mt-2 text-muted">{t('home.nickBody')}</p>
        </div>
        <ul className="flex flex-wrap gap-x-[1.1em] gap-y-1 font-display text-[clamp(1.25rem,1rem+1.2vw,2rem)] font-medium leading-[1.6] tracking-[-0.015em]">
          {nicknames.map(({ entry, text }) => (
            <li key={entry.slug} data-hall={entry.category}>
              <Link
                to={`/entry/${entry.slug}`}
                title={locale === 'en' ? entry.nameEn : entry.nameZh}
                className="no-underline transition-colors duration-200 hover:text-accent focus-visible:text-accent"
              >
                {text}
              </Link>
            </li>
          ))}
          <li>
            <Link to="/aliases" className="text-link text-muted">
              {t('home.nickAll')}
            </Link>
          </li>
        </ul>
      </section>

      <section className="grid gap-x-16 gap-y-8 pt-28 sm:pt-40 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <h2 className="text-h2">{t('home.haveTitle')}</h2>
        <ul className="flex flex-col">
          {ROUTES.map((item) => (
            <li key={item.to} className="border-t border-line last:border-b">
              <Link
                to={item.to}
                className="group grid items-baseline gap-x-6 gap-y-1 py-5 no-underline sm:grid-cols-[11rem_minmax(0,1fr)_auto]"
              >
                <span className="text-caption text-muted">{t(item.have)}</span>
                <span className={item.code ? 'break-words font-mono text-[0.9375rem]' : 'text-[1.0625rem]'}>
                  {t(item.sample)}
                </span>
                <span className="inline-flex items-center gap-2 font-medium">
                  {t(item.tool)}
                  <IconArrowRight
                    size={18}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="py-28 sm:py-40">
        <h2 className="text-h2">{t('home.sayTitle')}</h2>
        <div className="mt-8 grid gap-3 lg:grid-cols-2">
          <div className="niche flex flex-col justify-between gap-16 p-6 sm:p-8">
            <p className="text-caption text-muted">{t('home.sayBeforeNote')}</p>
            <p className="text-[clamp(1.25rem,1rem+0.9vw,1.75rem)] leading-normal text-muted">
              {t('home.sayBefore')}
            </p>
          </div>
          <div
            data-hall="motion"
            data-lit="true"
            className="niche flex flex-col justify-between gap-16 p-6 sm:p-8"
          >
            <p className="text-caption">{t('home.sayAfterNote')}</p>
            <div className="flex flex-col gap-4">
              <p className="text-[clamp(1.25rem,1rem+0.9vw,1.75rem)] leading-normal">
                {t('home.sayAfter')}
              </p>
              <Link to="/about" className="text-link self-start text-caption">
                {t('about.title')}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
