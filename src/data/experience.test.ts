import { describe, expect, it } from 'vitest'
import { EXPERIENCE_SLUGS, hasExperience, standaloneExperience } from './experience'
import { findLiveDemo } from './live'
import { LIVE_MODULES } from '../livedemos/registry'
import { findEntry } from './index'
describe('experience rollout', () => {
  it('enables precisely the implemented real live entries, without adding or renaming data', () => {
    expect(EXPERIENCE_SLUGS).toEqual(['parallax','view-transitions','scroll-driven','command-palette','scroll-reveal','cursor-follower','scroll-progress','sticky-header','sticky-stack','scroll-snap','virtual-scrolling','fluid-type'])
    for (const slug of EXPERIENCE_SLUGS) {
      expect(findEntry(slug)).toBeTruthy()
      expect(findLiveDemo(slug)).toBeTruthy()
      expect(LIVE_MODULES[slug]).toBeTypeOf('function')
      expect(hasExperience(slug)).toBe(true)
      expect(standaloneExperience('entry',slug,new URLSearchParams())).toBe(true)
      expect(standaloneExperience('entry',slug,new URLSearchParams('view=lab'))).toBe(false)
      expect(standaloneExperience('live',slug,new URLSearchParams())).toBe(true)
    }
    expect(standaloneExperience('entry','mesh-gradient',new URLSearchParams())).toBe(false)
  })
})
