import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ENTRIES, findEntry } from '../data'
import { hasLiveDemo } from '../data/live'
import { ENTRY_META } from '../data/meta'
import { categoryOf, sceneLabel } from '../data/taxonomy'
import type { ControlValues, EntryMeta, StageId } from '../data/types'
import { hasDemo } from '../demos/registry'
import { useLocale, useT } from '../i18n'
import { resolveConfusionTarget } from '../lib/confusions'
import { defaultValues } from '../lib/controls'
import { buildEntryQuery, parseEntryState, writeTunedValues } from '../lib/entryState'
import { resolveEntry, resolveMeta } from '../lib/localize'
import { interactionHintKey, shouldAutoLoop } from '../lib/loop'
import { usePrefs } from '../lib/prefs'
import { useReplayKey } from '../lib/replay'
import { Link, navigate, useRoute } from '../lib/router'
import { comparePath, liveDemoPath } from '../lib/routes'
import { similarEntries } from '../lib/similar'
import { buttonClass } from '../components/Button'
import { ControlPanel } from '../components/ControlPanel'
import { DemoRunner } from '../components/DemoRunner'
import { EmptyState } from '../components/EmptyState'
import { ErrorBoundary } from '../components/ErrorBoundary'
import { Tag } from '../components/Meta'
import { PromptPanel } from '../components/PromptPanel'
import { SpecimenPlate } from '../components/SpecimenPlate'
import { StageFrame } from '../components/StageFrame'
import { hangsOnWall, resolveStage, wallStageFor } from '../components/stageStyles'
import { IconExternal } from '../components/icons'

/** 墙下面的一节说明 */
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-h3">{title}</h2>
      {children}
    </section>
  )
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="flex list-disc flex-col gap-2 pl-5 text-ink-2 marker:text-accent">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

/**
 * 词条页：站在一件展品前面。
 * 上半页是那间厅的墙——名字、展台、参数、给 AI 的那句话都在一屏里；
 * 走下墙才是要读的东西：什么时候用、和谁容易混、哪里会踩坑。
 */
export function EntryDetailPage({ slug }: { slug?: string }) {
  const t = useT()
  const locale = useLocale()
  const route = useRoute()
  const { stage: stagePref } = usePrefs()
  const entry = findEntry(slug)

  // 初值从 URL 读一次：分享链接会带着别人调好的参数
  const [values, setValues] = useState<ControlValues>(() =>
    entry ? parseEntryState(entry, route.query).values : {},
  )
  const [stageOverride, setStageOverride] = useState<StageId | null>(() =>
    entry ? parseEntryState(entry, route.query).stage : null,
  )
  const [replayKey, replay] = useReplayKey()
  const dirty = useRef(false)

  // 参数和舞台回写到 URL（replace，不污染历史），同时记住调过的值供速查表用
  useEffect(() => {
    if (!entry) return
    const query = buildEntryQuery(entry, values, stageOverride)
    navigate(`/entry/${entry.slug}${query ? `?${query}` : ''}`, { replace: true })
    if (dirty.current) writeTunedValues(entry.slug, values)
  }, [entry, values, stageOverride])

  const resolved = useMemo(() => (entry ? resolveEntry(entry, locale) : null), [entry, locale])

  // 手写的 related 排前面，不够四件再用「同厅 + 共享标签」的推荐补齐
  const neighbours = useMemo<EntryMeta[]>(() => {
    if (!entry) return []
    const self = ENTRY_META.find((meta) => meta.slug === entry.slug)
    if (!self) return []
    const related = entry.related.flatMap(
      (relatedSlug) => ENTRY_META.find((meta) => meta.slug === relatedSlug) ?? [],
    )
    const similar = similarEntries(self, ENTRY_META, 4 + related.length, entry.related)
    return [...new Set([...related, ...similar])].slice(0, 4)
  }, [entry])

  if (!entry || !resolved) {
    return (
      <div className="page py-16">
        <div className="max-w-xl">
          <h1 className="sr-only">{t('entry.notFound')}</h1>
          <EmptyState
            title={t('entry.notFound')}
            body={t('entry.notFoundDesc', { n: ENTRIES.length })}
            action={
              <Link to="/browse" className={buttonClass({ variant: 'primary', size: 'sm' })}>
                {t('entry.browse')}
              </Link>
            }
          />
        </div>
      </div>
    )
  }

  const category = categoryOf(entry.category)
  const canHang = entry.category !== 'visual'
  const wall = stageOverride === null && hangsOnWall(entry, stagePref)
  const stage = stageOverride ?? (wall ? wallStageFor(entry) : resolveStage(entry, stagePref))
  const title = locale === 'en' ? resolved.nameEn : resolved.nameZh
  const subtitle = locale === 'en' ? resolved.nameZh : resolved.nameEn

  return (
    <article data-hall={entry.category} className="page">
      <div className="wall bleed pb-14 pt-6">
        <div>
          <header className="grid items-end gap-x-12 gap-y-4 pb-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
            <div className="flex flex-col gap-3">
              <nav aria-label="breadcrumb" className="text-caption">
                <Link to={`/browse?cat=${category.id}`} className="text-link">
                  {locale === 'en' ? category.nameEn : category.nameZh}
                </Link>
                <span className="ml-3 tabular-nums">{resolved.code}</span>
              </nav>
              <h1 className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
                <span className="text-display">{title}</span>
                <span className="text-h2 font-semibold">{subtitle}</span>
              </h1>
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-body font-medium">{resolved.oneLiner}</p>
              {resolved.aliases.length > 0 ? (
                <p className="text-caption">
                  {t('entry.aliases')}
                  {resolved.aliases.join(locale === 'en' ? ', ' : '、')}
                </p>
              ) : null}
            </div>
          </header>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-8">
            {hasDemo(entry.slug) ? (
              <ErrorBoundary label={entry.slug} message={t('error.renderFailed')}>
                <StageFrame
                  shape={entry.demo.shape}
                  stage={stage}
                  wall={wall}
                  canHang={canHang}
                  loopable={shouldAutoLoop(entry)}
                  liveHref={hasLiveDemo(entry.slug) ? liveDemoPath(entry.slug) : undefined}
                  hint={interactionHintKey(entry)}
                  onStageChange={(next) => {
                    dirty.current = true
                    setStageOverride(next)
                  }}
                  onReplay={replay}
                >
                  <DemoRunner
                    slug={entry.slug}
                    values={values}
                    stage={stage}
                    replayKey={replayKey}
                    className={entry.demo.shape === 'stage' ? 'lg:[zoom:1.3]' : ''}
                  />
                </StageFrame>
              </ErrorBoundary>
            ) : (
              <p className="niche p-8">{t('entry.demoMissing')}</p>
            )}

            <div className="flex min-w-0 flex-col gap-4">
              <ControlPanel
                controls={resolved.controls}
                values={values}
                onChange={(id, value) => {
                  dirty.current = true
                  setValues((prev) => ({ ...prev, [id]: value }))
                }}
                onReset={() => {
                  dirty.current = true
                  setValues(defaultValues(entry))
                  setStageOverride(null)
                }}
              />
              <PromptPanel entry={resolved} values={values} stage={stageOverride} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-x-16 gap-y-12 py-16 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="flex max-w-[44em] flex-col gap-12">
          <Section title={t('entry.whenToUse')}>
            <BulletList items={resolved.whenToUse} />
            <p className="text-caption text-muted">
              {t('entry.scenes')}
              {resolved.scenes
                .map((scene) => sceneLabel(scene, locale))
                .join(locale === 'en' ? ', ' : '、') || t('entry.unlimited')}
            </p>
          </Section>

          {resolved.confusions.length > 0 ? (
            <Section title={t('entry.confusions')}>
              <ul className="flex flex-col gap-6">
                {resolved.confusions.map((item) => {
                  const target = resolveConfusionTarget(item.with, ENTRY_META)
                  const targetMeta = target ? resolveMeta(target, locale) : null
                  return (
                    <li key={item.with} className="flex flex-col gap-1">
                      <p className="font-semibold">{t('entry.confusionWith', { x: item.with })}</p>
                      <p className="text-ink-2">{item.diff}</p>
                      {targetMeta ? (
                        <Link
                          to={comparePath(entry.slug, targetMeta.slug)}
                          className="text-link self-start text-caption text-accent"
                        >
                          {t('entry.openCompare', {
                            x: locale === 'en' ? targetMeta.nameEn : targetMeta.nameZh,
                          })}
                        </Link>
                      ) : null}
                    </li>
                  )
                })}
              </ul>
            </Section>
          ) : null}

          {resolved.pitfalls.length > 0 ? (
            <Section title={t('entry.pitfalls')}>
              <BulletList items={resolved.pitfalls} />
            </Section>
          ) : null}

          <Section title={t('entry.reducedMotion')}>
            <p className="text-ink-2">{resolved.reducedMotion}</p>
          </Section>
        </div>

        <div className="flex min-w-0 flex-col gap-12">
          {resolved.spec.length > 0 ? (
            <Section title={t('entry.spec')}>
              <dl className="flex flex-col text-caption">
                {resolved.spec.map((item) => (
                  <div
                    key={item.label}
                    className="flex justify-between gap-6 border-b border-line py-2 first:pt-0"
                  >
                    <dt className="shrink-0 text-muted">{item.label}</dt>
                    <dd className="text-right font-medium">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </Section>
          ) : null}

          <Section title={t('entry.keywords')}>
            <ul className="flex flex-wrap gap-1.5">
              {resolved.keywords.map((keyword) => (
                <li key={keyword}>
                  <Tag>{keyword}</Tag>
                </li>
              ))}
            </ul>
          </Section>

          <Section title={t('entry.refs')}>
            <ul className="flex flex-col gap-1.5 text-caption">
              {resolved.refs.map((ref) => (
                <li key={ref.url}>
                  <a href={ref.url} target="_blank" rel="noreferrer" className="text-link">
                    {ref.label}
                    <IconExternal size={13} className="ml-1 inline align-[-0.1em]" />
                  </a>
                </li>
              ))}
            </ul>
          </Section>
        </div>
      </div>

      {neighbours.length > 0 ? (
        <section className="flex flex-col gap-6 pb-20">
          <h2 className="text-h2">{t('entry.similar')}</h2>
          <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
            {neighbours.map((item) => (
              <SpecimenPlate key={item.slug} entry={item} />
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  )
}
