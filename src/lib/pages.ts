import { isDemoReady, preloadDemo } from '../demos/registry'
import { hasExperience, standaloneExperience } from '../data/experience'
import { liveDemoLoader } from '../livedemos/registry'
import { experienceComponent } from './experienceLoader'
import { ROUTE_MODULES, type PageComponents } from '../pages/routeModules'
import { pageKeyFor } from './pageFor'
import { preloadable, type Preloadable } from './preloadable'
import { parseRoute } from './router'

type PageProps = { slug?: string }

// 路由级分包：首页不该把速查表、冒烟页连同全部 demo 一起下载。
// 加载器表只有一份（src/pages/routeModules.ts），预渲染脚本用的是同一份。
export const PAGES = {
  home: preloadable<PageProps>(ROUTE_MODULES.home),
  browse: preloadable<PageProps>(ROUTE_MODULES.browse),
  entry: preloadable<PageProps>(ROUTE_MODULES.entry),
  feel: preloadable<PageProps>(ROUTE_MODULES.feel),
  cheatsheet: preloadable<PageProps>(ROUTE_MODULES.cheatsheet),
  about: preloadable<PageProps>(ROUTE_MODULES.about),
  reverse: preloadable<PageProps>(ROUTE_MODULES.reverse),
  aliases: preloadable<PageProps>(ROUTE_MODULES.aliases),
  compare: preloadable<PageProps>(ROUTE_MODULES.compare),
  liveIndex: preloadable<PageProps>(ROUTE_MODULES.liveIndex),
  liveDetail: preloadable<PageProps>(ROUTE_MODULES.liveDetail),
  debug: preloadable<PageProps>(ROUTE_MODULES.debug),
} satisfies PageComponents & Record<string, Preloadable<PageProps>>

/** 提前下载某个地址要用的代码；已经齐了就返回 null，调用方可以立刻切过去 */
export function preloadRoute(target: string): Promise<void> | null {
  const route = parseRoute(target)
  const [head, param] = route.segments
  const key = pageKeyFor(head, param, !import.meta.env.DEV)
  if (!key) return null

  const jobs: Promise<void>[] = []
  if (!PAGES[key].isReady()) jobs.push(PAGES[key].preload())
  const canonical = param && hasExperience(param) && (
    (key === 'entry' && standaloneExperience(head,param,route.query))
      || (key === 'liveDetail' && liveDemoLoader(param))
  )
  if (canonical && param) {
    const scene = experienceComponent(param)
    if (scene && !scene.isReady()) jobs.push(scene.preload())
  } else if (key === 'entry' && param && !isDemoReady(param)) {
    jobs.push(preloadDemo(param))
  }
  return jobs.length > 0 ? Promise.all(jobs).then(() => undefined) : null
}
