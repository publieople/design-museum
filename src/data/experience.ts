/** Experience rollout registry. Each listed scene has completed a dedicated implementation.
 *  Metadata, canonical paths and catalogue schemas remain unchanged. */
export const EXPERIENCE_SLUGS = ['parallax', 'view-transitions', 'scroll-driven', 'command-palette', 'scroll-reveal', 'cursor-follower', 'scroll-progress', 'sticky-header', 'sticky-stack', 'scroll-snap', 'virtual-scrolling', 'fluid-type'] as const

export function hasExperience(slug: string | undefined): boolean {
  return Boolean(slug && (EXPERIENCE_SLUGS as readonly string[]).includes(slug))
}

export function standaloneExperience(head: string | undefined, slug: string | undefined, query: URLSearchParams): boolean {
  return Boolean(slug && (head === 'live' || (head === 'entry' && hasExperience(slug) && query.get('view') !== 'lab')))
}
