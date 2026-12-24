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
 * 墙上的一件展品：展台里是活的演示，下面是名字和一句话说明。
 *
 * 自己带 data-hall，所以跨厅混排时也认得自己那盏灯。
 * 进视口才挂 demo；悬停时灯亮起来，不位移。
 */
export function SpecimenPlate({ entry }: SpecimenPlateProps) {
  const t = useT()
  const locale = useLocale()
  const { stage: stagePref, dark } = usePrefs()
  const { ref, inView } = useInView<HTMLLIElement>({ rootMargin: '240px' })
  const nicheRef = useRef<HTMLDivElement | null>(null)
  const [replayKey, replay] = useReplayKey()

  const resolved = useMemo(() => resolveMeta(entry, locale), [entry, locale])
  const values = useMemo(() => entry.defaults, [entry])
  const wall = hangsOnWall(stagePref)
  const stage = wall ? wallStageFor(dark) : resolveStage(entry, stagePref)

  const hint = thumbHintKey(entry)
  const title = locale === 'en' ? resolved.nameEn : resolved.nameZh
  const subtitle = locale === 'en' ? resolved.nameZh : resolved.nameEn

  return (
    <li
      ref={ref}
      data-hall={entry.category}
      data-slug={entry.slug}
      className="exhibit relative flex flex-col"
    >
      <div ref={nicheRef} className="niche">
        {hasDemo(entry.slug) ? (
          <ErrorBoundary label={entry.slug} message={t('error.renderFailed')}>
            <DemoStage
              compact
              wall={wall}
              shape={entry.demo.shape}
              still={thumbnailIsStill(entry)}
              stage={stage}
              loopable={inView && shouldAutoLoop(entry)}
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
      </div>

      <div className="mt-3 flex flex-1 flex-col">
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
          <Clamp className="min-w-0 text-caption text-ink-2">{subtitle}</Clamp>
          {hint ? <span className="shrink-0 text-micro text-muted">{t(hint)}</span> : null}
        </div>
        <Clamp as="p" axis="y" lines={2} className="mt-1 text-[13px] leading-relaxed text-muted">
          {resolved.oneLiner}
        </Clamp>
      </div>
    </li>
  )
}
