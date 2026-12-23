import type { EntryMeta, StageId } from '../data/types'
import type { StagePref } from '../lib/prefs'

export interface StageStyle {
  background: string
  color: string
  muted: string
  /** 深色舞台需要给 demo 换一套前景色 */
  dark: boolean
  /**
   * 舞台背景的实底近似色（background 是多层渐变，没法直接拿来混色）。
   * demo 要一块不透明的底（进度条轨道、渐变描边的卡片面）时用它：
   * color-mix(in srgb, var(--stage-ink) 10%, var(--stage-bg, transparent))
   */
  base: string
}

/**
 * demo 舞台与界面主题刻意解耦：毛玻璃、发光这类效果在深色或彩色背景上才看得出来，
 * 界面的深浅色跟着系统走，但展品的背景由观众自己挑。
 */
export const STAGE_STYLES: Record<StageId, StageStyle> = {
  light: {
    background: '#f4f6f6',
    color: '#15181a',
    muted: 'rgba(21,24,26,0.62)',
    dark: false,
    base: '#f4f6f6',
  },
  dark: {
    background: '#15181a',
    color: '#f0f2f2',
    muted: 'rgba(240,242,242,0.66)',
    dark: true,
    base: '#15181a',
  },
  accent: {
    background: 'linear-gradient(135deg, #c9382a 0%, #7b2ff7 55%, #1f6feb 100%)',
    color: '#ffffff',
    muted: 'rgba(255,255,255,0.72)',
    dark: true,
    // 彩色舞台渐变的中点色
    base: '#7b2ff7',
  },
  photo: {
    background: `radial-gradient(120% 90% at 15% 18%, #ffd6a5 0%, transparent 55%),
      radial-gradient(100% 80% at 85% 12%, #9ad0ff 0%, transparent 52%),
      radial-gradient(90% 90% at 72% 88%, #ff9ecd 0%, transparent 55%),
      radial-gradient(80% 70% at 18% 92%, #b8f2d8 0%, transparent 60%),
      linear-gradient(140deg, #e8e4ff, #fff3e0)`,
    color: '#1b1b20',
    muted: 'rgba(27,27,32,0.6)',
    dark: false,
    base: '#f0eaf4',
  },
}

/**
 * 卡片缩略图默认用哪个舞台。质感类效果离开彩色/照片感背景就不成立，
 * 其余一律用浅色墙——深色舞台在深色界面里会和卡片糊成一片，读不出「展品框」。
 * 想看别的背景，详情页随时能切。
 */
export function preferredStageFor(entry: Pick<EntryMeta, 'category'>): StageId {
  return entry.category === 'visual' ? 'photo' : 'light'
}

/** 直接挂在展厅墙上：底色与前景都取自 data-hall 给的墙面变量 */
export const WALL_STYLE: StageStyle = {
  background: 'var(--niche)',
  color: 'var(--wall-ink)',
  muted: 'color-mix(in srgb, var(--wall-ink) 82%, transparent)',
  dark: true,
  base: 'var(--niche)',
}

/** 深色墙（配浅色字）的三间厅；藤黄与胭脂是浅墙 */
const DARK_WALLS = new Set(['motion', 'feedback', 'type'])

/**
 * 展品能不能不隔背景、直接上墙。
 * 质感类不行（毛玻璃后面得有东西可糊）；用户指定了展品背景时听用户的。
 */
export function hangsOnWall(entry: Pick<EntryMeta, 'category'>, pref: StagePref): boolean {
  return pref === 'auto' && entry.category !== 'visual'
}

/** 上墙时告诉 demo 自己站在深墙还是浅墙前：有些 demo 会据此挑卡片底色 */
export function wallStageFor(entry: Pick<EntryMeta, 'category'>): StageId {
  return DARK_WALLS.has(entry.category) ? 'dark' : 'light'
}

/**
 * 把用户的「展品背景」偏好解成实际舞台：
 * auto = 按展品类型挑；否则一律用用户选的背景，全馆统一。
 */
export function resolveStage(entry: Pick<EntryMeta, 'category'>, pref: StagePref): StageId {
  if (pref !== 'auto') return pref
  return preferredStageFor(entry)
}
