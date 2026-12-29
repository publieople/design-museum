import { useEffect, useState } from 'react'
import { usePrefersReducedMotion } from './motion'

/** 弹层退场动画的时长，和 global.css 里 [data-state='closed'] 的动画一致 */
const EXIT_MS = 160

/**
 * 关掉之后多留一会儿，让弹层把退场动画播完再卸载。
 * 返回值决定渲不渲染；动画方向由调用方写的 data-state 决定。
 */
export function usePresence(open: boolean): boolean {
  const reduced = usePrefersReducedMotion()
  const [mounted, setMounted] = useState(open)
  if (open && !mounted) setMounted(true)

  useEffect(() => {
    if (open) return
    const timer = window.setTimeout(() => setMounted(false), reduced ? 0 : EXIT_MS)
    return () => window.clearTimeout(timer)
  }, [open, reduced])

  return open || (!reduced && mounted)
}
