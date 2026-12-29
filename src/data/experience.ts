/** The rollout registry is deliberately small until the four prototypes are approved.
 *  Metadata, canonical paths and catalogue schemas remain unchanged. */
export const EXPERIENCE_SLUGS = ['parallax', 'view-transitions', 'scroll-driven', 'command-palette'] as const

export function hasExperience(slug: string | undefined): boolean {
  return Boolean(slug && (EXPERIENCE_SLUGS as readonly string[]).includes(slug))
}

export function standaloneExperience(head: string | undefined, slug: string | undefined, query: URLSearchParams): boolean {
  return Boolean(slug && (head === 'live' || (head === 'entry' && hasExperience(slug) && query.get('view') !== 'lab')))
}
