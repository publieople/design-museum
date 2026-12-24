import { useMemo, useState } from 'react'
import type { Locale } from '../lib/prefs'
import { ENTRY_META } from '../data/meta'
import { categoryOf } from '../data/taxonomy'
import { useLocale, useT } from '../i18n'
import {
  aliasRows,
  filterAliases,
  uniqueEntryCount,
  type AliasRow,
} from '../lib/aliasIndex'
import { groupRowsByHall, totalAliases } from '../lib/indexData'
import { normalizeText } from '../lib/search'
import { entryPath } from '../lib/routes'
import { Link } from '../lib/router'
import { buttonClass } from '../components/Button'
import { Clamp } from '../components/Clamp'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { SearchField } from '../components/SearchField'

const CONTRIBUTE_URL =
  'https://github.com/publieople/design-museum/issues/new?template=entry_request.yml'

function AliasRowLink({ row, locale, query }: { row: AliasRow; locale: Locale; query: string }) {
  const { entry } = row
  const hit = query.length > 0 && normalizeText(row.alias).includes(query)

  return (
    <Link
      to={entryPath(entry.slug)}
      className="row-link -mx-2 flex items-baseline justify-between gap-4 px-2 py-1.5 no-underline"
    >
      <Clamp className={`min-w-0 shrink font-semibold ${hit ? 'text-accent' : ''}`}>{row.alias}</Clamp>
      <Clamp className="min-w-0 shrink-[2] text-caption text-muted">
        {locale === 'en' ? entry.nameEn : entry.nameZh}
      </Clamp>
    </Link>
  )
}

/** 俗称总表：一本按展厅分章的词典，厅名漆在左边，吸顶跟着走。 */
export function AliasesPage() {
  const t = useT()
  const locale = useLocale()
  const [query, setQuery] = useState('')

  const allRows = useMemo(() => aliasRows(ENTRY_META), [])
  const rows = useMemo(() => filterAliases(allRows, query), [allRows, query])
  const groups = useMemo(() => groupRowsByHall(rows), [rows])
  const matchedEntries = useMemo(() => uniqueEntryCount(rows), [rows])
  const compactQuery = normalizeText(query)
  const hasQuery = compactQuery.length > 0

  return (
    <div className="page pb-20">
      <PageHeader
        title={t('titles.aliases')}
        lede={t('aliases.lede')}
        meta={t('aliases.count', { a: totalAliases(ENTRY_META), b: ENTRY_META.length })}
      />

      <div className="max-w-xl pb-12">
        <SearchField
          value={query}
          onChange={setQuery}
          label={t('aliases.search')}
          clearLabel={t('aliases.clear')}
        />
        <p className="mt-2 min-h-6 text-caption text-muted" aria-live="polite">
          {hasQuery
            ? `${t('aliases.count', { a: rows.length, b: matchedEntries })} · ${t('aliases.highlightHint')}`
            : null}
        </p>
      </div>

      {groups.length === 0 ? (
        <EmptyState
          title={t('aliases.empty')}
          action={
            <Link to="/browse" className={buttonClass({ size: 'sm' })}>
              {t('aliases.browseLink')}
            </Link>
          }
        />
      ) : (
        <div className="flex flex-col gap-14">
          {groups.map((group) => {
            const category = categoryOf(group.hall)
            return (
              <section
                key={group.hall}
                id={'hall-' + group.hall}
                data-hall={group.hall}
                className="grid scroll-mt-20 items-start gap-x-10 gap-y-4 lg:grid-cols-[16rem_minmax(0,1fr)]"
              >
                <div className="wall flex items-baseline justify-between gap-3 px-4 py-3 lg:sticky lg:top-20 lg:min-h-40 lg:flex-col">
                  <h2 className="text-h2">{locale === 'en' ? category.nameEn : category.nameZh}</h2>
                  <span className="text-caption">
                    {t('aliases.groupCount', { n: group.rows.length })}
                  </span>
                </div>
                <ul
                  className={`grid gap-x-12 sm:grid-cols-2 ${locale === 'en' ? '' : 'xl:grid-cols-3'}`}
                >
                  {group.rows.map((row) => (
                    <li key={row.entry.slug + ':' + row.alias} className="min-w-0">
                      <AliasRowLink row={row} locale={locale} query={compactQuery} />
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      )}

      <p className="pt-14">
        <a href={CONTRIBUTE_URL} target="_blank" rel="noreferrer" className="text-link">
          {t('aliases.contribute')}
        </a>
      </p>
    </div>
  )
}
