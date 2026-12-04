import type { ReactNode } from 'react'
import { STAGES, stageHint, stageLabel } from '../data/taxonomy'
import type { DemoShape, StageId } from '../data/types'
import { useLocale, useT } from '../i18n'
import { usePrefs } from '../lib/prefs'
import { Link } from '../lib/router'
import { Clamp } from './Clamp'
import { CopyButton } from './CopyButton'
import { DemoStage } from './DemoStage'
import { IconArrowUpRight, IconReplay } from './icons'

interface StageFrameProps {
  code: string
  title: string
  titleEn: string
  shape: DemoShape
  shapeLabel: string
  loopLabel: string
  /** 随参数实时生成的复制内容 */
  copyValue: string
  copyLabel: string
  copyToast?: string
  liveHref?: string
  stage: StageId
  onStageChange: (stage: StageId) => void
  onReplay: () => void
  loopable: boolean
  hint?: 'stage.needsScroll' | 'stage.tapToTry' | null
  children: ReactNode
}

/**
 * 详情页的演示窗口：顶栏放编号、名称与常驻的「复制给 AI」，
 * 舞台下方一排参数与重播，底栏给形态、循环与现场页入口。
 * 复制按钮跟着舞台粘性列一起停住，滚到参数工作台时也够得着。
 */
export function StageFrame({
  code,
  title,
  titleEn,
  shape,
  shapeLabel,
  loopLabel,
  copyValue,
  copyLabel,
  copyToast,
  liveHref,
  stage,
  onStageChange,
  onReplay,
  loopable,
  hint = null,
  children,
}: StageFrameProps) {
  const t = useT()
  const locale = useLocale()
  const { loop, slow, setPref } = usePrefs()

  const chip = (active: boolean) =>
    [
      'cursor-pointer rounded-full px-2.5 py-1 font-mono text-[10px] tracking-wide transition-colors',
      active ? 'bg-ink text-canvas' : 'text-ink-2 hover:text-accent',
    ].join(' ')

  // 展台是详情页的主件：墨线描边，控件与输出舱都退一档
  return (
    <div className="plate plate-key overflow-hidden">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-line px-3 py-2">
        <span className="stamp">{code}</span>
        <Clamp className="min-w-0 font-display text-[15px] font-semibold text-ink">{title}</Clamp>
        <Clamp className="hidden min-w-0 font-mono text-[10px] text-muted sm:inline">{titleEn}</Clamp>
        <CopyButton
          text={copyValue}
          label={copyLabel}
          toastMessage={copyToast}
          className="ml-auto"
          variant="primary"
          size="sm"
        />
      </div>

      <DemoStage
        flush
        chrome={false}
        stage={stage}
        shape={shape}
        loopable={loopable}
        hint={hint}
        onStageChange={onStageChange}
        onReplay={onReplay}
      >
        {children}
      </DemoStage>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line px-2 py-2">
        <div
          role="group"
          aria-label={t('entry.stageGroup')}
          className="flex overflow-hidden rounded-[10px] border border-line"
        >
          {STAGES.map((item) => (
            <button
              key={item.id}
              type="button"
              title={stageHint(item.id, locale)}
              aria-pressed={item.id === stage}
              onClick={() => onStageChange(item.id)}
              className={chip(item.id === stage)}
            >
              {stageLabel(item.id, locale)}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-0.5">
          <button type="button" aria-pressed={loop} onClick={() => setPref('loop', !loop)} className={chip(loop)}>
            {t('stage.loop')}
          </button>
          <button type="button" aria-pressed={slow} onClick={() => setPref('slow', !slow)} className={chip(slow)}>
            {t('stage.slow')}
          </button>
          <button
            type="button"
            onClick={onReplay}
            className="flex cursor-pointer items-center gap-1 rounded-full px-2 py-1 font-mono text-[10px] tracking-wide text-ink-2 transition-colors hover:text-accent"
          >
            <IconReplay size={12} />
            {t('stage.replay')}
          </button>
        </div>

        <Clamp className="ml-auto min-w-0 font-mono text-[10px] text-muted">
          {shapeLabel} · {loopLabel}
        </Clamp>

        {liveHref ? (
          <Link
            to={liveHref}
            className="inline-flex items-center gap-1 font-mono text-[10px] text-accent no-underline hover:underline"
          >
            {t('live.open')}
            <IconArrowUpRight size={12} />
          </Link>
        ) : null}
      </div>
    </div>
  )
}
