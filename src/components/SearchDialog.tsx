import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { flushSync } from 'react-dom'
import { animateResultUpdate } from '../lib/listMotion'
import { usePrefersReducedMotion } from '../lib/motion'
import { ENTRY_META } from '../data/meta'
import { useLocale, useT } from '../i18n'
import { usePresence } from '../lib/presence'
import { useModal } from '../lib/useModal'
import { resolveMeta } from '../lib/localize'
import { navigate, useRoute } from '../lib/router'
import { suggestionsFor } from '../lib/search'
import { useEdgeFade } from '../lib/edgeFade'
import { Clamp } from './Clamp'
import { Kbd } from './Meta'
import { IconArrowRight, IconClose, IconSearch } from './icons'

/** 空查询时的示例：四个最常被口语描述的标本 */
const EXAMPLES = ['frosted-glass', 'glassmorphism', 'count-up', 'magnetic-button']

const MAX_HITS = 8

interface SearchDialogProps {
  open: boolean
  onClose: () => void
}

/**
 * 全站搜索对话框：⌘K / Ctrl+K 或点头部搜索打开。
 * 键盘上是一个 combobox。
 * 这里不引对话框库——遮罩、焦点陷阱、滚动锁都在 useModal 里。
 */
export function SearchDialog({ open, onClose }: SearchDialogProps) {
  const t = useT()
  const locale = useLocale()
  const route = useRoute()
  const panelRef = useModal(open, onClose)
  const mounted = usePresence(open)
  const reduced = usePrefersReducedMotion()
  const heightAnimation = useRef<Animation | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(-1)
  const listId = useId()
  // 结果列表超出 60vh 时底部渐隐；滚到底自动不淡
  const listRef = useEdgeFade<HTMLDivElement>('y')

  const hits = useMemo(() => suggestionsFor(ENTRY_META, query, MAX_HITS), [query])

  // 每次打开都从空查询开始，并把焦点放进输入框
  useEffect(() => {
    if (!open) return
    setQuery('')
    setActive(-1)
    const timer = window.setTimeout(() => inputRef.current?.focus(), 10)
    return () => window.clearTimeout(timer)
  }, [open])

  // 路由真变了就关掉：点建议、按 Enter 之后都不该留着一层遮罩
  useEffect(() => {
    if (open) onClose()
    // 只在 path 变化时收；open 变化时收会让「刚打开就关」
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.path])

  useEffect(() => {
    if (active < 0) return
    const list = listRef.current
    const item = document.getElementById(`${listId}-${active}`)
    if (!list || !item) return
    const box = item.getBoundingClientRect()
    const bounds = list.getBoundingClientRect()
    if (box.top < bounds.top) list.scrollTop -= bounds.top - box.top
    else if (box.bottom > bounds.bottom) list.scrollTop += box.bottom - bounds.bottom
  }, [active, listId, listRef])

  const changeQuery = (value: string) => {
    const list = listRef.current
    const from = list?.getBoundingClientRect().height ?? 0
    heightAnimation.current?.cancel()
    animateResultUpdate(list, () => flushSync(() => { setQuery(value); setActive(-1) }), '[data-motion-key]')
    if (list && !reduced && typeof list.animate === 'function') {
      const to = list.getBoundingClientRect().height
      if (from > 0 && to > 0 && Math.abs(from - to) > 1) {
        heightAnimation.current = list.animate([{ height: `${from}px` }, { height: `${to}px` }], {
          duration: 200, easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        })
      }
    }
  }

  const go = useCallback(
    (slug: string) => {
      onClose()
      navigate(`/entry/${slug}`)
    },
    [onClose],
  )

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (hits.length === 0) return
      event.preventDefault()
      setActive((prev) => {
        const next = event.key === 'ArrowDown' ? prev + 1 : prev - 1
        if (next < -1) return hits.length - 1
        if (next >= hits.length) return -1
        return next
      })
      return
    }
    if (event.key === 'Enter') {
      const target = active >= 0 ? hits[active] : hits[0]
      if (!target) return
      event.preventDefault()
      go(target.entry.slug)
    }
  }

  if (!mounted) return null

  const examples = EXAMPLES.map((slug) => ENTRY_META.find((entry) => entry.slug === slug)).filter(
    (entry): entry is NonNullable<typeof entry> => Boolean(entry),
  )

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]"
      role="presentation"
      data-state={open ? 'open' : 'closed'}
      inert={!open}
    >
      <div
        className="overlay-fade absolute inset-0 bg-[var(--overlay)]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={t('search.dialogTitle')}
        tabIndex={-1}
        className="pop-in search-dialog-panel relative flex w-full max-w-2xl flex-col overflow-hidden rounded-[var(--radius-panel)] bg-raised text-ink shadow-[var(--shadow-overlay)] focus:outline-none"
      >
        <div className="flex items-center gap-3 border-b-2 border-ink px-5 py-3">
          <span>
            <IconSearch size={22} />
          </span>
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            value={query}
            aria-expanded={hits.length > 0}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
            aria-label={t('search.aria')}
            placeholder={t('search.placeholder')}
            onChange={(event) => changeQuery(event.target.value)}
            onKeyDown={onKeyDown}
            className="min-w-0 flex-1 bg-transparent py-1 text-[1.125rem] text-ink outline-none placeholder:text-muted"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.close')}
            className="flex size-9 cursor-pointer items-center justify-center rounded-[var(--radius-control)] transition-colors hover:bg-current/10"
          >
            <IconClose size={18} />
          </button>
        </div>

        <div ref={listRef} className="edge-fade-y max-h-[60vh] overflow-y-auto">
          {query.trim().length === 0 ? (
            <div className="search-result-state flex flex-col gap-3 px-5 py-5">
              <p className="label-mono">{t('search.examples')}</p>
              <div className="flex flex-wrap gap-2">
                {examples.map((entry) => {
                  const resolved = resolveMeta(entry, locale)
                  return (
                    <button
                      key={entry.slug}
                      type="button"
                      onClick={() => go(entry.slug)}
                      className="cursor-pointer rounded-[var(--radius-control)] bg-current/8 px-3 py-1.5 text-caption transition-colors hover:bg-current/16"
                    >
                      {locale === 'en' ? resolved.nameEn : resolved.nameZh}
                    </button>
                  )
                })}
              </div>
              <p className="text-caption text-muted">{t('search.pinyinHint')}</p>
            </div>
          ) : hits.length === 0 ? (
            <div className="search-result-state flex flex-col gap-1 px-5 py-6">
              <p className="text-body text-ink">{t('search.noResults')}</p>
              <p className="text-caption text-muted">{t('search.noResultsHint')}</p>
            </div>
          ) : (
            <ul id={listId} role="listbox" aria-label={t('search.suggest')} className="py-1">
              {hits.map(({ entry }, index) => {
                const resolved = resolveMeta(entry, locale)
                const selected = index === active
                return (
                  <li key={entry.slug} role="none" data-hall={entry.category} data-motion-key={entry.slug}>
                    <button
                      type="button"
                      id={`${listId}-${index}`}
                      role="option"
                      aria-selected={selected}
                      onClick={() => go(entry.slug)}
                      onMouseEnter={() => setActive(index)}
                      className={`flex w-full cursor-pointer items-baseline gap-4 px-5 py-2.5 text-left transition-colors ${
                        selected ? 'bg-surface' : ''
                      }`}
                    >
                      <span className="stamp shrink-0">{resolved.code}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold text-ink">
                          {locale === 'en' ? resolved.nameEn : resolved.nameZh}
                        </span>
                        <Clamp className="block text-caption text-muted">{resolved.oneLiner}</Clamp>
                      </span>
                      <span className="shrink-0 text-muted">
                        <IconArrowRight size={14} />
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 bg-surface px-5 py-2.5">
          <p className="text-micro text-muted">{t('search.dialogHint')}</p>
          <div className="flex items-center gap-1.5">
            <Kbd>Esc</Kbd>
            <span className="text-micro text-muted">{t('search.esc')}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
