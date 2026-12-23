import { useMemo, useRef } from 'react'
import type { EntryMeta } from '../data/types'
import { useLocale, useT } from '../i18n'
import { resolveMeta } from '../lib/localize'
import { shouldAutoLoop, thumbnailIsStill, thumbHintKey } from '../lib/loop'
import { usePrefs } from '../lib/prefs'
import { Link } from '../lib/router'
import { useReplayKey } from '../lib/replay'
import { markExhibit } from '../lib/viewTransition'
import { useInView } from '../lib/viewport'
import { hasDemo } from '../demos/registry'
import { Clamp } from './Clamp'
import { DemoRunner } from './DemoRunner'
import { DemoStage } from './DemoStage'
import { ErrorBoundary } from './ErrorBoundary'
import { hangsOnWall, resolveStage, wallStageFor } from './stageStyles'

interface SpecimenPlateProps {
  entry: EntryMeta
}

/**
 * 墙上的一件展品：壁龛里是活的演示，下面贴一张白色展签。
 *
 * 自己带 data-hall，所以放在哪一厅的墙上、或者放在没有墙的混排结果里都成立。
 * 进视口才挂 demo；悬停时灯打亮壁龛，不位移。
 */
export function SpecimenPlate({ entry }: SpecimenPlateProps) {
  const t = useT()
  const locale = useLocale()
  const { stage: stagePref } = usePrefs()
  const { ref, inView } = useInView<HTMLLIElement>({ rootMargin: '240px' })
  const nicheRef = useRef<HTMLDivElement | null>(null)
  const [replayKey, replay] = useReplayKey()

  const resolved = useMemo(() => resolveMeta(entry, locale), [entry, locale])
  const values = useMemo(() => entry.defaults, [entry])
  const wall = hangsOnWall(entry, stagePref)
  const stage = wall ? wallStageFor(entry) : resolveStage(entry, stagePref)

  const hint = thumbHintKey(entry)
  const title = locale === 'en' ? resolved.nameEn : resolved.nameZh
  const subtitle = locale === 'en' ? resolved.nameZh : resolved.nameEn

  return (
    <li ref={ref} data-hall={entry.category} className="exhibit relative flex flex-col">
      <div ref={nicheRef} className="niche relative overflow-hidden">
        {hasDemo(entry.slug) ? (
          <ErrorBoundary label={entry.slug} message={t('error.renderFailed')}>
            <DemoStage
              compact
              wall={wall}
              shape={entry.demo.shape}
              still={thumbnailIsStill(entry)}
              stage={stage}
              loopable={shouldAutoLoop(entry)}
              onReplay={replay}
            >
              {inView ? (
                <DemoRunner slug={entry.slug} values={values} stage={stage} replayKey={replayKey} fit />
              ) : null}
            </DemoStage>
          </ErrorBoundary>
        ) : (
          <div aria-hidden="true" className="aspect-[4/3] w-full" />
        )}
        <span aria-hidden="true" className="stage-light" />
      </div>

      <div className="wall-label mt-3 flex w-[86%] flex-1 flex-col px-3.5 pb-3 pt-2.5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-h3">
            <Link
              to={`/entry/${resolved.slug}`}
              className="no-underline"
              onClick={(event) => {
                if (!event.metaKey && !event.ctrlKey && !event.shiftKey) markExhibit(nicheRef.current)
              }}
            >
              {title}
              <span className="absolute inset-0" aria-hidden="true" />
            </Link>
          </h3>
          <span className="stamp">{resolved.code}</span>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <Clamp className="min-w-0 text-caption font-medium text-ink-2">{subtitle}</Clamp>
          {hint ? <span className="shrink-0 text-micro text-muted">{t(hint)}</span> : null}
        </div>
        <Clamp as="p" axis="y" lines={2} className="mt-1 text-[13px] leading-relaxed text-muted">
          {resolved.oneLiner}
        </Clamp>
      </div>
    </li>
  )
}
