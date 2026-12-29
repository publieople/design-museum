import type { LiveDemoComponent } from '../livedemos/registry'
/** Workbench experiences are canonical entry surfaces only: they do not imply a
 * new /live/ URL or change the catalogue. */
export const WORKBENCH_MODULES: Record<string, () => Promise<{default:LiveDemoComponent}>> = {
  stagger: () => import('./stagger'),
  easing: () => import('./easing'),
  spring: () => import('./spring'),
  'hover-lift': () => import('./hover-lift'),
  'press-feedback': () => import('./press-feedback'),
  'magnetic-button': () => import('./magnetic-button'),
  'optimistic-ui': () => import('./optimistic-ui'),
  ripple: () => import('./ripple'),
  accordion: () => import('./accordion'),
  'gradient-border': () => import('./gradient-border'),
  'mask-fade': () => import('./mask-fade'),
  'text-balance': () => import('./text-balance'),
  'tabular-numbers': () => import('./tabular-numbers'),
  typewriter: () => import('./typewriter'),
}
