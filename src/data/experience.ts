import { STAGES } from './taxonomy'

/** Experience rollout registry. Each listed scene has completed a dedicated implementation.
 *  Metadata, canonical paths and catalogue schemas remain unchanged. */
export const EXPERIENCE_SLUGS = ['parallax', 'view-transitions', 'scroll-driven', 'command-palette', 'scroll-reveal', 'cursor-follower', 'scroll-progress', 'sticky-header', 'sticky-stack', 'scroll-snap', 'virtual-scrolling', 'fluid-type', 'skeleton-shimmer', 'toast', 'marquee', 'mesh-gradient', 'grain-noise', 'spotlight-glow', 'aurora-gradient', 'gradient-text', 'char-reveal', 'variable-font', 'count-up', 'text-stroke', 'meteor-shower', 'bento-grid', 'frosted-glass', 'glassmorphism', 'dock-magnify', 'masonry', 'stagger', 'easing', 'spring', 'hover-lift', 'press-feedback', 'magnetic-button', 'optimistic-ui', 'ripple', 'accordion', 'gradient-border', 'mask-fade', 'text-balance', 'tabular-numbers', 'typewriter'] as const

export function hasExperience(slug: string | undefined): boolean {
  return Boolean(slug && (EXPERIENCE_SLUGS as readonly string[]).includes(slug))
}

/** Explicit backdrop parameters were issued by the original archive. Their
 * shared links must retain the original backdrop and controls. Invalid stage
 * values are ignored; /live routes are explicitly immersive. */
export function archiveExperience(slug: string | undefined, query: URLSearchParams): boolean {
  return hasExperience(slug) && (query.get('view') === 'lab' || STAGES.some(stage=>stage.id===query.get('stage')))
}

export function standaloneExperience(head: string | undefined, slug: string | undefined, query: URLSearchParams): boolean {
  return Boolean(slug && (head === 'live' || (head === 'entry' && hasExperience(slug) && !archiveExperience(slug,query))))
}
