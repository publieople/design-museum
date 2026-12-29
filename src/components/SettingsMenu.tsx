import { useEffect, useId, useRef, useState } from 'react'
import { IconSettings } from './icons'
import { Switch } from './Switch'
import { STAGES, stageHint, stageLabel } from '../data/taxonomy'
import { useT, useLocale } from '../i18n'
import { usePresence } from '../lib/presence'
import { routeSurface, useRoute } from '../lib/router'
import { usePrefs, type ThemeMode } from '../lib/prefs'
import type { StagePref } from '../lib/prefs'

const THEMES: { id: ThemeMode; key: 'settings.theme.light' | 'settings.theme.dark' | 'settings.theme.system' }[] = [
  { id: 'light', key: 'settings.theme.light' },
  { id: 'dark', key: 'settings.theme.dark' },
  { id: 'system', key: 'settings.theme.system' },
]

function Chip({
  active,
  onClick,
  children,
  title,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
  title?: string
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      title={title}
      onClick={onClick}
      className={`cursor-pointer rounded-[var(--radius-control)] px-2.5 py-1 text-caption transition-colors ${
        active
          ? 'bg-ink text-canvas'
          : 'bg-current/8 hover:bg-current/16'
      }`}
    >
      {children}
    </button>
  )
}

export function SettingsMenu({
  onOpenChange,
  inDrawer = false,
}: {
  onOpenChange?: (open: boolean) => void
  /** 放进移动端抽屉时铺满抽屉宽度，不再做浮层 */
  inDrawer?: boolean
}) {
  const t = useT()
  const locale = useLocale()
  const { theme, locale: currentLocale, stage, slow, loop, setPref, setPrefAnimated, resetPrefs } =
    usePrefs()
  const [open, setOpen] = useState(false)
  const mounted = usePresence(open)
  const uid = useId()
  const rootRef = useRef<HTMLDivElement | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const surface = routeSurface(useRoute())

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    setOpen(false)
    onOpenChange?.(false)
  }, [surface, onOpenChange])

  useEffect(() => {
    if (!open) return
    const close = () => {
      setOpen(false)
      onOpenChange?.(false)
    }
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) close()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close()
        if (rootRef.current?.contains(document.activeElement)) triggerRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
    // onOpenChange 由 Layout 传的 setState 提供，本身是稳定引用
  }, [open, onOpenChange])

  const stageOptions: { id: StagePref; label: string; hint?: string }[] = [
    { id: 'auto', label: t('settings.stage.auto') },
    ...STAGES.map((item) => ({
      id: item.id as StagePref,
      label: stageLabel(item.id, locale),
      hint: stageHint(item.id, locale),
    })),
  ]

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        ref={triggerRef}
        aria-expanded={open}
        aria-controls={`${uid}-panel`}
        onClick={() => {
          setOpen(!open)
          onOpenChange?.(!open)
        }}
        className="flex h-10 min-w-10 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-control)] text-body transition-colors hover:bg-current/12"
      >
        <IconSettings size={20} />
        <span className={inDrawer ? '' : 'sr-only'}>{t('settings.open')}</span>
      </button>

      {mounted ? (
        <div
          id={`${uid}-panel`}
          data-state={open ? 'open' : 'closed'}
          inert={!open}
          className={
            inDrawer
              ? 'drawer-settings-region w-full'
              : 'pop-in origin-top-right absolute right-0 top-full z-40 mt-2 w-84 rounded-[var(--radius-panel)] bg-raised p-5 text-ink shadow-[var(--shadow-overlay)]'
          }
        >
          <div className={`flex min-h-0 flex-col gap-4 ${inDrawer ? 'overflow-hidden pt-3' : ''}`}>
            <fieldset className="flex flex-col gap-2 border-0 p-0">
              <legend className="label-mono mb-1">{t('settings.theme')}</legend>
              <div className="flex flex-wrap gap-1.5">
                {THEMES.map((item) => (
                  <Chip
                    key={item.id}
                    active={theme === item.id}
                    onClick={() => setPrefAnimated('theme', item.id)}
                  >
                    {t(item.key)}
                  </Chip>
                ))}
              </div>
            </fieldset>

            <fieldset className="flex flex-col gap-2 border-0 p-0">
              <legend className="label-mono mb-1">{t('settings.locale')}</legend>
              <div className="flex flex-wrap gap-1.5">
                <Chip
                  active={currentLocale === 'zh'}
                  onClick={() => setPrefAnimated('locale', 'zh')}
                >
                  {t('settings.locale.zh')}
                </Chip>
                <Chip
                  active={currentLocale === 'en'}
                  onClick={() => setPrefAnimated('locale', 'en')}
                >
                  {t('settings.locale.en')}
                </Chip>
              </div>
            </fieldset>

            <fieldset className="flex flex-col gap-2 border-0 p-0">
              <legend className="label-mono mb-1">{t('settings.stage')}</legend>
              <div className="flex flex-wrap gap-1.5">
                {stageOptions.map((item) => (
                  <Chip
                    key={item.id}
                    active={stage === item.id}
                    title={item.hint}
                    onClick={() => setPref('stage', item.id)}
                  >
                    {item.label}
                  </Chip>
                ))}
              </div>
            </fieldset>

            <fieldset className="flex flex-col gap-2 border-0 p-0">
              <legend className="label-mono mb-1">{t('settings.motion')}</legend>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span id={`${uid}-loop`}>
                  {t('settings.loop')}
                  <span className="block text-xs text-muted">{t('settings.loop.hint')}</span>
                </span>
                <Switch
                  checked={loop}
                  onChange={(next) => setPref('loop', next)}
                  labelId={`${uid}-loop`}
                />
              </div>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span id={`${uid}-slow`}>
                  {t('settings.slow')}
                  <span className="block text-xs text-muted">{t('settings.slow.hint')}</span>
                </span>
                <Switch
                  checked={slow}
                  onChange={(next) => setPref('slow', next)}
                  labelId={`${uid}-slow`}
                />
              </div>
            </fieldset>

            <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
              <button
                type="button"
                onClick={resetPrefs}
                className="text-link cursor-pointer text-caption"
              >
                {t('settings.reset')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  onOpenChange?.(false)
                  triggerRef.current?.focus()
                }}
                className="text-link cursor-pointer text-caption"
              >
                {t('settings.close')}
              </button>
            </div>

            <p className="text-xs leading-relaxed text-muted">{t('settings.hint')}</p>
          </div>
        </div>
      ) : null}
    </div>
  )
}
