import { describe, expect, it } from 'vitest'
import { EXPERIENCE_SLUGS, hasExperience, standaloneExperience } from './experience'
import { findLiveDemo } from './live'
import { LIVE_MODULES } from '../livedemos/registry'
import { findEntry } from './index'
describe('experience rollout', () => {
  it('enables precisely the implemented real live entries, without adding or renaming data', () => {
    expect(EXPERIENCE_SLUGS).toHaveLength(30)
    expect(new Set(EXPERIENCE_SLUGS).size).toBe(30)
    for (const slug of EXPERIENCE_SLUGS) {
      expect(findEntry(slug)).toBeTruthy()
      expect(findLiveDemo(slug)).toBeTruthy()
      expect(LIVE_MODULES[slug]).toBeTypeOf('function')
      expect(hasExperience(slug)).toBe(true)
      expect(standaloneExperience('entry',slug,new URLSearchParams())).toBe(true)
      expect(standaloneExperience('entry',slug,new URLSearchParams('view=lab'))).toBe(false)
      expect(standaloneExperience('live',slug,new URLSearchParams())).toBe(true)
    }
    expect(standaloneExperience('entry','stagger',new URLSearchParams())).toBe(false)
  })
})
