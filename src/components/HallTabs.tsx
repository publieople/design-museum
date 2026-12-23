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

/** 选展厅：每间厅带着自己那盏灯的颜色，选中的底块在选项之间滑动。窄屏横滑。 */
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
      className="edge-fade-x -m-1 flex min-w-0 gap-0.5 overflow-x-auto p-1 [scrollbar-width:none]"
    >
      {items.map((item) => {
        const selected = active === item.id
        return (
          <button
            key={item.id || 'all'}
            type="button"
            data-hall={item.id || undefined}
            aria-current={selected ? 'true' : undefined}
            onClick={() => onSelect(item.id)}
            className={`relative isolate flex min-h-10 shrink-0 cursor-pointer items-center gap-2 rounded-[var(--radius-control)] px-3.5 text-caption transition-colors ${
              selected ? 'text-ink' : 'text-ink-2 hover:bg-current/6'
            }`}
          >
            {selected ? (
              <span
                aria-hidden="true"
                className="hall-pill absolute inset-0 -z-10 rounded-[inherit] bg-accent-soft"
              />
            ) : null}
            {item.id ? <span aria-hidden="true" className="lamp-dot" /> : null}
            <span className="font-medium">{item.name}</span>
            <span className="tabular-nums text-muted">{item.count}</span>
          </button>
        )
      })}
    </nav>
  )
}
