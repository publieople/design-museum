import type { StageId } from '../data/types'
import type { Locale } from '../lib/prefs'

/** Lightweight, non-interactive representative scene, not the full exhibit. */
export interface ThumbnailProps {
  slug: string
  active: boolean
  replayKey: number
  locale: Locale
  stage: StageId
  slowed: boolean
}
