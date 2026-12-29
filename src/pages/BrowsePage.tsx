import { useMemo, useRef } from 'react'
import { flushSync } from 'react-dom'
import { animateResultUpdate } from '../lib/listMotion'
import { cancelSiteTransition, withBrowseTransition } from '../lib/viewTransition'
import { ENTRY_META, featuredMeta } from '../data/meta'
import {
  CATEGORIES,
  FACETS,
  FEELS,
  SCENES,
  categoryBlurb,
  facetLabel,
  tagsInFacet,
  type CategoryMeta,
} from '../data/taxonomy'
import type { EntryMeta } from '../data/types'
import { useLocale, useT } from '../i18n'
import { pick } from '../i18n/pick'
import { useQueryUpdater, useRoute, Link } from '../lib/router'
import {
  filterEntries,
  hasBrowseFilter,
  parseTags,
  serializeTags,
  toggleTag,
} from '../lib/browseFilter'
import { BROWSE_SORTS, sortEntries, type BrowseSort } from '../lib/browseSort'
import { buttonClass } from '../components/Button'
import { EmptyState } from '../components/EmptyState'
import { FilterDisclosure } from '../components/FilterDisclosure'
import { FilterRow } from '../components/FilterRow'
import { HallTabs } from '../components/HallTabs'
import { SearchBox } from '../components/SearchBox'
import { Select } from '../components/Select'
import { SpecimenPlate } from '../components/SpecimenPlate'

function ExhibitGrid({ entries, eager = false }: { entries: EntryMeta[]; eager?: boolean }) {
  return (
    <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {entries.map((entry,index) => (
        <SpecimenPlate key={entry.slug} entry={entry} eager={eager && index<6} />
      ))}
    </ul>
  )
}

/** 一间展厅：整面墙刷满，厅名直接写在墙上 */
function Room({ category, entries, eager }: { category: CategoryMeta; entries: EntryMeta[]; eager: boolean }) {
  const t = useT()
  const locale = useLocale()
  return (
    <section data-hall={category.id} className="wall bleed py-14 sm:py-20">
      <div className="flex flex-col gap-10">
        <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-2">
          <h2 className="text-display">{locale === 'en' ? category.nameEn : category.nameZh}</h2>
          <p className="max-w-[24em] text-body sm:text-right">
            {categoryBlurb(category.id, locale)}
            <span className="ml-2 font-semibold">{t('home.unit', { n: entries.length })}</span>
          </p>
        </header>
        <ExhibitGrid entries={entries} eager={eager} />
      </div>
    </section>
  )
}

/**
 * 词条库：从第一间厅走到第五间。
 * 按编号排时是五面连续的墙；一旦搜索或按名字排，结果跨厅混排，墙就撤掉，
 * 每件展品自己带着那一厅的颜色。
 */
export function BrowsePage() {
  const t = useT()
  const locale = useLocale()
  const route = useRoute()
  const updateQuery = useQueryUpdater()
  const resultsRef = useRef<HTMLDivElement | null>(null)
  const sort: BrowseSort = route.query.get('sort') === 'nameZh' ? 'nameZh' : 'code'
  const updateAnimated = (patch: Record<string, string | null> | ((params: URLSearchParams) => Record<string, string | null>), typing = false) => {
    const apply = () => flushSync(() => updateQuery(typeof patch === 'function' ? patch(new URLSearchParams(window.location.search)) : patch))
    if (typing) {
      cancelSiteTransition()
      animateResultUpdate(resultsRef.current, apply)
    }
    else withBrowseTransition(resultsRef.current, apply)
  }

  const q = route.query.get('q') ?? ''
  const cat = route.query.get('cat') ?? ''
  const scene = route.query.get('scene') ?? ''
  const feel = route.query.get('feel') ?? ''
  const tags = useMemo(() => parseTags(route.query.get('tag')), [route.query])

  const matched = useMemo(
    () => filterEntries(ENTRY_META, { q, cat, scene, feel, tags }),
    [q, cat, scene, feel, tags],
  )
  // 搜索结果保持相关度顺序；其余情况按用户选的排序
  const results = useMemo(
    () => (q && sort === 'code' ? matched : sortEntries(matched, sort)),
    [matched, q, sort],
  )

  const recommended = useMemo(() => featuredMeta().slice(0, 3), [])
  const hasFilter = hasBrowseFilter({ q, cat, scene, feel, tags })
  const detailCount = (scene ? 1 : 0) + (feel ? 1 : 0) + tags.length
  const mixed = Boolean(q) || sort !== 'code'
  const hall = CATEGORIES.find((category) => category.id === cat)

  const clearFilters = () => {
    updateAnimated({ q: null, cat: null, scene: null, feel: null, tag: null })
  }

  const toggleSingle = (key: 'scene' | 'feel') => (value: string) => {
    updateAnimated((params) => ({ [key]: params.get(key) === value ? null : value }))
  }

  const toggleTagValue = (value: string) => {
    updateAnimated((params) => ({ tag: serializeTags(toggleTag(parseTags(params.get('tag')), value)) }))
  }

  return (
    <div className="page" ref={resultsRef} data-browse-results>
      <div data-hall={hall?.id} className={`bleed pt-10 ${hall ? 'wall' : ''}`}>
        <div className="flex flex-col gap-6">
          <div className="grid items-start gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,34rem)]">
            <div className="flex flex-col gap-3">
              <h1 className="text-h1">{t('titles.browse')}</h1>
              <p className="max-w-[34em] text-body">{t('browse.lede', { n: ENTRY_META.length })}</p>
            </div>
            <SearchBox value={q} onChange={(value) => updateAnimated({ q: value || null }, true)} />
          </div>

          <HallTabs active={cat} onSelect={(value) => updateAnimated({ cat: value || null })} />

          <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 pb-6">
            <div className="min-w-0 flex-1">
              <FilterDisclosure
                label={t('browse.filters')}
                activeLabel={detailCount > 0 ? t('browse.active', { n: detailCount }) : undefined}
                clearLabel={t('browse.clear')}
                onClear={clearFilters}
                openByDefault={detailCount > 0}
              >
                <FilterRow
                  legend={t('browse.scene')}
                  options={SCENES.map((item) => ({ value: item.id, label: pick(item.label, locale) }))}
                  selected={scene ? [scene] : []}
                  onToggle={toggleSingle('scene')}
                />
                <FilterRow
                  legend={t('browse.feel')}
                  options={FEELS.map((item) => ({
                    value: item.id,
                    label: pick(item.label, locale),
                    hint: pick(item.hint, locale),
                  }))}
                  selected={feel ? [feel] : []}
                  onToggle={toggleSingle('feel')}
                />
                {FACETS.map((facet) => {
                  const facetTags = tagsInFacet(facet.id)
                  if (facetTags.length === 0) return null
                  return (
                    <FilterRow
                      key={facet.id}
                      legend={facetLabel(facet.id, locale)}
                      options={facetTags.map((tag) => ({
                        value: tag.id,
                        label: pick(tag.label, locale),
                        hint: pick(tag.hint, locale),
                      }))}
                      selected={tags}
                      onToggle={toggleTagValue}
                    />
                  )
                })}
              </FilterDisclosure>
            </div>
            <div className="flex items-center gap-3 text-caption">
              <span aria-live="polite">
                {t('browse.count', { a: results.length, b: ENTRY_META.length })}
              </span>
              <Select
                value={sort}
                options={BROWSE_SORTS.map((value) => ({
                  value,
                  label: value === 'code' ? t('browse.sortCode') : t('browse.sortName'),
                }))}
                onChange={(value) => updateAnimated({ sort: value === 'code' ? null : value })}
                label={t('browse.sort')}
                align="right"
              />
            </div>
          </div>
        </div>
      </div>

      {results.length === 0 ? (
        <div className="flex flex-col gap-14 pb-20 pt-6">
          <EmptyState
            title={t('browse.empty')}
            action={
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={clearFilters} className={buttonClass({ size: 'sm' })}>
                  {t('browse.clear')}
                </button>
                <Link to="/feel" className={buttonClass({ variant: 'secondary', size: 'sm' })}>
                  {t('browse.tryFeel')}
                </Link>
              </div>
            }
          />
          <section className="flex flex-col gap-6">
            <h2 className="text-h2">{t('home.nowShowing')}</h2>
            <ExhibitGrid entries={recommended} eager />
          </section>
        </div>
      ) : mixed ? (
        <section data-hall={hall?.id} className={`bleed pb-20 pt-4 ${hall ? 'wall' : ''}`}>
          <h2 className="sr-only">{t('browse.results')}</h2>
          <ExhibitGrid entries={results} eager />
        </section>
      ) : (
        CATEGORIES.map((category) => {
          const entries = results.filter((entry) => entry.category === category.id)
          return entries.length > 0 ? (
            <Room key={category.id} category={category} entries={entries} eager={category.id===results[0]?.category} />
          ) : null
        })
      )}


      {hasFilter && results.length > 0 && !hall ? (
        <div className="py-10">
          <button
            type="button"
            onClick={clearFilters}
            className={buttonClass({ variant: 'secondary' })}
          >
            {t('browse.clear')}
          </button>
        </div>
      ) : null}
    </div>
  )
}
