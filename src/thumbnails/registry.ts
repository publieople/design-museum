export const MOTION_THUMBNAILS = ['parallax','cursor-follower','scroll-reveal','scroll-progress','scroll-driven','scroll-snap','sticky-header','sticky-stack','virtual-scrolling','hover-lift','magnetic-button','ripple','stagger','easing','spring'] as const
export const SURFACE_THUMBNAILS = ['aurora-gradient','mesh-gradient','grain-noise','spotlight-glow','meteor-shower','frosted-glass','glassmorphism','gradient-border','mask-fade','bento-grid','masonry','dock-magnify','marquee','press-feedback'] as const
export const APPLICATION_THUMBNAILS = ['view-transitions','command-palette','toast','skeleton-shimmer','optimistic-ui','accordion','fluid-type','gradient-text','char-reveal','variable-font','count-up','text-stroke','text-balance','tabular-numbers','typewriter'] as const
export const THUMBNAIL_SLUGS = [...MOTION_THUMBNAILS,...SURFACE_THUMBNAILS,...APPLICATION_THUMBNAILS]
export function thumbnailGroup(slug: string) {
  if ((MOTION_THUMBNAILS as readonly string[]).includes(slug)) return 'motion'
  if ((SURFACE_THUMBNAILS as readonly string[]).includes(slug)) return 'surface'
  if ((APPLICATION_THUMBNAILS as readonly string[]).includes(slug)) return 'application'
  return null
}
