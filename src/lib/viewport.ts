import { useEffect, useRef, useState } from 'react'

/**
 * 只报告元素是否进入视口。卡片网格里几十个 demo 同时跑会掉帧，
 * 所以由调用方决定「不可见就不挂载」。
 */
export function useInView<T extends Element>(options: { rootMargin?: string; once?: boolean; fallbackVisible?: boolean } = {}) {
  const { rootMargin = '160px', once = false, fallbackVisible = true } = options
  const ref = useRef<T | null>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (typeof IntersectionObserver === 'undefined') {
      // 老浏览器没有 IntersectionObserver：一次挂载就当可见；effect 只在客户端跑，
      // 预渲染不受影响，也不会级联渲染。
      // oxlint-disable-next-line react/set-state-in-effect
      setInView(fallbackVisible)
      return
    }

    const observer = new IntersectionObserver(
      (records) => {
        for (const record of records) {
          setInView(record.isIntersecting)
          if (record.isIntersecting && once) observer.disconnect()
        }
      },
      { rootMargin },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [rootMargin, once, fallbackVisible])

  return { ref, inView }
}
