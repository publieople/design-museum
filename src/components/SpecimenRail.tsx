import type { EntryMeta } from '../data/types'
import { useT } from '../i18n'
import { Link } from '../lib/router'
import { IconArrowRight } from './icons'
import { SpecimenPlate } from './SpecimenPlate'

interface SpecimenRailProps {
  entries: readonly EntryMeta[]
  /** 末尾那张「浏览全部」卡片的数字 */
  total: number
}

/**
 * 出血横滑展品带：卡片宽于手机屏、窄于桌面主栏，滑到边界时下一张露出半截。
 * 用原生 overflow 滚动 + scroll-snap，不写一行拖拽逻辑——键盘 Tab 与触控板都能用。
 */
export function SpecimenRail({ entries, total }: SpecimenRailProps) {
  const t = useT()

  return (
    <div className="-mx-5 sm:-mx-8">
      <ul className="rail flex list-none items-stretch gap-5 overflow-x-auto px-5 pb-1 sm:px-8">
        {entries.map((entry) => (
          <li key={entry.slug} className="w-[min(78vw,19rem)] shrink-0 snap-start">
            <SpecimenPlate entry={entry} variant="grid" />
          </li>
        ))}

        <li className="w-[min(58vw,13rem)] shrink-0 snap-start">
          <Link
            to="/browse"
            className="plate plate-interactive group flex h-full flex-col justify-between gap-6 p-5 no-underline"
          >
            <span className="label-mono">{t('home.browseAll', { n: total })}</span>
            <span className="flex items-end justify-between gap-3">
              <span className="font-display text-h2 leading-tight text-ink">{t('nav.browse')}</span>
              <span className="text-muted transition-transform duration-150 group-hover:translate-x-[3px] group-hover:text-accent">
                <IconArrowRight size={18} />
              </span>
            </span>
          </Link>
        </li>
      </ul>
    </div>
  )
}
