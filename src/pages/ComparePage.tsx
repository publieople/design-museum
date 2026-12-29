import { useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { markExhibit, withBrowseTransition } from '../lib/viewTransition'
import { ENTRY_META } from '../data/meta'
import { CATEGORIES } from '../data/taxonomy'
import type { EntryMeta } from '../data/types'
import { usePrefs } from '../lib/prefs'
import { usePrefersReducedMotion } from '../lib/motion'
import { useLocale, useT } from '../i18n'
import {
  comparePair,
  comparePairs,
  confusionDiff,
  filterPairs,
  type ComparePair,
} from '../lib/compare'
import { groupRowsByHall } from '../lib/indexData'
import { resolveMeta } from '../lib/localize'
import { Link, navigate, useRoute } from '../lib/router'
import { comparePath, entryPath } from '../lib/routes'
import { buttonClass } from '../components/Button'
import { ExperienceThumbnail } from '../components/ExperienceThumbnail'
import { EmptyState } from '../components/EmptyState'
import { FilterRow } from '../components/FilterRow'
import { PageHeader } from '../components/PageHeader'
import { SearchField } from '../components/SearchField'

/** 半面墙：一件展品、它的名字，和「它这边」写下的区别。没写时明说，不留空白。 */
function Half({ entry, diff, playing, replayKey }: { entry: EntryMeta; diff: string | null; playing: boolean; replayKey: number }) {
  const t = useT()
  const locale = useLocale()
  const resolved = resolveMeta(entry, locale)
  const title = locale === 'en' ? resolved.nameEn : resolved.nameZh

  return (
    <article
      data-hall={entry.category}
      data-slug={entry.slug}
      className="exhibit wall flex flex-col gap-6 px-[clamp(1.25rem,4vw,4rem)] py-8 sm:py-10"
    >
      <header>
        <h3 className="text-h1">{title}</h3>
        <p className="text-h3 font-semibold">
          {locale === 'en' ? resolved.nameZh : resolved.nameEn}
        </p>
      </header>

      <div className="niche"><ExperienceThumbnail entry={entry} variant="compare" playing={playing} replayKey={replayKey} /></div>

      <div className="wall-label flex flex-1 flex-col gap-3 p-5">
        <p className="text-caption text-muted">{resolved.oneLiner}</p>
        <h4 className="text-caption font-semibold">{t('compare.aSays', { x: title })}</h4>
        <p className={diff ? 'text-body' : 'text-caption text-muted'}>
          {diff ?? t('compare.onlyOne')}
        </p>
        <Link
          to={entryPath(entry.slug)}
          onClick={(event)=>{if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) markExhibit(event.currentTarget.closest('article')?.querySelector<HTMLElement>('.niche')??null)}}
          className={`${buttonClass({ variant: 'secondary', size: 'sm' })} mt-auto self-start`}
        >
          {t('compare.openEntry')}
        </Link>
      </div>
    </article>
  )
}

/**
 * 「别搞混」双向对照页。
 *
 * 两件展品各占半面墙，按 ?a=slug&b=slug 渲染；交换按钮只调换两边顺序、不改数据。
 * 每边展签上的区别来自各自 confusions 里写给对方的那条（单边写了就只显示一边）。
 * 下面的对照目录列出全站所有可对照的一对，所以这一页同时是「看这一对」和「找全部」。
 */
export function ComparePage() {
  const t = useT()
  const locale = useLocale()
  const route = useRoute()
  const pairRef = useRef<HTMLDivElement>(null)
  const pairs = useMemo(() => comparePairs(ENTRY_META), [])
  const nameOf = (entry: EntryMeta) => (locale === 'en' ? entry.nameEn : entry.nameZh)

  // 筛选只作用于下方「全部对照」：它是浏览状态，不进 URL，也不影响上方由 ?a=&b= 决定的当前对
  const { loop } = usePrefs()
  const reduced = usePrefersReducedMotion()
  const [playOverride, setPlayOverride] = useState<boolean|null>(null)
  const [replayKey, setReplayKey] = useState(0)
  const playing = playOverride ?? loop
  const [query, setQuery] = useState('')
  const [hall, setHall] = useState('')
  const filtered = useMemo(() => filterPairs(pairs, query, hall), [pairs, query, hall])
  const filtering = query.trim() !== '' || hall !== ''

  const hallOptions = [
    { value: 'all', label: t('common.all') },
    ...CATEGORIES.map((item) => ({
      value: item.id,
      label: locale === 'en' ? item.nameEn : item.nameZh,
    })),
  ]

  const toggleHall = (value: string) => {
    if (value === 'all') {
      setHall('')
      return
    }
    setHall((current) => (current === value ? '' : value))
  }

  const clearFilter = () => {
    setQuery('')
    setHall('')
  }

  // query 里给了有效的两个 slug 就用它渲染；否则回退到档案里的第一对
  const requested = useMemo(
    () => comparePair(ENTRY_META, route.query.get('a') ?? '', route.query.get('b') ?? ''),
    [route.query],
  )
  const pair: ComparePair | undefined = requested ?? pairs[0]

  // 全站对照按左边那条的展厅分组，组内保持展陈编号一致
  const grouped = useMemo(
    () => groupRowsByHall(filtered.map((item) => ({ entry: item.a, pair: item }))),
    [filtered],
  )

  return (
    <div className="page pb-20">
      <PageHeader
        title={t('titles.compare')}
        lede={t('compare.lede')}
        actions={
          pair ? (
            <button
              type="button"
              onClick={() => withBrowseTransition(pairRef.current,()=>flushSync(()=>navigate(comparePath(pair.b.slug,pair.a.slug))))}
              className={buttonClass({ variant: 'secondary', size: 'sm' })}
            >
              {t('compare.swap')}
            </button>
          ) : null
        }
      />

      {pair ? (
        <section style={{ gridColumn: 'full' }}>
          <h2 className="sr-only">{t('compare.diffTitle')}</h2>
          {/* 两件展品的底色一样，中间留一道缝才看得出是两件 */}
          {reduced ? null : <div className="mb-2 flex justify-end gap-2 px-4">
            <button type="button" onClick={() => setPlayOverride(!playing)} aria-pressed={!playing} className={buttonClass({ variant: 'secondary', size:'sm' })}>{t(playing ? 'home.pause' : 'home.play')}</button>
            <button type="button" onClick={() => { setReplayKey(n=>n+1); setPlayOverride(true) }} className={buttonClass({ variant:'secondary', size:'sm' })}>{t('stage.replay')}</button>
          </div>}
          <div ref={pairRef} className="grid gap-1.5 md:grid-cols-2">
            <Half
              key={pair.a.slug}
              entry={pair.a}
              playing={playing} replayKey={replayKey}
              diff={confusionDiff(pair.a, pair.b, ENTRY_META)}
            />
            <Half
              key={pair.b.slug}
              entry={pair.b}
              playing={playing} replayKey={replayKey}
              diff={confusionDiff(pair.b, pair.a, ENTRY_META)}
            />
          </div>
        </section>
      ) : (
        <EmptyState title={t('compare.noDiff')} />
      )}

      <section className="flex flex-col gap-10 pt-16">
        <h2 className="text-h2">{t('compare.allPairs')}</h2>

        <div className="grid items-end gap-x-10 gap-y-5 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
          <SearchField
            value={query}
            onChange={setQuery}
            label={t('compare.filter')}
            placeholder={t('compare.filterPlaceholder')}
            clearLabel={t('compare.clearFilter')}
          />
          <FilterRow
            legend={t('compare.hallFilter')}
            options={hallOptions}
            selected={hall ? [hall] : ['all']}
            onToggle={toggleHall}
          />
        </div>

        <p aria-live="polite" className="-mt-4 flex gap-4 text-caption text-muted">
          <span>{t('compare.showing', { a: filtered.length, b: pairs.length })}</span>
          {filtering ? (
            <button type="button" onClick={clearFilter} className="text-link cursor-pointer">
              {t('compare.clearFilter')}
            </button>
          ) : null}
        </p>

        {filtered.length === 0 ? <EmptyState title={t('compare.filterEmpty')} /> : null}

        {grouped.map((group) => {
          const hallMeta = CATEGORIES.find((item) => item.id === group.hall)
          if (!hallMeta) return null
          return (
            <div
              key={group.hall}
              data-hall={group.hall}
              className="grid items-start gap-x-10 gap-y-3 lg:grid-cols-[16rem_minmax(0,1fr)]"
            >
              <h3 className="wall px-4 py-2.5 text-h3">
                {locale === 'en' ? hallMeta.nameEn : hallMeta.nameZh}
              </h3>
              <ul className="grid gap-x-12 sm:grid-cols-2">
                {group.rows.map(({ pair: item }) => {
                  const current = item.key === pair?.key
                  return (
                    <li key={item.key}>
                      <Link
                        to={comparePath(item.a.slug, item.b.slug)}
                        aria-current={current ? 'true' : undefined}
                        onClick={() => window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' })}
                        className={`row-link -mx-2 flex items-baseline gap-2 px-2 py-2 no-underline ${
                          current ? 'font-semibold text-accent' : ''
                        }`}
                      >
                        <span>{nameOf(item.a)}</span>
                        <span className="text-muted">/</span>
                        <span>{nameOf(item.b)}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
      </section>
    </div>
  )
}
