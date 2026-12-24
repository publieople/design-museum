import { useEffect, useRef } from 'react'
import type { DemoProps } from '../data/types'
import { boolValue, numberValue, stringValue } from '../lib/controls'
import { usePrefersReducedMotion } from '../lib/motion'

type Ease = (t: number) => number

const EASINGS: Record<string, Ease> = {
  linear: (t) => t,
  easeOutCubic: (t) => 1 - Math.pow(1 - t, 3),
  easeOutExpo: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
}

function formatCount(value: number, grouping: boolean): string {
  return grouping ? value.toLocaleString('en-US') : String(value)
}

export default function CountUpDemo({ values, stage, replayKey, locale = 'zh' }: DemoProps) {
  const zh = locale !== 'en'
  const target = numberValue(values, 'target', 12800)
  const duration = numberValue(values, 'duration', 1200)
  const easing = stringValue(values, 'easing', 'easeOutExpo')
  const grouping = boolValue(values, 'grouping', true)
  const reduced = usePrefersReducedMotion()
  const numberRef = useRef<HTMLParagraphElement | null>(null)

  // 每帧只改一个文本，直接写 DOM；走 state 会让整个组件每秒重渲染 60 次
  useEffect(() => {
    const node = numberRef.current
    if (!node) return
    const show = (value: number) => {
      const text = formatCount(Math.round(value), grouping)
      if (node.textContent !== text) node.textContent = text
    }
    // 减少动态时直接把终值放上去
    if (reduced) {
      show(target)
      return
    }
    const ease = EASINGS[easing] ?? EASINGS.easeOutExpo
    let frame = 0
    let start = 0
    const tick = (now: number) => {
      if (start === 0) start = now
      const t = Math.min(1, (now - start) / Math.max(1, duration))
      show(target * ease(t))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    show(0)
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, duration, easing, grouping, reduced, replayKey])

  const finalText = formatCount(target, grouping)

  return (
    <div data-stage={stage} className="flex w-full max-w-xs flex-col items-center gap-2">
      <p className="tabular-nums text-[12px] tracking-widest opacity-60">{zh ? '本月活跃用户' : 'Monthly active users'}</p>
      <p
        ref={numberRef}
        className="font-display text-4xl font-semibold"
        style={{ fontVariantNumeric: 'tabular-nums', minWidth: '6ch', textAlign: 'center', color: 'var(--stage-ink)' }}
      >
        0
      </p>
      <p className="text-[11px] opacity-70">
        {zh
          ? '0 → ' + finalText + '，' + duration + 'ms / ' + easing
          : '0 → ' + finalText + ', ' + duration + 'ms / ' + easing}
      </p>
    </div>
  )
}
