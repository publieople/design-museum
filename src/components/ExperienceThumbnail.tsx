import { useCallback, useSyncExternalStore, type CSSProperties } from 'react'
import type { EntryMeta } from '../data/types'
import { useLocale } from '../i18n'
import { usePrefs } from '../lib/prefs'
import { useInView } from '../lib/viewport'
import { usePrefersReducedMotion } from '../lib/motion'
import { MotionThumbnail } from '../thumbnails/motion'
import { SurfaceThumbnail } from '../thumbnails/surface'
import { ApplicationThumbnail } from '../thumbnails/application'
import { thumbnailGroup } from '../thumbnails/registry'
import { hangsOnWall, resolveStage, wallStageFor, STAGE_STYLES, WALL_STYLE } from './stageStyles'
import '../thumbnails/thumbnail.css'

const visibilitySubscribers = new Set<() => void>()
const notifyVisibility = () => visibilitySubscribers.forEach(notify => notify())
function subscribeVisibility(notify: () => void) {
  if (visibilitySubscribers.size === 0) document.addEventListener('visibilitychange', notifyVisibility)
  visibilitySubscribers.add(notify)
  return () => {
    visibilitySubscribers.delete(notify)
    if (visibilitySubscribers.size === 0) document.removeEventListener('visibilitychange', notifyVisibility)
  }
}
const pageVisible = () => !document.hidden

/**
 * Small, stable, ornamental scene. It never mounts a full experience, has
 * no focusable controls, and never claims the wheel/pointer from the link.
 * First-screen scenes are rendered eagerly; distant artwork mounts only when
 * approached, reserving exact geometry. Only intersecting scenes animate.
 */
export function ExperienceThumbnail({entry, playing, replayKey = 0, variant = 'card', eager = true}: {
  entry: EntryMeta; playing?: boolean; replayKey?: number; eager?: boolean; variant?: 'card' | 'fill' | 'compare' | 'index'
}) {
  const locale = useLocale()
  const { dark, stage: stagePref, slow, loop } = usePrefs()
  const reduced = usePrefersReducedMotion()
  const { ref, inView } = useInView<HTMLDivElement>({ rootMargin: '0px', fallbackVisible: false })
  const { ref: nearRef, inView: approached } = useInView<HTMLDivElement>({ rootMargin: '360px', once: true })
  const hostRef = useCallback((node:HTMLDivElement|null)=>{ref.current=node;nearRef.current=node}, [ref,nearRef])
  const mounted = eager || approached
  const visible = useSyncExternalStore(subscribeVisibility, pageVisible, () => true)
  const wall = hangsOnWall(stagePref)
  const stage = wall ? wallStageFor(dark) : resolveStage(entry, stagePref)
  const style = wall ? WALL_STYLE : STAGE_STYLES[stage]
  const group = thumbnailGroup(entry.slug)
  const active = inView && (playing ?? loop) && visible && !reduced
  const props = {slug: entry.slug, active, replayKey, locale, stage, slowed: slow}
  return (
    <div ref={hostRef} className={`experience-thumbnail experience-thumbnail--${variant}`}
      data-thumbnail={entry.slug} data-mounted={String(mounted)} data-active={String(active)} data-stage={stage}
      data-slow={String(slow)} aria-hidden="true"
      style={{background: style.background, color:style.color,
        '--stage-ink':style.color,'--stage-muted':style.muted,'--stage-bg':style.base,
        '--thumb-speed':slow ? '3' : '1'} as CSSProperties}>
      {!mounted ? <span className="experience-thumbnail-placeholder"/> : group === 'motion' ? <MotionThumbnail {...props}/> :
        group === 'surface' ? <SurfaceThumbnail {...props}/> :
        group === 'application' ? <ApplicationThumbnail {...props}/> : null}
    </div>
  )
}
