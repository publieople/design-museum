import { describe, expect, it } from 'vitest'
import { archiveExperience, EXPERIENCE_SLUGS, hasExperience, standaloneExperience } from './experience'
import { findLiveDemo } from './live'
import { WORKBENCH_MODULES } from '../workbenches/registry'
import { LIVE_MODULES } from '../livedemos/registry'
import { findEntry } from './index'
describe('experience rollout', () => {
  it('enables precisely the implemented real live entries, without adding or renaming data', () => {
    expect(EXPERIENCE_SLUGS).toHaveLength(44)
    expect(new Set(EXPERIENCE_SLUGS).size).toBe(44)
    for (const slug of EXPERIENCE_SLUGS) {
      expect(findEntry(slug)).toBeTruthy()
      expect(LIVE_MODULES[slug] ?? WORKBENCH_MODULES[slug]).toBeTypeOf('function')
      expect(Boolean(findLiveDemo(slug))).toBe(Boolean(LIVE_MODULES[slug]))
      expect(hasExperience(slug)).toBe(true)
      expect(standaloneExperience('entry',slug,new URLSearchParams())).toBe(true)
      expect(standaloneExperience('entry',slug,new URLSearchParams('view=lab'))).toBe(false)
      if (findLiveDemo(slug)) expect(standaloneExperience('live',slug,new URLSearchParams())).toBe(true)
    }
    expect(Object.keys(WORKBENCH_MODULES)).toHaveLength(14)
    expect(Object.keys(LIVE_MODULES)).toHaveLength(30)
    expect(standaloneExperience('entry','stagger',new URLSearchParams())).toBe(true)
  })
  it('preserves explicit backdrop legacy entry shares without changing live routes',()=>{
    for(const slug of EXPERIENCE_SLUGS) {
      for(const stage of ['light','dark','accent','photo']) {
        const q=new URLSearchParams({stage})
        expect(archiveExperience(slug,q)).toBe(true)
        expect(standaloneExperience('entry',slug,q)).toBe(false)
        if(findLiveDemo(slug)) expect(standaloneExperience('live',slug,q)).toBe(true)
      }
      expect(standaloneExperience('entry',slug,new URLSearchParams('stage=rainbow'))).toBe(true)
      expect(standaloneExperience('entry',slug,new URLSearchParams('blur=24'))).toBe(true)
    }
  })
})
