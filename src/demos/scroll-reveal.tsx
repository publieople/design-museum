import { useEffect, useRef, useState } from 'react'
import type { DemoProps } from '../data/types'
import { numberValue } from '../lib/controls'
import { usePrefersReducedMotion } from '../lib/motion'
import { pick } from '../i18n/pick'

const PARAGRAPHS = Array.from({ length: 12 }, (_, index) => index + 1)

const T = {
  blurb: {
    zh: '内容先藏起来，滚进视口才淡入上移。往下滑试试。',
    en: 'Content starts hidden and fades up once it scrolls into view. Scroll down to try it.',
  },
  aria: { zh: '可滚动的滚动揭示演示', en: 'Scrollable scroll reveal demo' },
  hint: { zh: '↓ 在这个框里滚动', en: '↓ Scroll inside this box' },
  reduced: { zh: '已减少动效：内容直接显示', en: 'Reduced motion: content shows immediately' },
} as const

function supported(): boolean {
  return typeof window !== 'undefined' && typeof window.IntersectionObserver === 'function'
}

export default function ScrollRevealDemo({ values, replayKey, locale = 'zh' }: DemoProps) {
  const zh = locale !== 'en'
  const distance = numberValue(values, 'distance', 24)
  const duration = numberValue(values, 'duration', 550)
  const threshold = numberValue(values, 'threshold', 20)
  const delay = numberValue(values, 'delay', 60)
  const reduced = usePrefersReducedMotion()

  const containerRef = useRef<HTMLDivElement | null>(null)
  const itemRefs = useRef<(HTMLParagraphElement | null)[]>([])
  const [revealed, setRevealed] = useState<boolean[]>(() => PARAGRAPHS.map(() => !supported()))
  const [seen, setSeen] = useState(0)
  const animated = !reduced && supported()

  useEffect(() => {
    const nodes = itemRefs.current
    if (!animated) {
      // 降级/减少动态：一次性把所有段落标成已揭示
      // oxlint-disable-next-line react/set-state-in-effect
      setRevealed(PARAGRAPHS.map(() => true))
      // oxlint-disable-next-line react/set-state-in-effect
      setSeen(PARAGRAPHS.length)
      return
    }
    // 重播键驱动的归位：动画从零开始
    // oxlint-disable-next-line react/set-state-in-effect
    setRevealed(PARAGRAPHS.map(() => false))
    // oxlint-disable-next-line react/set-state-in-effect
    setSeen(0)
    const ratio = Math.min(0.9, Math.max(0.05, threshold / 100))
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const index = nodes.indexOf(entry.target as HTMLParagraphElement)
          if (index < 0) continue
          observer.unobserve(entry.target)
          setRevealed((prev) => {
            if (prev[index]) return prev
            const next = prev.slice()
            next[index] = true
            setSeen(next.filter(Boolean).length)
            return next
          })
        }
      },
      { root: containerRef.current, threshold: ratio, rootMargin: '0px 0px -8% 0px' },
    )
    for (const node of nodes) {
      if (node) observer.observe(node)
    }
    return () => observer.disconnect()
  }, [animated, threshold, replayKey])

  const timing = (position: number) =>
    'opacity ' +
    duration +
    'ms cubic-bezier(0.22, 1, 0.36, 1) ' +
    position * delay +
    'ms, transform ' +
    duration +
    'ms cubic-bezier(0.22, 1, 0.36, 1) ' +
    position * delay +
    'ms'

  const footer = reduced
    ? pick(T.reduced, locale)
    : zh
      ? `已出现 ${seen}/${PARAGRAPHS.length} · 阈值 ${threshold}% · 位移 ${distance}px`
      : `Revealed ${seen}/${PARAGRAPHS.length} · Threshold ${threshold}% · Travel ${distance}px`

  return (
    <div className="w-full max-w-xs">
      <p className="tabular-nums text-[12px] tracking-widest opacity-60">scroll reveal</p>
      <p className="mt-0.5 text-[11px] opacity-70">
        {pick(T.blurb, locale)}
      </p>

      <div
        ref={containerRef}
        className="mt-3 h-56 overflow-y-auto overscroll-contain rounded-lg p-3"
        style={{
          background: 'color-mix(in srgb, var(--stage-ink) 6%, transparent)',
          border: '1px solid color-mix(in srgb, var(--stage-ink) 14%, transparent)',
        }}
        tabIndex={0}
        aria-label={pick(T.aria, locale)}
      >
        <p className="mb-3 tabular-nums text-[12px] opacity-60">{pick(T.hint, locale)}</p>
        <ul className="flex flex-col gap-2">
          {PARAGRAPHS.map((index, position) => (
            <li key={index}>
              <p
                ref={(node) => {
                  itemRefs.current[position] = node
                }}
                className="rounded-md border px-2.5 py-2 text-[11px] leading-relaxed"
                style={{
                  borderColor: 'color-mix(in srgb, var(--stage-ink) 16%, transparent)',
                  opacity: revealed[position] ? 1 : 0,
                  transform: revealed[position] ? 'translateY(0)' : 'translateY(' + distance + 'px)',
                  transition: animated ? timing(position) : 'none',
                }}
              >
                <span className="tabular-nums text-[12px] opacity-50">0{position + 1}</span>
                <span className="ml-2">
                  {zh ? `第 ${index} 段内容，滚动到这里才会出现。` : `Paragraph ${index}, revealed when it scrolls into view.`}
                </span>
              </p>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-2 tabular-nums text-[12px] opacity-60">
        {footer}
      </p>
    </div>
  )
}
