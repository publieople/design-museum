import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'

const useMeasureEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/**
 * 滚动容器的边缘渐隐：把「那一侧还藏着内容」写进 data-edge-start / data-edge-end，
 * CSS 据此只给有内容的那一侧加遮罩；滚到头时那一侧自动不淡，最后一张卡永远完整。
 *
 * 不占 React state：滚动时每帧都写 DOM，走 state 会让整棵树重渲染。
 */
export function useEdgeFade<T extends HTMLElement>(axis: 'x' | 'y' = 'x') {
  const ref = useRef<T | null>(null)
  const attached = useRef<T | null>(null)

  const measure = useCallback(() => {
    const el = ref.current
    if (!el) return
    const offset = axis === 'x' ? el.scrollLeft : el.scrollTop
    const size = axis === 'x' ? el.clientWidth : el.clientHeight
    const hidden = (axis === 'x' ? el.scrollWidth : el.scrollHeight) - size - offset
    const start = String(offset > 1)
    const end = String(hidden > 1)
    if (el.dataset.edgeStart !== start) el.dataset.edgeStart = start
    if (el.dataset.edgeEnd !== end) el.dataset.edgeEnd = end
  }, [axis])

  useMeasureEffect(measure)

  // 不给依赖数组：容器可能是条件渲染的（搜索对话框关着时不挂），挂上之后才订阅。
  // 同一个元素只订阅一次，避免每次渲染都重建 ResizeObserver。
  useEffect(() => {
    const el = ref.current
    if (!el || attached.current === el) return
    attached.current = el
    el.addEventListener('scroll', measure, { passive: true })
    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
    observer?.observe(el)
    // 内容变了（筛选、搜索结果）也会改 scrollWidth，观察第一个子元素
    if (observer && el.firstElementChild) observer.observe(el.firstElementChild)
    return () => {
      attached.current = null
      el.removeEventListener('scroll', measure)
      observer?.disconnect()
    }
  })

  return ref
}
