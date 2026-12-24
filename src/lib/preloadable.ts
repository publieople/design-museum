import { createElement, lazy, useState, type ComponentType } from 'react'
import { retryingLoader } from './lazyWithRetry'

type Loader<P> = () => Promise<{ default: ComponentType<P> }>

export type Preloadable<P> = ComponentType<P> & {
  /** 提前下载；失败时静默，真正渲染时会再试一次 */
  preload: () => Promise<void>
  /** 已经下载好，渲染它不会经过骨架 */
  isReady: () => boolean
}

/**
 * 能提前下载的懒加载组件。
 *
 * React.lazy 就算模块早已到手，第一次渲染也要先挂起一次，画面会闪一下骨架，
 * 转场也会拍到骨架。这里下载好的组件直接同步渲染，没下载好才走 lazy。
 *
 * 预取用的是原始加载器：悬停时断网不该触发 retryingLoader 的整页刷新。
 */
export function preloadable<P extends object>(loader: Loader<P>): Preloadable<P> {
  let resolved: ComponentType<P> | undefined
  let pending: Promise<void> | undefined

  const keep = (module: { default: ComponentType<P> }) => {
    resolved = module.default
    return module
  }
  const reliable = retryingLoader(loader)
  const Lazy = lazy(() => reliable().then(keep)) as unknown as ComponentType<P>

  function Preloaded(props: P) {
    // 只在挂载时选一次：中途换组件类型会让已经挂好的页面整个重来
    const [Component] = useState<ComponentType<P>>(() => resolved ?? Lazy)
    return createElement(Component, props)
  }

  return Object.assign(Preloaded, {
    preload: () => {
      if (resolved) return Promise.resolve()
      pending ??= loader().then(
        (module) => {
          keep(module)
        },
        () => {
          pending = undefined
        },
      )
      return pending
    },
    isReady: () => resolved !== undefined,
  })
}
