import { useEffect, type CSSProperties, type ReactNode } from 'react'
import type { DemoShape, StageId } from '../data/types'
import { useT } from '../i18n'
import { usePrefs } from '../lib/prefs'
import { stageContentClass } from '../lib/loop'
import { STAGE_STYLES, WALL_STYLE } from './stageStyles'

interface DemoStageProps {
  stage: StageId
  onReplay: () => void
  children: ReactNode
  /** 直接挂在展厅墙上：不铺舞台背景，用墙面的颜色（祖先元素要有 data-hall） */
  wall?: boolean
  /** 墙上的缩略图：压紧内边距，固定 4:3 */
  compact?: boolean
  /** 这个演示该不该被循环定时器重挂载，由词条的 loop 策略决定 */
  loopable?: boolean
  /** 不看「循环重播」偏好、始终自动重播的间隔（首页展厅用） */
  autoReplayMs?: number
  /** 演示形态：决定舞台高度与缩略图策略（见 docs/ENTRY-SPEC.md 第 4 节） */
  shape?: DemoShape
  /** 缩略图定格：滚动 / 指针类只当一帧静态画面 */
  still?: boolean
  /** 舞台角标：词条详情里看不出效果时，告诉用户要自己动手 */
  hint?: 'stage.needsScroll' | 'stage.tapToTry' | null
  /** 外框已给定高时用它：内容高低不再改变窗口高度 */
  fill?: boolean
  className?: string
}

/** 循环重播的间隔：比大多数 demo 的动画总时长略长一点 */
const LOOP_INTERVAL_MS = 2600

export function DemoStage({
  stage,
  onReplay,
  children,
  wall = false,
  compact = false,
  shape = 'stage',
  still = false,
  loopable = true,
  autoReplayMs,
  hint = null,
  fill = false,
  className = '',
}: DemoStageProps) {
  const t = useT()
  const { loop } = usePrefs()
  const style = wall ? WALL_STYLE : STAGE_STYLES[stage]
  const interval = autoReplayMs ?? (loop ? LOOP_INTERVAL_MS : 0)

  // 循环重播靠递增 replayKey 让 demo 重新挂载，demo 侧不需要任何改动。
  // 但不是所有 demo 都适合被重置：进度条会瞬间弹回去、滚动类会跟用户打架、
  // 连续类本来就在动，由词条的 loop 策略说了算。
  useEffect(() => {
    if (!interval || !loopable) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(() => {
      if (!document.hidden) onReplay()
    }, interval)
    return () => window.clearInterval(timer)
  }, [interval, loopable, onReplay])

  const stageStyle = {
    background: style.background,
    color: style.color,
    '--stage-ink': style.color,
    '--stage-muted': style.muted,
    // demo 需要不透明底色时用它，见 StageStyle.base
    '--stage-bg': style.base,
  } as CSSProperties

  return (
    <div className={`relative overflow-hidden ${className}`} style={stageStyle}>
      {/* flex 而不是 grid：grid 的 justify-items:center 会让 w-full 的子元素按 max-content 收缩，
          卡片里的 demo 会挤成一条窄竖条。 */}
      <div
        className={`${stageContentClass(shape, compact, fill)}${still ? ' pointer-events-none select-none' : ''}`}
        aria-hidden={still || undefined}
      >
        {children}
      </div>

      {hint ? (
        <span className="pointer-events-none absolute bottom-2 left-2 rounded-[2px] bg-black/60 px-2 py-0.5 text-micro text-white">
          {t(hint)}
        </span>
      ) : null}
    </div>
  )
}
