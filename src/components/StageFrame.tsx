import type { ReactNode } from 'react'
import { STAGES, stageHint, stageLabel } from '../data/taxonomy'
import type { DemoShape, StageId } from '../data/types'
import { useLocale, useT } from '../i18n'
import { usePrefs } from '../lib/prefs'
import { Link } from '../lib/router'
import { DemoStage } from './DemoStage'
import { IconArrowUpRight, IconReplay } from './icons'

interface StageFrameProps {
  shape: DemoShape
  stage: StageId
  /** 正直接挂在展厅墙上 */
  wall: boolean
  /** 这件展品能不能上墙；不能时不给「墙面」这个选项 */
  canHang: boolean
  /** null = 交还给墙面（或展品默认背景） */
  onStageChange: (stage: StageId | null) => void
  onReplay: () => void
  loopable: boolean
  liveHref?: string
  hint?: 'stage.needsScroll' | 'stage.tapToTry' | null
  children: ReactNode
}

function toolClass(active: boolean): string {
  return `inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 text-caption no-underline transition-colors ${
    active ? 'bg-wall-ink font-semibold text-wall' : 'hover:bg-current/14'
  }`
}

/** 详情页的展台：一个大壁龛，下面一排换背景、循环、慢放、重播。 */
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

  return (
    <div className="flex h-full min-w-0 flex-col">
      <DemoStage
        wall={wall}
        stage={stage}
        shape={shape}
        loopable={loopable}
        hint={hint}
        onReplay={onReplay}
        className="flex min-h-[22rem] flex-1 flex-col justify-center [view-transition-name:exhibit] lg:min-h-[31rem]"
      >
        {children}
      </DemoStage>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        <div role="group" aria-label={t('entry.stageGroup')} className="-ml-1 flex flex-wrap gap-0.5">
          {canHang ? (
            <button
              type="button"
              aria-pressed={wall}
              onClick={() => onStageChange(null)}
              className={toolClass(wall)}
            >
              {t('stage.wall')}
            </button>
          ) : null}
          {STAGES.map((item) => {
            const active = !wall && item.id === stage
            return (
              <button
                key={item.id}
                type="button"
                title={stageHint(item.id, locale)}
                aria-pressed={active}
                onClick={() => onStageChange(item.id)}
                className={toolClass(active)}
              >
                {stageLabel(item.id, locale)}
              </button>
            )
          })}
        </div>

        <div className="-mx-1 flex flex-wrap gap-0.5">
          <button type="button" onClick={onReplay} className={toolClass(false)}>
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
