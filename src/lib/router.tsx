import {
  useCallback,
  useMemo,
  useSyncExternalStore,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { hasExperience } from '../data/experience'
import { ROUTE_EVENT, hrefFor, splitTarget, stripBase } from './routes'
import { keepExhibitFor, markReturningExhibit, withRouteTransition } from './viewTransition'

export interface Route {
  /** 不含 query 的路径，如 "/entry/frosted-glass" */
  path: string
  /** 路径分段，如 ["entry", "frosted-glass"] */
  segments: string[]
  /** ?stage=dark&blur=12 */
  query: URLSearchParams
}

/** 预渲染（Node 里没有 location）时的当前地址，由 setServerRoute 写入 */
let serverPath = '/'

/** 预渲染脚本在 renderToStaticMarkup 之前调它，让 useRoute 拿到正在渲染的那条路径 */
export function setServerRoute(path: string) {
  serverPath = path
}

/**
 * 当前地址的站点内部形态，如 "/entry/frosted-glass?blur=24"。
 * 老链接（#/entry/...）优先认 hash，因为浏览器的 hash 不会随 pushState 变化——
 * 只有页面确实是从 hash 进来的那一次才会命中。
 */
function currentTarget(): string {
  if (typeof window === 'undefined') return serverPath
  const { hash, pathname, search } = window.location
  if (hash.startsWith('#/')) return hash.slice(1) || '/'
  return `${stripBase(pathname)}${search}`
}

// 前进/后退的 popstate 由 startRouter 统一接，转成同一个广播，这样后退也能播转场
function subscribe(onChange: () => void) {
  window.addEventListener(ROUTE_EVENT, onChange)
  return () => window.removeEventListener(ROUTE_EVENT, onChange)
}

export function parseRoute(target: string): Route {
  const { path, query } = splitTarget(target)
  return {
    path,
    segments: path.split('/').filter(Boolean),
    query: new URLSearchParams(query),
  }
}

export function useRoute(): Route {
  const target = useSyncExternalStore(subscribe, currentTarget, () => serverPath)
  return useMemo(() => parseRoute(target), [target])
}

/** 两次地址的「路径」是否不同（query 不算） */
/** A workbench/experience switch changes the rendered surface, unlike parameter edits. */
export function routeSurface(route: Route): string {
  const [head, slug] = route.segments
  return head === 'entry' && hasExperience(slug) && route.query.get('view') === 'lab' ? `${route.path}?view=lab` : route.path
}

export function isPathChange(from: string, to: string): boolean {
  return routeSurface(parseRoute(from)) !== routeSurface(parseRoute(to))
}

type RoutePreloader = (target: string) => Promise<void> | null

let preloadRoute: RoutePreloader = () => null

/** 由 main.tsx 注入：路由器自己不认识页面，免得和页面模块循环引用 */
export function setRoutePreloader(preloader: RoutePreloader) {
  preloadRoute = preloader
}

/** 下载太慢时不再等，直接切过去看骨架 */
const PRELOAD_PATIENCE_MS = 1200

/** 每次换页领一个号，等下载期间用户又点了别处，旧的那次就作废 */
let turn = 0

function afterPreload(target: string, go: (ticket: number) => void) {
  turn += 1
  const mine = turn
  const waiting = preloadRoute(target)
  if (!waiting) {
    go(mine)
    return
  }
  const patience = new Promise<void>((resolve) => {
    window.setTimeout(resolve, PRELOAD_PATIENCE_MS)
  })
  void Promise.race([waiting, patience]).then(() => {
    if (mine === turn) go(mine)
  })
}

export function navigate(to: string, options: { replace?: boolean } = {}) {
  const href = hrefFor(to)
  const [head, slug] = parseRoute(to).segments
  keepExhibitFor(head === 'entry' ? slug : undefined)
  // 只有路径真的变了才播转场：同一个页面里改 query（筛选项、参数）不播
  if (isPathChange(currentTarget(), to)) {
    afterPreload(to, (ticket) => {
      withRouteTransition(() => {
        if (ticket !== turn) return
        arrivalScroll = 0
        commit(href, options)
      })
    })
    return
  }
  turn += 1
  commit(href, options)
}

function commit(href: string, options: { replace?: boolean }) {
  if (options.replace) {
    window.history.replaceState(window.history.state, '', href)
  } else {
    scrollByKey.set(shownKey, window.scrollY)
    window.history.pushState({ key: `${Date.now()}-${Math.random()}` }, '', href)
  }
  broadcast()
}

/** pushState/replaceState 不发事件，手动广播一次让订阅者同步 */
function broadcast() {
  shownPath = routeSurface(parseRoute(currentTarget()))
  shownKey = historyKey()
  window.dispatchEvent(new Event(ROUTE_EVENT))
}

/** 每条历史记录离开时滚到了哪里，后退时还回去 */
const scrollByKey = new Map<string, number>()
let shownKey = ''
let shownPath = ''
let arrivalScroll: number | null = null

function historyKey(): string {
  const state = window.history.state as { key?: string } | null
  return state?.key ?? ''
}

/** 新页面该滚到哪；null 表示别动（首次打开、同页改参数） */
export function takeArrivalScroll(): number | null {
  const top = arrivalScroll
  arrivalScroll = null
  return top
}

function onPopState(event: PopStateEvent) {
  const target = currentTarget()
  const path = routeSurface(parseRoute(target))
  if (path === shownPath) {
    turn += 1
    broadcast()
    return
  }
  scrollByKey.set(shownKey, window.scrollY)
  const [head, slug] = parseRoute(shownPath).segments
  const show = () => {
    arrivalScroll = scrollByKey.get(historyKey()) ?? 0
    broadcast()
  }
  keepExhibitFor(undefined)
  afterPreload(target, (ticket) => {
    const safeShow = () => { if (ticket === turn) show() }
    // 手势后退时浏览器已经自己播过一遍了，再播就是两遍
    if (event.hasUAVisualTransition) safeShow()
    else withRouteTransition(safeShow, () => markReturningExhibit(head === 'entry' ? slug : undefined))
  })
}

/** 只在浏览器入口调一次 */
export function startRouter() {
  shownPath = routeSurface(parseRoute(currentTarget()))
  shownKey = historyKey()
  window.addEventListener('popstate', onPopState)
  // 站内后退由上面还原位置；刷新仍交给浏览器，所以离开前要还回 auto
  window.history.scrollRestoration = 'manual'
  window.addEventListener('pagehide', () => {
    window.history.scrollRestoration = 'auto'
  })
  window.addEventListener('pageshow', () => {
    window.history.scrollRestoration = 'manual'
  })
}

/**
 * 把老链接（#/entry/frosted-glass?blur=24）在挂载前换成干净的路径地址。
 * README、issue 模板、历史分享链接都还是 hash 形态，它们得继续能用。
 */
export function normalizeLegacyHash() {
  if (typeof window === 'undefined') return
  const { hash } = window.location
  if (!hash.startsWith('#/')) return
  const { path, query } = parseRoute(hash.slice(1) || '/')
  const qs = query.toString()
  window.history.replaceState(null, '', hrefFor(qs ? `${path}?${qs}` : path))
}

/** 在保留当前路径的前提下改写 query（筛选项、舞台背景等） */
export function useQueryUpdater() {
  return useCallback((patch: Record<string, string | null>, path?: string) => {
    const route = parseRoute(currentTarget())
    const next = new URLSearchParams(route.query)
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === '') next.delete(key)
      else next.set(key, value)
    }
    const qs = next.toString()
    navigate(`${path ?? route.path}${qs ? `?${qs}` : ''}`, { replace: true })
  }, [])
}

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string
  children: ReactNode
}

export function Link({ to, children, onClick, onPointerEnter, ...rest }: LinkProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    if (event.defaultPrevented) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (event.button !== 0) return
    event.preventDefault()
    navigate(to)
  }

  // 手指或鼠标一碰到就开始下载，点下去时多半已经好了
  const handlePointerEnter = (event: PointerEvent<HTMLAnchorElement>) => {
    onPointerEnter?.(event)
    void preloadRoute(to)
  }

  // href 是真实路径（带部署前缀与尾斜杠）：中键、右键「复制链接」拿到的都能直接打开
  return (
    <a href={hrefFor(to)} onClick={handleClick} onPointerEnter={handlePointerEnter} {...rest}>
      {children}
    </a>
  )
}
