import { useLayoutEffect, useRef } from 'react'
import { ENTRY_META } from '../data/meta'
import { useLocale, useT } from '../i18n'
import { hallSummaries } from '../lib/indexData'
import { useEdgeFade } from '../lib/edgeFade'
import { usePrefersReducedMotion } from '../lib/motion'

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
  const pillRef = useRef<HTMLSpanElement | null>(null)
  const trackRef = useRef<HTMLDivElement | null>(null)
  const reduced = usePrefersReducedMotion()

  // A single persistent pill tracks the selected button, including after font,
  // locale and viewport changes. CSS interrupts from its current position.
  useLayoutEffect(() => {
    const track = trackRef.current
    const pill = pillRef.current
    const tab = track?.querySelector<HTMLElement>('button[aria-current="true"]')
    if (!track || !pill || !tab) return
    const measure = () => {
      pill.style.width = `${tab.offsetWidth}px`
      pill.style.transform = `translateX(${tab.offsetLeft}px)`
      track.dataset.ready = 'true'
    }
    measure()
    const scroller = ref.current
    if (scroller) {
      const trackBox = track.getBoundingClientRect()
      const tabBox = tab.getBoundingClientRect()
      const railBox = scroller.getBoundingClientRect()
      if (tabBox.left < railBox.left + 4 || tabBox.right > railBox.right - 4) {
        scroller.scrollTo({
          left: trackBox.left - railBox.left + scroller.scrollLeft + tab.offsetLeft
            - (scroller.clientWidth - tab.offsetWidth) / 2,
          behavior: reduced ? 'instant' : 'smooth',
        })
      }
    }
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
    observer?.observe(track)
    observer?.observe(tab)
    return () => observer?.disconnect()
  }, [active, locale, reduced, ref])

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
      className="edge-fade-x -m-1 min-w-0 overflow-x-auto p-1 [scrollbar-width:none]"
    >
      <div ref={trackRef} className="hall-rail relative isolate flex w-max min-w-full gap-0.5" data-reduced={reduced || undefined}>
        <span ref={pillRef} aria-hidden="true" className="hall-rail-pill pointer-events-none absolute inset-y-0 left-0 -z-10 rounded-[var(--radius-control)] bg-accent-soft" />
      {items.map((item) => {
        const selected = active === item.id
        return (
          <button
            key={item.id || 'all'}
            type="button"
            data-hall={item.id || undefined}
            aria-current={selected ? 'true' : undefined}
            onClick={() => onSelect(item.id)}
            className={`relative flex min-h-10 shrink-0 cursor-pointer items-center gap-2 rounded-[var(--radius-control)] px-3.5 text-caption transition-colors ${
              selected ? 'text-ink' : 'text-ink-2 hover:bg-current/6'
            }`}
          >
            {item.id ? <span aria-hidden="true" className="lamp-dot" /> : null}
            <span className="font-medium">{item.name}</span>
            <span className="tabular-nums text-muted">{item.count}</span>
          </button>
        )
      })}
      </div>
    </nav>
  )
}
