import type { ReactElement } from 'react'
import { NotFound } from '../components/NotFound'
import type { PageComponents } from '../pages/routeModules'

const PAGE_KEYS: Record<string, keyof PageComponents> = {
  browse: 'browse',
  entry: 'entry',
  feel: 'feel',
  cheatsheet: 'cheatsheet',
  about: 'about',
  reverse: 'reverse',
  aliases: 'aliases',
  compare: 'compare',
}

/**
 * 「路径 → 页面」的唯一映射：浏览器端（App.tsx）、预取（lib/pages.ts）与预渲染脚本共用它，
 * 免得几边的路由表各写一份然后慢慢长歪。返回 null 表示未知路由。
 *
 * devOnly 为真表示调试台在当前构建里不存在，它算未知路由。
 */
export function pageKeyFor(
  head: string | undefined,
  param: string | undefined,
  devOnly: boolean,
): keyof PageComponents | null {
  if (head === undefined) return 'home'
  if (head === 'live') return param ? 'liveDetail' : 'liveIndex'
  if (head === 'debug') return devOnly ? null : 'debug'
  return Object.hasOwn(PAGE_KEYS, head) ? (PAGE_KEYS[head] ?? null) : null
}

export function pageFor(
  head: string | undefined,
  param: string | undefined,
  pages: PageComponents,
  devOnly: boolean,
): ReactElement {
  const key = pageKeyFor(head, param, devOnly)
  if (!key) return <NotFound />
  const Page = pages[key]
  if (key === 'entry' || key === 'liveDetail') return <Page key={param} slug={param} />
  return <Page />
}
