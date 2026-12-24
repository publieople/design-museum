/** 展品墙一排的总格数，和 global.css 里 .hang 的列数一致 */
export const HANG_COLUMNS = 24

export interface HangSlot {
  /** 占几格 */
  span: number
  /** 这一排共几件：件数少的排更高 */
  row: number
  /** 两列布局（平板）时独占一行 */
  wide: boolean
}

/** 每种件数两套宽窄，隔排换着用，竖缝才不会上下对齐 */
const SPANS: Record<number, [number[], number[]]> = {
  1: [[24], [24]],
  2: [
    [14, 10],
    [10, 14],
  ],
  3: [
    [10, 6, 8],
    [7, 10, 7],
  ],
  4: [
    [7, 5, 5, 7],
    [5, 7, 7, 5],
  ],
}

/** 四件一排、三件一排交替；不让最后一排只剩一件 */
function rowSizes(count: number): number[] {
  const sizes: number[] = []
  let left = count
  while (left > 0) {
    let size = Math.min(left, sizes.length % 2 === 0 ? 4 : 3)
    if (left === 4) size = 4
    else if (left - size === 1 && size > 2) size -= 1
    sizes.push(size)
    left -= size
  }
  return sizes
}

/** 给 count 件展品排位置，每一排都正好填满 */
export function hangSlots(count: number): HangSlot[] {
  const slots = rowSizes(count).flatMap((size, index) =>
    (SPANS[size]?.[index % 2] ?? []).map((span) => ({ span, row: size, wide: false })),
  )
  return slots.map((slot, index) => ({
    ...slot,
    // 平板上五件一组：一件独占一行，后面两行各两件；落单的最后一件也独占
    wide: index % 5 === 0 || (index === count - 1 && index % 5 % 2 === 1),
  }))
}
