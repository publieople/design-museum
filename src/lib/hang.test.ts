import { describe, expect, it } from 'vitest'
import { HANG_COLUMNS, hangSlots } from './hang'

describe('展品墙排位', () => {
  const counts = Array.from({ length: 44 }, (_, index) => index + 1)

  it('每一排都正好填满', () => {
    for (const count of counts) {
      const slots = hangSlots(count)
      expect(slots, `${count} 件`).toHaveLength(count)
      let index = 0
      while (index < slots.length) {
        const size = slots[index]?.row ?? 0
        const width = slots.slice(index, index + size).reduce((sum, slot) => sum + slot.span, 0)
        expect(width, `${count} 件，第 ${index + 1} 件起的一排`).toBe(HANG_COLUMNS)
        index += size
      }
    }
  })

  it('两列布局也不留空位', () => {
    for (const count of counts) {
      const cells = hangSlots(count).reduce((sum, slot) => sum + (slot.wide ? 2 : 1), 0)
      expect(cells % 2, `${count} 件`).toBe(0)
    }
  })

  it('两件以上时，最后一排不会只剩一件', () => {
    for (const count of counts.slice(1)) {
      expect(hangSlots(count).at(-1)?.row, `${count} 件`).toBeGreaterThan(1)
    }
  })
})
