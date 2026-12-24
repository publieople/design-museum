import type { MouseEvent, ReactNode } from 'react'
import { STAGES, stageHint, stageLabel } from '../data/taxonomy'
import type { DemoShape, StageId } from '../data/types'
import { useLocale, useT } from '../i18n'
import { usePrefs } from '../lib/prefs'
import { Link } from '../lib/router'
import { DemoStage } from './DemoStage'
import { STAGE_STYLES } from './stageStyles'
import { IconArrowUpRight, IconReplay } from './icons'

interface StageFrameProps {
  shape: DemoShape
  stage: StageId
  /** 正直接放在展台的灯下 */
  wall: boolean
  /** 这件展品能不能不垫背景；不能时不给「墙面」这个选项 */
  canHang: boolean
  /** null = 交还给灯光（或展品默认背景） */
  onStageChange: (stage: StageId | null) => void
  onReplay: () => void
  loopable: boolean
  liveHref?: string
  hint?: 'stage.needsScroll' | 'stage.tapToTry' | null
  children: ReactNode
}

function toolClass(active: boolean): string {
  return `inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-[var(--radius-control)] px-3 text-caption no-underline transition-colors ${
    active ? 'bg-current/8 font-medium' : 'text-ink-2 hover:bg-current/6'
  }`
}

const WALL_SWATCH = 'linear-gradient(to bottom, var(--lamp), var(--niche) 90%)'

/** 图标跟着转一圈：展品要是正好停在终点，光点一下看不出按到了没有 */
function spinIcon(event: MouseEvent<HTMLButtonElement>) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  event.currentTarget
    .querySelector('svg')
    ?.animate({ rotate: ['0deg', '-360deg'] }, { duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
}

/** 详情页的展台：占满主画面，下面一条工具栏换背景、重播、循环、慢放。 */
export function StageFrame({
  shape,
  stage,
  wall,
  canHang,
  onStageChange,
  onReplay,
  loopable,
  liveHref,
  hint = null,
  children,
}: StageFrameProps) {
  const t = useT()
  const locale = useLocale()
  const { loop, slow, setPref } = usePrefs()

  const backdrops = [
    ...(canHang
      ? [{ id: null, label: t('stage.wall'), title: t('stage.wall'), fill: WALL_SWATCH }]
      : []),
    ...STAGES.map((item) => ({
      id: item.id,
      label: stageLabel(item.id, locale),
      title: `${stageLabel(item.id, locale)} · ${stageHint(item.id, locale)}`,
      fill: STAGE_STYLES[item.id].background,
    })),
  ]
  const current = wall ? null : stage

  return (
    <div className="min-w-0">
      <div className="niche exhibit-stage" data-lit={wall}>
        <DemoStage
          wall={wall}
          stage={stage}
          shape={shape}
          loopable={loopable}
          hint={hint}
          onReplay={onReplay}
          className="flex min-h-[22rem] flex-col justify-center lg:min-h-[max(26rem,min(calc(100svh-17.5rem),60vw))]"
        >
          {children}
        </DemoStage>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <div role="group" aria-label={t('entry.stageGroup')} className="flex items-center gap-1">
          {backdrops.map((item) => {
            const active = item.id === current
            return (
              <button
                key={item.id ?? 'wall'}
                type="button"
                title={item.title}
                aria-label={item.label}
                aria-pressed={active}
                onClick={() => onStageChange(item.id)}
                className={`flex size-9 cursor-pointer items-center justify-center rounded-full border-2 transition-colors ${
                  active ? 'border-ink' : 'border-transparent hover:border-line-strong'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="size-6 rounded-full border border-current/20"
                  style={{ background: item.fill }}
                />
              </button>
            )
          })}
          <span aria-hidden="true" className="ml-2 text-caption text-muted">
            {backdrops.find((item) => item.id === current)?.label}
          </span>
        </div>

        <div className="-mx-1 flex flex-wrap gap-0.5">
          <button
            type="button"
            onClick={(event) => {
              spinIcon(event)
              onReplay()
            }}
            className={toolClass(false)}
          >
            <IconReplay size={16} />
            {t('stage.replay')}
          </button>
          <button
            type="button"
            aria-pressed={loop}
            onClick={() => setPref('loop', !loop)}
            className={toolClass(loop)}
          >
            {t('stage.loop')}
          </button>
          <button
            type="button"
            aria-pressed={slow}
            onClick={() => setPref('slow', !slow)}
            className={toolClass(slow)}
          >
            {t('stage.slow')}
          </button>
          {liveHref ? (
            <Link to={liveHref} className={toolClass(false)}>
              {t('live.open')}
              <IconArrowUpRight size={16} />
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  )
}
