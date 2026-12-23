import { ENTRY_META } from '../data/meta'
import { useLocale, useT } from '../i18n'
import { hallSummaries } from '../lib/indexData'
import { useEdgeFade } from '../lib/edgeFade'

const HALLS = hallSummaries(ENTRY_META)

interface HallTabsProps {
  /** 当前展厅 id，空串表示全部 */
  active: string
  onSelect: (value: string) => void
}

/** 选展厅：每个选项是一块刷了那面墙颜色的漆样。窄屏横滑。 */
export function HallTabs({ active, onSelect }: HallTabsProps) {
  const t = useT()
  const locale = useLocale()
  const ref = useEdgeFade<HTMLElement>('x')

  const items = [
    { id: '', name: t('browse.allHalls'), count: ENTRY_META.length },
    ...HALLS.map((hall) => ({
      id: hall.id as string,
      name: locale === 'en' ? hall.nameEn : hall.nameZh,
      count: hall.count,
    })),
  ]

  return (
    <nav
      ref={ref}
      aria-label={t('browse.railHint')}
      className="edge-fade-x -m-1 flex gap-1.5 overflow-x-auto p-1 [scrollbar-width:none]"
    >
      {items.map((item) => {
        const selected = active === item.id
        return (
          <button
            key={item.id || 'all'}
            type="button"
            data-hall={item.id || undefined}
            aria-current={selected ? 'page' : undefined}
            onClick={() => onSelect(item.id)}
            className={`flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-[var(--radius-control)] px-4 text-caption font-semibold ${
              item.id ? 'bg-wall text-wall-ink' : 'bg-ink text-canvas'
            } ${
              selected
                ? 'underline decoration-2 underline-offset-[0.35em]'
                : 'decoration-1 underline-offset-[0.35em] hover:underline'
            }`}
          >
            {item.name}
            <span className="font-normal tabular-nums">{item.count}</span>
          </button>
        )
      })}
    </nav>
  )
}
