import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

/** 服务端没有布局可量：那里用 useEffect（不会执行），浏览器里用 useLayoutEffect（赶在绘制前量好，不闪一帧硬切） */
const useMeasureEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/**
 * 量出元素的内容有没有被裁掉：横向看 scrollWidth，纵向看 scrollHeight。
 * 返回 ref 与「此刻是否被裁」，尺寸或文字一变就重量。
 *
 * 渐隐收尾只在真的放不下时才加——CSS 自己判断不了这件事，
 * 无条件加遮罩会把每一条放得下的文字末尾也洗掉半截。
 */
export function useClamped<T extends HTMLElement>(axis: 'x' | 'y' = 'x') {
  const ref = useRef<T | null>(null)
  const [clamped, setClamped] = useState(false)

  const measure = useCallback(() => {
    const el = ref.current
    if (!el) return
    if (axis === 'y') {
      // 行高从计算样式量进 --clamp-line：多行截断按行高算高度，换了字号类也不会切在半行上
      const line = parseFloat(getComputedStyle(el).lineHeight)
      if (Number.isFinite(line)) {
        const value = `${line}px`
        if (el.style.getPropertyValue('--clamp-line') !== value) {
          el.style.setProperty('--clamp-line', value)
        }
      }
    }
    const over = axis === 'x' ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight
    const next = over > 1
    // 渐隐宽度跟着溢出量走（CSS 端 clamp 到 1ch–4ch）：只差一两个像素时不该把末尾两个字洗掉
    if (next) el.style.setProperty('--clamp-over', `${over}px`)
    setClamped((prev) => (prev === next ? prev : next))
  }, [axis])

  // 每次渲染都补量一次：切语言换了文字而盒子尺寸没变时，ResizeObserver 不会响
  useMeasureEffect(measure)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [measure])

  return [ref, clamped] as const
}
