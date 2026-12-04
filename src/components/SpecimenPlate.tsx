import { useMemo } from 'react'
import type { EntryMeta } from '../data/types'
import { useLocale, useT } from '../i18n'
import { resolveMeta } from '../lib/localize'
import { shouldAutoLoop, thumbnailIsStill, thumbHintKey } from '../lib/loop'
import { usePrefs } from '../lib/prefs'
import { Link } from '../lib/router'
import { useReplayKey } from '../lib/replay'
import { useInView } from '../lib/viewport'
import { hasDemo } from '../demos/registry'
import { Clamp } from './Clamp'
import { DemoRunner } from './DemoRunner'
import { DemoStage } from './DemoStage'
import { ErrorBoundary } from './ErrorBoundary'
import { resolveStage } from './stageStyles'
import { IconArrowRight } from './icons'

export type SpecimenVariant = 'grid' | 'featured' | 'row'

interface SpecimenPlateProps {
  entry: EntryMeta
  variant?: SpecimenVariant
  /** 缩略演示：默认开启；不在视口里时只挂占位，不挂 demo */
  showDemo?: boolean
}

/**
 * 索引卡片：一张纸 = 一张图（活演示）+ 一段图注。
 * 缩略图出血到纸边，图注压在图下；编号是卡上唯一的大号元素，用展厅色；
 * mono 只留给英文名。hover 只把线换成半朱红，不位移——
 * 索引页一屏几十张，位移会变成视觉噪音。
 *
 * 图注里放不下的文字一律交给 Clamp 渐隐收尾，不写 truncate / line-clamp。
 */
export function SpecimenPlate({ entry, variant = 'grid', showDemo = true }: SpecimenPlateProps) {
  const t = useT()
  const locale = useLocale()
  const { stage: stagePref } = usePrefs()
  const { ref, inView } = useInView<HTMLLIElement>({ rootMargin: '240px' })
  const [replayKey, replay] = useReplayKey()

  const resolved = useMemo(() => resolveMeta(entry, locale), [entry, locale])
  const values = useMemo(() => entry.defaults, [entry])
  const stage = resolveStage(entry, stagePref)

  const title = locale === 'en' ? resolved.nameEn : resolved.nameZh
  const subtitle = locale === 'en' ? resolved.nameZh : resolved.nameEn
  const demo = showDemo && hasDemo(entry.slug)

  const stageNode = demo ? (
    <ErrorBoundary label={entry.slug} message={t('error.renderFailed')}>
      <DemoStage
        compact
        flush
        shape={entry.demo.shape}
        still={thumbnailIsStill(entry)}
        stage={stage}
        loopable={shouldAutoLoop(entry)}
        hint={thumbHintKey(entry)}
        onStageChange={() => {}}
        onReplay={replay}
        className={variant === 'row' ? 'h-full w-full' : ''}
      >
        {inView ? (
          <DemoRunner slug={entry.slug} values={values} stage={stage} replayKey={replayKey} fit />
        ) : null}
      </DemoStage>
    </ErrorBoundary>
  ) : (
    <div aria-hidden="true" className="aspect-[4/3] w-full bg-surface" />
  )

  if (variant === 'row') {
    return (
      <li
        ref={ref}
        data-hall={entry.category}
        className="plate plate-interactive group relative flex items-stretch gap-4 p-3"
      >
        <div className="relative hidden h-24 w-32 shrink-0 overflow-hidden rounded-[10px] border border-line sm:block">
          {stageNode}
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
          <span className="font-display text-[1.375rem] font-semibold leading-none tracking-[-0.03em] tabular-nums text-[var(--hall)]">
            {resolved.code}
          </span>
          <h3 className="font-display text-h3 leading-tight">
            <Link to={`/entry/${resolved.slug}`} className="text-link text-ink no-underline">
              {title}
              <span className="absolute inset-0" aria-hidden="true" />
            </Link>
          </h3>
          <Clamp as="p" className="text-caption text-muted">
            {resolved.oneLiner}
          </Clamp>
        </div>
        <div className="flex items-center pr-1 text-muted transition-colors group-hover:text-accent">
          <IconArrowRight size={18} />
        </div>
      </li>
    )
  }

  const featured = variant === 'featured'

  return (
    <li ref={ref} data-hall={entry.category} className="group relative flex h-full flex-col">
      <div className="plate plate-interactive flex h-full flex-col overflow-hidden">
        {stageNode}
        <div className="flex flex-1 flex-col gap-1.5 border-t border-line p-3.5">
          <div className="flex items-baseline justify-between gap-3">
            <span className="font-display text-[1.625rem] font-semibold leading-none tracking-[-0.03em] tabular-nums text-[var(--hall)]">
              {resolved.code}
            </span>
            {subtitle !== title ? (
              <Clamp className="min-w-0 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                {subtitle}
              </Clamp>
            ) : null}
          </div>
          <h3
            className={`font-display leading-tight text-ink ${featured ? 'text-h2' : 'text-h3'}`}
          >
            <Link to={`/entry/${resolved.slug}`} className="no-underline">
              {title}
              <span className="absolute inset-0" aria-hidden="true" />
            </Link>
          </h3>
          <Clamp as="p" axis="y" lines={featured ? 3 : 2} className="text-caption text-muted">
            {resolved.oneLiner}
          </Clamp>
        </div>
      </div>
    </li>
  )
}
