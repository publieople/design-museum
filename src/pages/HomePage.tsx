import { useMemo, useState, type ReactNode } from 'react'
import { ENTRY_META } from '../data/meta'
import { CATEGORIES, categoryBlurb } from '../data/taxonomy'
import { useLocale, useT } from '../i18n'
import { resolveMeta } from '../lib/localize'
import { Link } from '../lib/router'
import { searchEntries } from '../lib/search'
import { Button } from '../components/Button'
import { ChapterEnd } from '../components/ChapterEnd'
import { Clamp } from '../components/Clamp'
import { EmptyState } from '../components/EmptyState'
import { HeroStage } from '../components/HeroStage'
import { SearchBox } from '../components/SearchBox'
import { SpecimenRail } from '../components/SpecimenRail'
import { StatBand } from '../components/StatBand'
import { IconArrowRight } from '../components/icons'

/** 正在展出的三件：按展厅动线手挑（质感 → 动效 → 布局），不跟首屏排序走 */
const FEATURED_SLUGS = ['frosted-glass', 'stagger', 'sticky-header']

const FEATURED = FEATURED_SLUGS.flatMap((slug) => {
  const entry = ENTRY_META.find((item) => item.slug === slug)
  return entry ? [entry] : []
})

/** 横滑带：手挑的三件打头，其余按编号补满一屏半，剩下的交给「浏览全部」 */
const RAIL = [
  ...FEATURED,
  ...ENTRY_META.filter((entry) => !FEATURED_SLUGS.includes(entry.slug)),
].slice(0, 12)

const TOOLS = [
  { to: '/reverse', title: 'nav.reverse', desc: 'home.reverseDesc' },
  { to: '/aliases', title: 'nav.aliases', desc: 'home.aliasDesc' },
  { to: '/feel', title: 'nav.feel', desc: 'home.feelDesc' },
  { to: '/cheatsheet', title: 'nav.cheatsheet', desc: 'home.sheetDesc' },
] as const

function SectionHead({
  index,
  title,
  action,
}: {
  index: string
  title: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 border-b border-line-strong pb-2">
      <h2 className="flex items-baseline gap-3 font-display text-h2 text-ink">
        <span aria-hidden="true" className="font-mono text-[11px] tracking-[0.08em] text-accent">
          {index}
        </span>
        {title}
      </h2>
      {action}
    </div>
  )
}

function MoreLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="group inline-flex items-center gap-1 font-mono text-[11px] text-muted no-underline transition-colors hover:text-accent"
    >
      {children}
      <IconArrowRight size={12} />
    </Link>
  )
}

export function HomePage() {
  const t = useT()
  const locale = useLocale()
  const [query, setQuery] = useState('')
  const hits = useMemo(
    () => (query ? searchEntries(ENTRY_META, query).slice(0, 8) : []),
    [query],
  )

  return (
    <div className="flex flex-col gap-24 pb-6">
      {/* 首屏两栏：左边把话说清楚（标题 / 导语 / 搜索），右边是真演示 */}
      <section className="grid gap-10 pt-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,34rem)] lg:items-start lg:gap-12">
        <div className="flex min-w-0 flex-col gap-6">
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-2">
            <p className="label-mono text-accent">{t('home.kicker')}</p>
            <p className="label-mono">{t('home.eyebrow', { n: ENTRY_META.length })}</p>
          </div>
          <h1 className="max-w-[22ch] font-display text-display text-ink">
            {t('home.h1a')}
            <br />
            {t('home.h1b')}
          </h1>
          <p className="max-w-[58ch] text-body text-ink-2">{t('home.lede')}</p>
        </div>

        <div className="max-w-3xl">
          <SearchBox value={query} onChange={setQuery} />
        </div>

        {query && hits.length > 0 ? (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-2">
              <p className="label-mono text-accent">{t('home.hits', { n: hits.length })}</p>
              <MoreLink to={'/browse?q=' + encodeURIComponent(query)}>
                {t('search.browseAll', { n: ENTRY_META.length })}
              </MoreLink>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {hits.map(({ entry }) => {
                const resolved = resolveMeta(entry, locale)
                return (
                  <li key={entry.slug}>
                    <Link
                      to={'/entry/' + entry.slug}
                      className="plate plate-interactive flex h-full flex-col gap-1.5 p-4 no-underline"
                    >
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="font-display text-h3 text-ink">
                          {locale === 'en' ? resolved.nameEn : resolved.nameZh}
                        </span>
                        <span className="stamp">{resolved.code}</span>
                      </span>
                      <span className="font-mono text-[11px] text-muted">
                        {locale === 'en' ? resolved.nameZh : resolved.nameEn}
                      </span>
                      <Clamp axis="y" className="text-caption text-muted">
                        {resolved.oneLiner}
                      </Clamp>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ) : null}

        {query && hits.length === 0 ? (
          <EmptyState
            title={t('home.noHits')}
            body={t('search.noResultsHint')}
            action={
              <Button variant="secondary" size="sm" onClick={() => setQuery('')}>
                {t('common.clear')}
              </Button>
            }
          />
        ) : null}

        </div>

        {/* 右栏展台：真演示自己换展品，搜到东西时让位给结果 */}
        <div className="min-w-0">{query ? null : <HeroStage />}</div>
      </section>

      {query ? null : (
        <>
          <section className="flex flex-col gap-2">
            <SectionHead
              index="01"
              title={t('home.nowShowing')}
              action={<MoreLink to="/browse">{t('home.browseAll', { n: ENTRY_META.length })}</MoreLink>}
            />
            <SpecimenRail entries={RAIL} total={ENTRY_META.length} />
            <ChapterEnd />
          </section>

          <StatBand />

          <section>
            <SectionHead index="02" title={t('home.hallsTitle')} />
            <ul className="flex flex-col border-t border-line">
              {CATEGORIES.map((category) => {
                const count = ENTRY_META.filter((entry) => entry.category === category.id).length
                return (
                  <li key={category.id} data-hall={category.id}>
                    <Link
                      to={'/browse?cat=' + category.id}
                      className="row-link group grid grid-cols-[1.5rem_minmax(0,1fr)_auto_1rem] items-baseline gap-x-4 gap-y-1 border-b border-line px-1 py-5 no-underline md:grid-cols-[1.5rem_minmax(0,13rem)_minmax(0,1fr)_auto_1rem]"
                    >
                      <span className="font-mono text-[11px] text-[var(--hall)]">{category.letter}</span>
                      <span className="flex flex-col gap-0.5">
                        <span className="font-display text-h3 leading-tight text-ink">
                          {locale === 'en' ? category.nameEn : category.nameZh}
                        </span>
                        <span className="font-mono text-[11px] text-muted">
                          {locale === 'en' ? category.nameZh : category.nameEn}
                        </span>
                      </span>
                      <span className="hidden max-w-[62ch] text-caption text-muted md:block">
                        {categoryBlurb(category.id, locale)}
                      </span>
                      <span className="whitespace-nowrap font-mono text-[11px] text-muted">
                        {t('home.unit', { n: count })}
                      </span>
                      <IconArrowRight
                        size={14}
                        className="text-muted transition-colors group-hover:text-accent"
                      />
                    </Link>
                  </li>
                )
              })}
            </ul>
            <ChapterEnd />
          </section>

          <section>
            <SectionHead
              index="03"
              title={t('home.toolsTitle')}
              action={<span className="font-mono text-[11px] text-muted">{t('home.toolsNote')}</span>}
            />
            {/* 工具章换成一张两栏的索引纸：格线代替卡片，跟展览章的纸片拉开区别 */}
            <ul className="grid border-t border-l border-line sm:grid-cols-2">
              {TOOLS.map((tool, index) => (
                <li key={tool.to} className="border-b border-r border-line">
                  <Link to={tool.to} className="group flex h-full flex-col gap-3 p-6 no-underline">
                    <span className="flex items-baseline justify-between font-mono text-[11px]">
                      <span className="text-accent" aria-hidden="true">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <IconArrowRight
                        size={14}
                        className="text-muted transition-transform duration-150 group-hover:translate-x-[3px] group-hover:text-accent"
                      />
                    </span>
                    <span className="font-display text-h3 leading-tight text-ink">
                      {t(tool.title)}
                    </span>
                    <span className="max-w-[42ch] text-caption text-muted">{t(tool.desc)}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <ChapterEnd />
          </section>

          <section>
            <SectionHead
              index="04"
              title={t('home.howTitle')}
              action={<MoreLink to="/about">{t('nav.about')}</MoreLink>}
            />
            <ol className="grid gap-8 border-t border-line pt-6 md:grid-cols-3">
              {[
                { title: t('home.step1Title'), body: t('home.step1Desc') },
                { title: t('home.step2Title'), body: t('home.step2Desc') },
                { title: t('home.step3Title'), body: t('home.step3Desc') },
              ].map((step, index) => (
                <li key={step.title} className="flex flex-col gap-2">
                  <span className="font-mono text-[11px] tracking-[0.08em] text-accent">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h3 className="font-display text-h3 text-ink">{step.title}</h3>
                  <p className="max-w-[36ch] text-caption text-muted">{step.body}</p>
                </li>
              ))}
            </ol>
            <p className="mt-6 max-w-[52ch] font-mono text-[11px] text-muted">{t('home.stepsNote')}</p>
          </section>

          <section className="border-t border-line-strong pt-4">
            <p className="label-mono mb-3">{t('home.categoriesRef')}</p>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-[11px]">
              {CATEGORIES.map((category) => (
                <li key={category.id}>
                  <Link
                    to={'/browse?cat=' + category.id}
                    className="text-muted no-underline transition-colors hover:text-accent"
                  >
                    <span className="text-ink">
                      {locale === 'en' ? category.nameEn : category.nameZh}
                    </span>
                    <span className="mx-1 opacity-50">/</span>
                    {locale === 'en' ? category.nameZh : category.nameEn}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  )
}
