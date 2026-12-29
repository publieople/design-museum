import { useState } from 'react'
import type { ControlValues, StageId } from '../data/types'
import { useT } from '../i18n'
import { entryLink } from '../lib/entryState'
import type { ResolvedEntry } from '../lib/localize'
import { buildPrompt } from '../lib/prompt'
import { CopyButton } from './CopyButton'

type Tab = 'zh' | 'en' | 'link'

interface PromptPanelProps {
  entry: ResolvedEntry
  values: ControlValues
  /** 用户没指定背景时不写进分享链接 */
  stage: StageId | null
  archive?: boolean
}

/**
 * 词条页的出口：把调好的东西变成一句 AI 能用的话。
 * 三个页签同时都在 DOM 里，非当前页签用 hidden 藏住——
 * 预渲染要保证三种文案都存在，切换只是显隐，不重新挂载。
 */
export function PromptPanel({ entry, values, stage, archive = false }: PromptPanelProps) {
  const t = useT()
  const [tab, setTab] = useState<Tab>('zh')
  const prompt = buildPrompt(entry, values)
  const link = entryLink(entry, values, stage, archive)

  const tabs = [
    {
      id: 'zh',
      label: t('entry.tabZh'),
      text: prompt.zh,
      copy: t('prompt.copyZh'),
      toast: t('prompt.toastZh'),
      className: 'whitespace-pre-wrap text-caption leading-relaxed',
    },
    {
      id: 'en',
      label: t('entry.tabEn'),
      text: prompt.en,
      copy: t('prompt.copyEn'),
      toast: t('prompt.toastEn'),
      className: 'break-words text-caption leading-relaxed',
    },
    {
      id: 'link',
      label: t('entry.tabLink'),
      text: link,
      copy: t('prompt.copyLink'),
      toast: t('prompt.toastLink'),
      className: 'break-all font-mono text-micro',
    },
  ] as const

  return (
    <section aria-label={t('prompt.title')} className="border-t border-line py-5">
      <h2 className="text-h3">{t('prompt.title')}</h2>
      <p className="text-micro text-muted">
        {entry.controls.length > 0 ? t('prompt.live') : t('prompt.fixed')}
      </p>

      <div role="tablist" aria-label={t('entry.output')} className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`prompt-tab-${item.id}`}
            aria-selected={tab === item.id}
            aria-controls={`prompt-panel-${item.id}`}
            onClick={() => setTab(item.id)}
            className={`cursor-pointer border-b-2 py-1 text-caption transition-colors ${
              tab === item.id
                ? 'border-accent font-semibold'
                : 'border-transparent text-muted hover:text-ink'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tabs.map((item) => (
        <div
          key={item.id}
          role="tabpanel"
          id={`prompt-panel-${item.id}`}
          aria-labelledby={`prompt-tab-${item.id}`}
          hidden={tab !== item.id}
          className="mt-3"
        >
          <p className={`well scroll-thin max-h-44 overflow-y-auto px-4 py-3 ${item.className}`}>{item.text}</p>
          {item.id === 'link' ? (
            <p className="mt-2 text-micro text-muted">{t('prompt.shareHint')}</p>
          ) : null}
          <CopyButton
            text={item.text}
            label={item.copy}
            toastMessage={item.toast}
            variant="primary"
            size="md"
            className="mt-3 w-full"
          />
        </div>
      ))}
    </section>
  )
}
