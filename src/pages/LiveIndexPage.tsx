import { LIVE_DEMOS, LIVE_GROUPS } from '../data/live'
import { ENTRY_META } from '../data/meta'
import { useLocale, useT } from '../i18n'
import { Link } from '../lib/router'
import { markExhibit } from '../lib/viewTransition'
import { liveDemoPath } from '../lib/routes'
import { IconArrowUpRight } from '../components/icons'
import { ExperienceThumbnail } from '../components/ExperienceThumbnail'
import { PageHeader } from '../components/PageHeader'

const META_BY_SLUG = new Map(ENTRY_META.map((entry) => [entry.slug, entry]))

/**
 * 现场演示索引（/live/）：按「为什么需要整页」分组。
 * 卡片只展示轻量缩影（而非嵌套整页现场），名字和说明保留真实现场入口。
 */
export function LiveIndexPage() {
  const t = useT()
  const locale = useLocale()

  return (
    <div className="page pb-20">
      <PageHeader
        title={t('titles.live')}
        lede={t('live.lede')}
        meta={t('live.count', { n: LIVE_DEMOS.length })}
      />

      <div className="flex flex-col gap-14">
        {LIVE_GROUPS.map((group,groupIndex) => {
          const rows = LIVE_DEMOS.filter((demo) => demo.group === group.id)
          if (rows.length === 0) return null
          return (
            <section key={group.id} className="flex flex-col gap-5">
              <h2 className="text-h2">{t(group.titleKey)}</h2>
              <ul className="grid gap-1.5 sm:grid-cols-2 xl:grid-cols-3">
                {rows.map((demo,index) => {
                  const meta = META_BY_SLUG.get(demo.slug)
                  if (!meta) return null
                  return (
                    <li key={demo.slug} data-hall={meta.category} data-slug={meta.slug} className="exhibit">
                      <Link
                        to={liveDemoPath(demo.slug)}
                        onClick={(event) => {
                          if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) markExhibit(event.currentTarget.querySelector<HTMLElement>('.niche'))
                        }}
                        className="wall group flex h-full min-h-56 flex-col justify-between gap-6 p-6 no-underline"
                      >
                        <span className="flex items-start justify-between gap-4">
                          <h3 className="text-h2 decoration-2 underline-offset-[0.2em] group-hover:underline">
                            {locale === 'en' ? meta.nameEn : meta.nameZh}
                          </h3>
                          <IconArrowUpRight
                            size={24}
                            className="shrink-0 transition-transform duration-200 group-hover:-translate-y-1 group-hover:translate-x-1"
                          />
                        </span>
                        <div className="niche"><ExperienceThumbnail entry={meta} variant="index" eager={groupIndex===0 && index<3} /></div>
                        <span className="text-caption">{t(demo.noteKey)}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>
    </div>
  )
}
