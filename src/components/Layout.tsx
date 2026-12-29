import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { CATEGORIES } from '../data/taxonomy'
import { useLocale, useT } from '../i18n'
import { useHeaderHidden } from '../lib/headerScroll'
import { Link, routeSurface, useRoute } from '../lib/router'
import { usePresence } from '../lib/presence'
import { useModal } from '../lib/useModal'
import { MuseumMark } from './MuseumMark'
import { SearchDialog } from './SearchDialog'
import { SettingsMenu } from './SettingsMenu'
import { IconClose, IconMenu, IconSearch } from './icons'

const REPO_URL = 'https://github.com/publieople/design-museum'
const GUTTER = 'px-[clamp(1.25rem,2.5vw,2.5rem)]'

interface NavItem {
  to: string
  label: string
}

function isActive(path: string, to: string): boolean {
  return path === to || path.startsWith(`${to}/`)
}

/**
 * 全站外壳：顶栏（馆标 / 导航 / 搜索 / 设置）、主栏、页脚。
 * 主栏不限宽，版心由页面根元素的 .page 管。
 */
export function Layout({ children }: { children: ReactNode }) {
  const t = useT()
  const locale = useLocale()
  const route = useRoute()
  const surface = routeSurface(route)
  const [headerHidden, setHeaderHidden] = useHeaderHidden()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const closeDrawer = useCallback(() => setDrawerOpen(false), [])
  const closeSearch = useCallback(() => setSearchOpen(false), [])
  const drawerRef = useModal(drawerOpen, closeDrawer)
  const navRef = useRef<HTMLElement | null>(null)
  const markerRef = useRef<HTMLSpanElement | null>(null)
  const drawerMounted = usePresence(drawerOpen)

  const nav: NavItem[] = [
    { to: '/browse', label: t('nav.browse') },
    { to: '/feel', label: t('nav.feel') },
    { to: '/reverse', label: t('nav.reverse') },
    { to: '/aliases', label: t('nav.aliases') },
    { to: '/compare', label: t('nav.compare') },
    { to: '/cheatsheet', label: t('nav.cheatsheet') },
  ]

  // 路由一变就把覆盖层收掉，别让抽屉跨页留着。
  // 这是同步外部系统（路由），不是从 props 派生 state，故显式豁免该规则。
  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    setDrawerOpen(false)
    // oxlint-disable-next-line react/set-state-in-effect
    setSearchOpen(false)
  }, [surface])

  useLayoutEffect(() => {
    const navElement = navRef.current
    const marker = markerRef.current
    if (!navElement || !marker) return
    const link = navElement.querySelector<HTMLElement>('a[aria-current="page"]')
    const measure = () => {
      marker.style.opacity = link ? '1' : '0'
      if (link) {
        marker.style.width = `${link.offsetWidth}px`
        marker.style.transform = `translateX(${link.offsetLeft}px)`
      }
    }
    measure()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
    observer?.observe(navElement)
    if (link) observer?.observe(link)
    return () => observer?.disconnect()
  }, [route.path, locale])

  // ⌘K / Ctrl+K 打开全站搜索；斜杠留给页面里的搜索框
  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey)) return
      event.preventDefault()
      setDrawerOpen(false)
      setSearchOpen((prev) => !prev)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-caption focus:text-canvas"
      >
        {t('nav.skip')}
      </a>

      <header
        className="site-header"
        data-hidden={headerHidden && !settingsOpen && !drawerOpen && !searchOpen ? 'true' : undefined}
        onFocusCapture={() => setHeaderHidden(false)}
      >
        <div className={`flex h-16 items-center justify-between gap-3 sm:gap-6 ${GUTTER}`}>
          <Link to="/" className="brand flex min-w-0 items-center gap-2.5 no-underline">
            <MuseumMark size={28} className="shrink-0" />
            <span className="font-display text-[0.9375rem] font-medium leading-tight sm:text-[1.0625rem]">
              {t('site.name')}
            </span>
          </Link>

          <div className="flex items-center gap-5">
            <nav aria-label={t('nav.menu')} ref={navRef} className="relative hidden items-center gap-5 lg:flex">
              <span ref={markerRef} aria-hidden="true" className="site-nav-marker pointer-events-none absolute -bottom-1 left-0 h-0.5 bg-ink" />
              {nav.map((item) => {
                const active = isActive(route.path, item.to)
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    className={`whitespace-nowrap py-1 text-[0.9375rem] transition-colors ${
                      active ? 'text-ink no-underline' : 'text-muted no-underline hover:text-ink'
                    }`}
                  >
                    {item.label}
                  </Link>
                )
              })}
            </nav>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="flex size-10 cursor-pointer items-center justify-center rounded-[var(--radius-control)] transition-colors hover:bg-current/12"
                aria-label={t('nav.search')}
                title={`${t('nav.search')} (Ctrl K)`}
              >
                <IconSearch size={20} />
              </button>

              <div className="hidden lg:block">
                <SettingsMenu onOpenChange={setSettingsOpen} />
              </div>

              <button
                type="button"
                onClick={() => { setSearchOpen(false); setDrawerOpen(true) }}
                aria-label={t('nav.menu')}
                aria-expanded={drawerOpen}
                className="flex size-10 cursor-pointer items-center justify-center rounded-[var(--radius-control)] transition-colors hover:bg-current/12 lg:hidden"
              >
                <IconMenu size={22} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {drawerMounted ? (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          data-state={drawerOpen ? 'open' : 'closed'}
          inert={!drawerOpen}
        >
          <div
            className="overlay-fade absolute inset-0 bg-[var(--overlay)]"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label={t('nav.menu')}
            tabIndex={-1}
            className="drawer-slide absolute inset-y-0 right-0 flex w-[min(22rem,88vw)] flex-col overflow-y-auto bg-raised px-6 py-4 shadow-[var(--shadow-overlay)] focus:outline-none"
          >
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label={t('nav.close')}
              className="-mr-2 flex size-10 cursor-pointer items-center justify-center self-end rounded-[var(--radius-control)] hover:bg-current/10"
            >
              <IconClose size={20} />
            </button>

            <nav aria-label={t('nav.menu')} className="mt-2 flex flex-col">
              {[...nav, { to: '/live', label: t('titles.live') }, { to: '/about', label: t('nav.about') }].map(
                (item) => {
                  const active = isActive(route.path, item.to)
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      aria-current={active ? 'page' : undefined}
                      className={`py-2 font-display text-[1.375rem] font-medium decoration-2 underline-offset-[0.3em] ${
                        active ? 'underline' : 'no-underline'
                      }`}
                    >
                      {item.label}
                    </Link>
                  )
                },
              )}
            </nav>

            <div className="mt-6 border-t border-line pt-4">
              <SettingsMenu onOpenChange={setSettingsOpen} inDrawer />
            </div>
          </aside>
        </div>
      ) : null}

      <main id="main" className="flex-1">
        {children}
      </main>

      <footer className={`site-footer bg-surface py-12 ${GUTTER}`}>
        <div className="flex flex-col gap-10 lg:flex-row lg:justify-between">
          <div className="flex max-w-[34ch] flex-col gap-3">
            <MuseumMark size={56} />
            <p className="text-caption text-ink-2">{t('site.footer')}</p>
          </div>

          <div className="grid grid-cols-2 gap-x-12 gap-y-8 text-caption sm:grid-cols-3">
            <FooterColumn
              title={t('home.halls')}
              items={CATEGORIES.map((category) => ({
                to: `/browse?cat=${category.id}`,
                label: locale === 'en' ? category.nameEn : category.nameZh,
              }))}
            />
            <FooterColumn
              title={t('footer.tools')}
              items={[...nav.slice(1), { to: '/live', label: t('titles.live') }]}
            />
            <div className="flex flex-col gap-1.5">
              <p className="mb-1 font-semibold">{t('footer.source')}</p>
              <Link to="/about" className="text-ink-2 no-underline hover:underline">
                {t('nav.about')}
              </Link>
              <a
                href={REPO_URL}
                target="_blank"
                rel="noreferrer"
                className="text-ink-2 no-underline hover:underline"
              >
                GitHub
              </a>
              <span className="text-muted">{t('site.license')}</span>
            </div>
          </div>
        </div>
      </footer>

      <SearchDialog open={searchOpen} onClose={closeSearch} />
    </div>
  )
}

function FooterColumn({ title, items }: { title: string; items: NavItem[] }) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="mb-1 font-semibold">{title}</p>
      {items.map((item) => (
        <Link key={item.to} to={item.to} className="text-ink-2 no-underline hover:underline">
          {item.label}
        </Link>
      ))}
    </div>
  )
}
