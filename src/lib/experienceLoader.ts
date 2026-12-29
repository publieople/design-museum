import { liveDemoLoader, type LiveDemoProps } from '../livedemos/registry'
import { WORKBENCH_MODULES } from '../workbenches/registry'
import { preloadable, type Preloadable } from './preloadable'

const components = new Map<string, Preloadable<LiveDemoProps>>()

/** A single on-demand component per scene. Pointer intent and the actual
 * route use the same preload cache, so the new snapshot contains the scene,
 * never the miniature demonstration or an already-resolved lazy fallback. */
export function experienceComponent(slug: string): Preloadable<LiveDemoProps> | undefined {
  const existing = components.get(slug)
  if (existing) return existing
  const loader = liveDemoLoader(slug) ?? WORKBENCH_MODULES[slug]
  if (!loader) return undefined
  const component = preloadable(loader)
  components.set(slug, component)
  return component
}
