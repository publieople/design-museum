import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { findEntry } from '../data'
import { findLiveDemo } from '../data/live'
import { EXPERIENCE_SLUGS } from '../data/experience'
import { useLocale, useT } from '../i18n'
import { defaultValues } from '../lib/controls'
import { buildEntryQuery, parseEntryState, writeTunedValues } from '../lib/entryState'
import { experienceComponent } from '../lib/experienceLoader'
import { resolveEntry } from '../lib/localize'
import { useModal } from '../lib/useModal'
import { usePrefs } from '../lib/prefs'
import { useIsClient } from '../lib/useIsClient'
import { Link, navigate, useRoute } from '../lib/router'
import { entryPath, liveDemoPath } from '../lib/routes'
import { WORKBENCH_MODULES } from '../workbenches/registry'
import { ControlPanel } from '../components/ControlPanel'
import { PromptPanel } from '../components/PromptPanel'
import { ErrorBoundary } from '../components/ErrorBoundary'
import { NotFound } from '../components/NotFound'
import { MuseumMark } from '../components/MuseumMark'
import './experience.css'

type Panel = 'parameters' | 'notes' | null

/** Pilot shared shell: canonical entry and legacy live route share one editable URL state.
 * Other entries retain their exact existing experience while rollout is reviewed. */
export function ExperiencePage({ slug }: { slug: string }) {
  const t = useT()
  const locale = useLocale()
  const route = useRoute()
  const prefs = usePrefs()
  const isClient = useIsClient()
  const entry = findEntry(slug)
  const isWorkbench = Boolean(WORKBENCH_MODULES[slug])
  const Demo = experienceComponent(slug)
  const [panel, setPanel] = useState<Panel>(null)
  const [replay, setReplay] = useState(0)
  const [paused, setPaused] = useState(false)
  const toolbar = useRef<HTMLElement>(null)
  const wrapper = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setPanel(null), [setPanel])
  const modal = useModal(panel !== null, close)
  const closeButton = useRef<HTMLButtonElement>(null)
  const isLiveRoute = route.segments[0]==='live'
  useEffect(()=>{
    if (!entry || !isLiveRoute) return
    document.title = `${locale==='en'?entry.nameEn:entry.nameZh} · ${t('live.badge')} · ${t('site.name')}`
  },[entry,isLiveRoute,locale,t])

  useEffect(() => {
    if (!toolbar.current || !wrapper.current) return
    const bar = toolbar.current
    const element = wrapper.current
    const measure = () => element.style.setProperty('--experience-toolbar-offset', `${bar.getBoundingClientRect().height}px`)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(bar)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (!panel) return
    const id = requestAnimationFrame(() => closeButton.current?.focus())
    return () => cancelAnimationFrame(id)
  }, [panel])

  if (!entry || !Demo) return <main id="live-main"><NotFound /></main>
  const resolved = resolveEntry(entry, locale)
  const title = locale === 'en' ? entry.nameEn : entry.nameZh
  const archiveLabel = t(isWorkbench ? 'experience.archiveRecord' : 'experience.archive')
  const subtitle = locale === 'en' ? entry.nameZh : entry.nameEn
  const { values, stage } = parseEntryState(entry, route.query)
  const archive = new URLSearchParams(buildEntryQuery(entry, values, stage))
  archive.set('view', 'lab')
  const change = (id: string, value: number | string | boolean) => {
    // Only known control IDs can become query parameters; parse/coerce remains authoritative.
    if (!entry.controls.some((control) => control.id === id)) return
    const next = {...values, [id]: value}
    const query = buildEntryQuery(entry, next, stage)
    writeTunedValues(slug, next)
    navigate(`${route.path}${query ? `?${query}` : ''}`, { replace: true })
  }
  const reset = () => {
    writeTunedValues(slug, defaultValues(entry))
    navigate(route.path, { replace: true })
  }
  const index = EXPERIENCE_SLUGS.indexOf(slug as typeof EXPERIENCE_SLUGS[number])
  const prev = EXPERIENCE_SLUGS[(index + EXPERIENCE_SLUGS.length - 1) % EXPERIENCE_SLUGS.length]
  const next = EXPERIENCE_SLUGS[(index + 1) % EXPERIENCE_SLUGS.length]
  const fallback = <div className="experience-loading"><p className="text-caption text-muted">{t('experience.loading')}</p><p className="text-h2">{title}</p><p className="max-w-[40em]">{resolved.oneLiner}</p><Link className="text-link" to={`${entryPath(slug)}?${archive}`}>{archiveLabel}</Link></div>
  const live = findLiveDemo(slug)
  const notes = <>
    <p className="experience-lede">{resolved.oneLiner}</p>{live ? <p>{t(live.noteKey)}</p> : null}
    <section><h2>{t('entry.whenToUse')}</h2><ul>{resolved.whenToUse.map(item => <li key={item}>{item}</li>)}</ul></section>
    <section><h2>{t('entry.spec')}</h2><dl>{resolved.spec.map(row=><div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl></section>
    <section><h2>{t('entry.confusions')}</h2>{resolved.confusions.map(item=><p key={item.with}><strong>{item.with}</strong> · {item.diff}</p>)}</section>
    <section><h2>{t('entry.pitfalls')}</h2><ul>{resolved.pitfalls.map(item=><li key={item}>{item}</li>)}</ul></section>
    <section><h2>{t('entry.reducedMotion')}</h2><p>{resolved.reducedMotion}</p></section>
    <section><h2>{t('entry.keywords')}</h2><p>{resolved.keywords.join(' · ')}</p>{resolved.refs.map(ref=><p key={ref.url}><a className="text-link" href={ref.url} target="_blank" rel="noreferrer">{ref.label}</a></p>)}</section>
  </>
  return <div className="experience-shell" ref={wrapper} data-hall={entry.category}>
    <a className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-raised focus:p-3" href="#live-main">{t('nav.skip')}</a>
    <header className="experience-toolbar" ref={toolbar}>
      <div className="experience-identity">
        <Link to="/browse" className="experience-back" aria-label={t('experience.back')}><MuseumMark /><span>{t('experience.back')}</span></Link>
        <span aria-hidden="true" className="experience-divider" />
        <div className="experience-label"><span>{entry.code}</span><h1>{title}<span className="sr-only"> · {t('live.badge')}</span></h1></div>
        <div className="experience-preferences">        <button type="button" aria-label={t('experience.theme')} title={t('experience.theme')} onClick={()=>prefs.setPrefAnimated('theme',prefs.dark?'light':'dark')}>{prefs.dark?'☀':'☾'}</button>
        <button type="button" aria-label={t('experience.language')} title={t('experience.language')} onClick={()=>prefs.setPrefAnimated('locale',locale==='zh'?'en':'zh')}>{locale==='zh'?'EN':'中'}</button></div>
      </div>
      <div className="experience-actions" aria-label={t('live.badge')}>
        <Link className="experience-icon" to={entryPath(prev)} aria-label={t('live.prev')}>←</Link>
        <Link className="experience-icon" to={entryPath(next)} aria-label={t('live.next')}>→</Link>
        <button type="button" onClick={()=>{setReplay(v=>v+1); setPaused(false); window.scrollTo({top:0,behavior:'instant'})}} aria-label={t('experience.replay')} title={t('experience.replay')}>↻</button>
        <button type="button" onClick={()=>setPaused(v=>!v)} aria-pressed={paused} aria-label={t(paused?'experience.resume':'experience.pause')} title={t(paused?'experience.resume':'experience.pause')}>{paused?'▶':'Ⅱ'}</button>
        <button type="button" className="experience-pill" onClick={()=>setPanel('parameters')}>{t('experience.parameters')}</button>
        <button type="button" className="experience-pill" onClick={()=>setPanel('notes')}>{t('experience.notes')}</button>
        <Link className="experience-archive" to={`${entryPath(slug)}?${archive}`}>{archiveLabel}</Link>

      </div>
    </header>
    <main id="live-main">
      <ErrorBoundary label={slug} message={t('error.renderFailed')}>
        {isClient ? <Suspense fallback={fallback}>
          {/* oxlint-disable-next-line react/static-components -- lazy component is stable for this slug */}
          <Demo key={replay} replayKey={replay} values={values} paused={paused} onChange={change}/>
        </Suspense> : fallback}
      </ErrorBoundary>
      <div className="experience-end">
        <details className="experience-notebook"><summary>{t('experience.notes')} <span>{subtitle}</span></summary><div className="experience-note-content">{notes}{panel===null?<PromptPanel entry={resolved} values={values} stage={null}/>:null}</div></details>
        <div className="experience-links">
          <Link to={`${entryPath(slug)}?${archive}`}>{archiveLabel} ↗</Link>
          {!isWorkbench ? <Link to={liveDemoPath(slug)}>{t('experience.enter')} ↗</Link> : null}
          <Link to="/live">{t('live.index')} ↗</Link>
        </div>
      </div>
    </main>
    {panel ? <div className="experience-scrim" onClick={close}>
      <div ref={modal} className="experience-drawer" role="dialog" aria-modal="true" aria-labelledby="experience-panel-heading" onClick={e=>e.stopPropagation()}>
        <header><div><span className="text-caption text-muted">{title}</span><h2 id="experience-panel-heading">{t(panel==='parameters'?'experience.parameters':'experience.notes')}</h2></div><button type="button" ref={closeButton} onClick={close} aria-label={t('experience.close')}>×</button></header>
        {panel==='parameters' ? <ControlPanel controls={resolved.controls} values={values} onChange={change} onReset={reset}/> : <>
          <PromptPanel entry={resolved} values={values} stage={null}/>
          <div className="experience-note-content">{notes}</div>
        </>}
        {panel==='parameters' ? <PromptPanel entry={resolved} values={values} stage={null}/> : null}
      </div>
    </div> : null}
  </div>
}
