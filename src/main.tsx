import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/jetbrains-mono'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { preloadRoute } from './lib/pages'
import { normalizeLegacyHash, setRoutePreloader, startRouter } from './lib/router'
import { stripBase } from './lib/routes'
import './styles/global.css'

// 老链接（#/entry/frosted-glass）在挂载前归一化成 /entry/frosted-glass/，
// 免得路由先按 hash 渲染一遍、地址栏再跳一次。
normalizeLegacyHash()
startRouter()
setRoutePreloader(preloadRoute)

// 页面代码到手再挂载：在那之前屏幕上一直是预渲染好的正文，
// 不会先被骨架顶掉、再把页脚弹来弹去。
void Promise.resolve(preloadRoute(stripBase(window.location.pathname) + window.location.search)).then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
