import { ENTRY_META } from '../data/meta'
import { CATEGORIES, TAGS } from '../data/taxonomy'
import { useT, type StringKey } from '../i18n'

/** 俗称总数：每条词条的口语别名相加。数字随词条走，不手写。 */
const ALIAS_COUNT = ENTRY_META.reduce((sum, entry) => sum + entry.aliases.length, 0)

const STATS: { key: StringKey; value: number }[] = [
  { key: 'home.statEntries', value: ENTRY_META.length },
  { key: 'home.statHalls', value: CATEGORIES.length },
  { key: 'home.statAliases', value: ALIAS_COUNT },
  { key: 'home.statTags', value: TAGS.length },
]

/**
 * 统计条：四组大数字 + mono 标签。
 * 数字全部在模块加载时从词条数据算出来——加一件标本，这里自动跟着变。
 */
export function StatBand() {
  const t = useT()

  return (
    <section aria-labelledby="home-stats" className="flex flex-col gap-5 border-y border-line-strong py-7">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="home-stats" className="label-mono text-accent">
          {t('home.statTitle')}
        </h2>
        <p className="max-w-[42ch] font-mono text-[11px] text-muted">{t('home.statNote')}</p>
      </div>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4">
        {STATS.map((stat) => (
          <div key={stat.key} className="flex flex-col gap-1 sm:border-l sm:border-line sm:pl-4 sm:first:border-l-0 sm:first:pl-0">
            <dd className="stat-num font-display text-[clamp(2.4rem,4.6vw,3.6rem)] font-semibold text-ink">
              {stat.value}
            </dd>
            <dt className="label-mono">{t(stat.key)}</dt>
          </div>
        ))}
      </dl>
    </section>
  )
}
