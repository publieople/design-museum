import { useMemo, useRef, useState } from 'react'
import { ENTRY_META, featuredMeta } from '../data/meta'
import { categoryOf } from '../data/taxonomy'
import type { EntryMeta } from '../data/types'
import { useLocale, useT, type StringKey } from '../i18n'
import type { Locale } from '../lib/prefs'
import { usePrefs } from '../lib/prefs'
import { resolveMeta } from '../lib/localize'
import { loopPolicy } from '../lib/loop'
import { useReplayKey } from '../lib/replay'
import { Link } from '../lib/router'
import { markExhibit } from '../lib/viewTransition'
import { useInView } from '../lib/viewport'
import { DemoRunner } from '../components/DemoRunner'
import { DemoStage } from '../components/DemoStage'
import { ErrorBoundary } from '../components/ErrorBoundary'
import { SearchBox } from '../components/SearchBox'
import { hangsOnWall, resolveStage, wallStageFor } from '../components/stageStyles'
import { IconArrowRight } from '../components/icons'

/** 平面图上每间厅挂哪一件：挑尺寸小、自己会动或一碰就有反应的 */
const ROOM_SLUGS = ['stagger', 'frosted-glass', 'typewriter', 'marquee', 'dock-magnify']

const ROOMS = ROOM_SLUGS.flatMap((slug) => ENTRY_META.find((entry) => entry.slug === slug) ?? [])

/** 一次性动画每隔这么久重放一遍，不然平面图过几秒就静止了 */
const ROOM_REPLAY_MS = 5200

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

/** 平面图里的一间厅：厅名写在墙上，墙上挂一件活的展品，下面贴它的名字 */
function Room({ entry }: { entry: EntryMeta }) {
  const t = useT()
  const locale = useLocale()
  const { stage: stagePref } = usePrefs()
  const { ref, inView } = useInView<HTMLElement>({ rootMargin: '120px' })
  const stageRef = useRef<HTMLDivElement | null>(null)
  const [replayKey, replay] = useReplayKey()

  const hall = categoryOf(entry.category)
  const resolved = resolveMeta(entry, locale)
  const wall = hangsOnWall(entry, stagePref)
  const stage = wall ? wallStageFor(entry) : resolveStage(entry, stagePref)
  const count = ENTRY_META.filter((item) => item.category === entry.category).length

  return (
    <section
      ref={ref}
      data-hall={entry.category}
      className="plan-room wall exhibit flex flex-col gap-4 p-5 sm:p-6"
    >
      <h2 className="text-h2">
        <Link
          to={`/browse?cat=${hall.id}`}
          className="group flex items-baseline justify-between gap-4 no-underline"
        >
          <span className="decoration-2 underline-offset-[0.2em] group-hover:underline">
            {locale === 'en' ? hall.nameEn : hall.nameZh}
          </span>
          <span className="whitespace-nowrap font-sans text-caption font-semibold tracking-normal">
            {t('home.unit', { n: count })}
          </span>
        </Link>
      </h2>

      <div ref={stageRef} className="niche relative grid min-h-44 flex-1 overflow-hidden xl:min-h-0">
        <ErrorBoundary label={entry.slug} message={t('error.renderFailed')}>
          <DemoStage
            fill
            wall={wall}
            stage={stage}
            shape={entry.demo.shape}
            loopable={loopPolicy(entry) === 'replay'}
            autoReplayMs={ROOM_REPLAY_MS}
            onReplay={replay}
            className="min-h-0 min-w-0"
          >
            {inView ? (
              <DemoRunner
                slug={entry.slug}
                values={entry.defaults}
                stage={stage}
                replayKey={replayKey}
                fit
              />
            ) : null}
          </DemoStage>
        </ErrorBoundary>
        <span aria-hidden="true" className="stage-light" />
      </div>

      <Link
        to={`/entry/${entry.slug}`}
        onClick={() => markExhibit(stageRef.current)}
        className="wall-label flex w-fit items-baseline gap-2.5 px-3 py-1.5 text-caption no-underline"
      >
        <span className="font-semibold">{locale === 'en' ? resolved.nameEn : resolved.nameZh}</span>
        <span className="text-muted">{locale === 'en' ? resolved.nameZh : resolved.nameEn}</span>
      </Link>
    </section>
  )
}

/**
 * 首页就是一张平面图：大厅里说清楚这是什么、给一个搜索框；
 * 五间厅围着它，每间都有一件展品正在动。
 */
export function HomePage() {
  const t = useT()
  const locale = useLocale()
  const [query, setQuery] = useState('')
  const nicknames = useMemo(
    () => featuredMeta().map((entry) => ({ entry, text: nicknameOf(entry, locale) })),
    [locale],
  )

  return (
    <div className="page">
      <div className="plan">
        <div className="plan-lobby flex flex-col justify-between gap-10">
          <h1 className="text-display">
            <span className="block">{t('home.h1a')}</span>
            <span className="block">{t('home.h1b')}</span>
          </h1>
          <div className="flex max-w-[40rem] flex-col gap-6">
            <p className="text-[1.0625rem] text-ink-2">{t('home.lede')}</p>
            <SearchBox value={query} onChange={setQuery} />
            <Link
              to="/browse"
              className="text-link inline-flex items-center gap-2 self-start font-semibold"
            >
              {t('home.collection', { n: ENTRY_META.length })}
              <IconArrowRight size={18} />
            </Link>
          </div>
        </div>
        {ROOMS.map((entry) => (
          <Room key={entry.slug} entry={entry} />
        ))}
      </div>

      <section className="py-20 sm:py-28">
        <h2 className="text-h1">{t('home.nickTitle')}</h2>
        <p className="mt-3 text-ink-2">{t('home.nickBody')}</p>
        <ul className="mt-10 flex flex-wrap gap-x-[0.9em] gap-y-1 text-[clamp(1.25rem,0.9rem+1.5vw,2.125rem)] font-semibold leading-[1.6]">
          {nicknames.map(({ entry, text }) => (
            <li key={entry.slug} data-hall={entry.category}>
              <Link
                to={`/entry/${entry.slug}`}
                title={locale === 'en' ? entry.nameEn : entry.nameZh}
                className="px-1 -mx-1 no-underline transition-colors hover:bg-wall hover:text-wall-ink focus-visible:bg-wall focus-visible:text-wall-ink"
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

      <section className="grid gap-x-16 gap-y-8 pb-20 sm:pb-28 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <h2 className="text-h2">{t('home.haveTitle')}</h2>
        <ul className="flex flex-col">
          {ROUTES.map((item) => (
            <li key={item.to} className="border-t border-line last:border-b">
              <Link
                to={item.to}
                className="row-link grid items-baseline gap-x-6 gap-y-1 py-5 no-underline sm:grid-cols-[11rem_minmax(0,1fr)_auto] sm:px-3"
              >
                <span className="text-caption text-muted">{t(item.have)}</span>
                <span
                  className={
                    item.code
                      ? 'break-words font-mono text-[0.9375rem]'
                      : 'font-semibold text-[1.0625rem]'
                  }
                >
                  {t(item.sample)}
                </span>
                <span className="inline-flex items-center gap-2 font-semibold">
                  {t(item.tool)}
                  <IconArrowRight size={18} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="bleed bg-ink py-20 text-canvas sm:py-28">
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-2">
          <h2 className="text-h2 lg:col-span-2">{t('home.sayTitle')}</h2>
          <div className="flex flex-col gap-4">
            <p className="text-caption">{t('home.sayBeforeNote')}</p>
            <p className="text-[clamp(1.25rem,1rem+1vw,1.75rem)] leading-normal opacity-60">
              {t('home.sayBefore')}
            </p>
          </div>
          <div className="flex flex-col gap-4">
            <p className="text-caption">{t('home.sayAfterNote')}</p>
            <p className="text-[clamp(1.25rem,1rem+1vw,1.75rem)] font-semibold leading-normal">
              {t('home.sayAfter')}
            </p>
            <Link to="/about" className="text-link mt-2 self-start text-caption">
              {t('about.title')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
