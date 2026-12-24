import type { CSSProperties } from 'react'
import type { DemoProps } from '../data/types'
import { ringStops } from '../data/palettes'
import { numberValue } from '../lib/controls'
import { usePrefersReducedMotion } from '../lib/motion'

function ringStyle(
  width: number,
  angle: number,
  hue: number,
  radius: number,
  animated: boolean,
): CSSProperties {
  // 色标公式和词条 prompt 共用一份，免得"看到的"和"复制出去的"对不上
  const [first, second, third] = ringStops(hue)
  return {
    border: `${width}px solid transparent`,
    borderRadius: radius,
    background: `linear-gradient(var(--dm-gb-surface), var(--dm-gb-surface)) padding-box, linear-gradient(calc(${angle}deg + var(--dm-gb-flow)), ${first}, ${second}, ${third}) border-box`,
    // 半透明的底会把整张卡压成灰扑扑的一层（"暗"的另一半原因），用舞台实底色混出真卡面
    '--dm-gb-surface': 'color-mix(in srgb, var(--stage-ink) 10%, var(--stage-bg, transparent))',
    '--dm-gb-flow': '0deg',
    // 每帧改自定义属性都要重算样式并重绘；一步 3°、每秒 20 步，细边上看不出区别，开销小得多
    animation: animated ? 'dm-visual-gb-flow 6s steps(120) infinite' : undefined,
  } as CSSProperties
}

export default function GradientBorderDemo({ values, replayKey, locale = 'zh' }: DemoProps) {
  const zh = locale !== 'en'
  const width = numberValue(values, 'width', 2)
  const angle = numberValue(values, 'angle', 135)
  const hue = numberValue(values, 'hue', 265)
  const radius = numberValue(values, 'radius', 14)
  const reduced = usePrefersReducedMotion()
  const animated = !reduced

  return (
    <div key={replayKey} className="w-full max-w-sm">
      <style>{`
        @property --dm-gb-flow {
          syntax: '<angle>';
          initial-value: 0deg;
          inherits: false;
        }
        @keyframes dm-visual-gb-flow {
          to { --dm-gb-flow: 360deg; }
        }
      `}</style>
      <div className="p-4" style={ringStyle(width, angle, hue, radius, animated)}>
        <p className="font-display text-sm font-semibold">{zh ? '渐变描边卡片' : 'Gradient border card'}</p>
        <p className="mt-1 text-[11px] leading-relaxed opacity-70">
          {zh ? '描边是 border-box 那层渐变背景，内部被 padding-box 的实底盖住，所以只剩一圈线。' : 'The border is the border-box gradient layer; the padding-box fill covers the middle, leaving only the ring.'}
        </p>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <span
          className="rounded-full px-3 py-1 tabular-nums text-[12px]"
          style={ringStyle(width, angle, hue, 999, animated)}
        >
          {zh ? '了解更多' : 'Learn more'}
        </span>
        <span className="tabular-nums text-[12px] opacity-60">{zh ? '同一个渐变，小元素也能用' : 'The same gradient works on small elements too'}</span>
      </div>
    </div>
  )
}
