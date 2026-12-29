import { useMemo, useRef } from 'react'
import type { EntryMeta } from '../data/types'
import { useLocale, useT } from '../i18n'
import { resolveMeta } from '../lib/localize'
import { Link } from '../lib/router'
import { markExhibit } from '../lib/viewTransition'
import { Clamp } from './Clamp'
import { ExperienceThumbnail } from './ExperienceThumbnail'
import { thumbHintKey } from '../lib/loop'

interface SpecimenPlateProps {
  entry: EntryMeta
  eager?: boolean
}

/**
 * 墙上的一件展品：展台里是活的演示，下面是名字和一句话说明。
 *
 * 自己带 data-hall，所以跨厅混排时也认得自己那盏灯。
 * 轻量缩影始终可辨，进视口才播放动画；悬停时灯亮起来，不位移。
 */
export function SpecimenPlate({ entry, eager = false }: SpecimenPlateProps) {
  const t = useT()
  const locale = useLocale()
  const nicheRef = useRef<HTMLDivElement | null>(null)

  const resolved = useMemo(() => resolveMeta(entry, locale), [entry, locale])

  const hint = thumbHintKey(entry)
  const title = locale === 'en' ? resolved.nameEn : resolved.nameZh
  const subtitle = locale === 'en' ? resolved.nameZh : resolved.nameEn

  return (
    <li
      data-hall={entry.category}
      data-slug={entry.slug}
      className="exhibit relative flex flex-col"
    >
      <div ref={nicheRef} className="niche">
        <ExperienceThumbnail entry={entry} eager={eager} />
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
