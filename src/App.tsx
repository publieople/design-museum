import { standaloneExperience } from './data/experience'
import { Suspense, useEffect, useLayoutEffect } from 'react'
import { Layout } from './components/Layout'
import { ToastProvider } from './components/Toast'
import { ENTRY_META } from './data/meta'
import { translate } from './i18n'
import { pageFor } from './lib/pageFor'
import { PAGES } from './lib/pages'
import { PrefsProvider, usePrefs } from './lib/prefs'
import { routeSurface, takeArrivalScroll, useRoute } from './lib/router'
import { TITLE_KEYS } from './lib/routes'

function RouteFallback() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center" aria-busy="true">
      <span
        className="h-2 w-24 rounded-full bg-line"
        style={{ animation: 'museum-pulse 1.4s ease-in-out infinite' }}
      />
    </div>
  )
}

function Routes() {
  const route = useRoute()
  const { locale } = usePrefs()
  const [head, param] = route.segments
  // 调试台一次挂满全部 demo，只在开发构建里存在。
  // 生产环境它算未知路由：页面给 NotFound，标题也不许自称"冒烟测试"。
  const devOnly = head === 'debug' && !import.meta.env.DEV
  // 现场页自己写标题（要带词条名），别让外壳盖成「现场演示」
  const liveDetail = head === 'live' && Boolean(param)
  const surface = routeSurface(route)

  // 用 layout effect：转场拍新画面之前就要滚到位。
  // 前进到新页面回顶部，后退回到离开时的位置，首次打开交给浏览器自己。
  useLayoutEffect(() => {
    const top = takeArrivalScroll()
    if (top !== null) window.scrollTo({ top, behavior: 'instant' })
  }, [surface])

  useEffect(() => {
    // 现场页的标题由页面自己写（要带词条名），这里别用站点标题盖掉它
    if (liveDetail) return
    const base = translate(locale, 'site.name')
    // 词条页带上词条名，和预渲染写进 HTML 的标题一致
    const entry = head === 'entry' ? ENTRY_META.find((item) => item.slug === param) : undefined
    if (entry) {
      document.title = `${locale === 'en' ? entry.nameEn : entry.nameZh} · ${base}`
      return
    }
    const titleKey = head && !devOnly ? TITLE_KEYS[head] : undefined
    document.title = titleKey
      ? `${translate(locale, titleKey)} · ${base}`
      : `${base} · ${translate(locale, 'site.tagline')}`
  }, [head, param, devOnly, liveDetail, locale])

  return <Suspense fallback={<RouteFallback />}>{pageFor(head, param, PAGES, devOnly)}</Suspense>
}

/**
 * 现场页（/live/<slug>）不套站点头尾：页面本身就是演示。
 * /live/ 索引仍然走正常外壳。
 */
function Shell() {
  const route = useRoute()
  const [head, param] = route.segments
  if (standaloneExperience(head, param, route.query)) return <Routes />
  return (
    <Layout>
      <Routes />
    </Layout>
  )
}

export default function App() {
  return (
    <PrefsProvider>
      <ToastProvider>
        <Shell />
      </ToastProvider>
    </PrefsProvider>
  )
}