import { useId, type CSSProperties } from 'react'
import type { Control, ControlValues } from '../data/types'
import { useT } from '../i18n'
import { formatControl } from '../lib/prompt'
import { Select } from './Select'
import { Switch } from './Switch'

interface ControlPanelProps {
  controls: Control[]
  values: ControlValues
  onChange: (id: string, value: number | string | boolean) => void
  onReset: () => void
}

/**
 * 参数工作台：range / select / toggle 三种控件，全部自绘。
 * 控件只有三种是 ENTRY-SPEC 的硬规矩；这里只决定它们长什么样。
 */
export function ControlPanel({ controls, values, onChange, onReset }: ControlPanelProps) {
  const t = useT()
  const uid = useId()
  if (controls.length === 0) return null

  return (
    <section aria-label={t('control.title')} className="well p-4">
      <div className="mb-3 flex items-baseline justify-between gap-3 border-b border-line pb-2">
        <h2 className="label-mono">{t('control.title')}</h2>
        <button
          type="button"
          onClick={onReset}
          className="cursor-pointer font-mono text-[10px] uppercase tracking-[0.08em] text-muted underline decoration-dotted underline-offset-2 hover:text-accent"
        >
          {t('control.reset')}
        </button>
      </div>

      <div className="flex flex-col gap-4">
        {controls.map((control) => {
          if (control.kind === 'range') {
            const value = Number(values[control.id] ?? control.def)
            const span = control.max - control.min
            const pct = span > 0 ? ((value - control.min) / span) * 100 : 0
            return (
              <label key={control.id} className="flex flex-col gap-1">
                <span className="flex items-baseline justify-between gap-3 text-caption">
                  <span className="text-ink">{control.label}</span>
                  <span className="font-mono text-[11px] tabular-nums text-accent">
                    {formatControl(control, values)}
                  </span>
                </span>
                <input
                  type="range"
                  min={control.min}
                  max={control.max}
                  step={control.step}
                  value={value}
                  onChange={(event) => onChange(control.id, Number(event.target.value))}
                  className="range"
                  style={{ '--range-pct': `${pct}%` } as CSSProperties}
                />
                {control.hint ? <span className="text-micro text-muted">{control.hint}</span> : null}
              </label>
            )
          }

          const labelId = `${uid}-${control.id}`

          if (control.kind === 'select') {
            return (
              <div key={control.id} className="flex items-center justify-between gap-3 text-caption">
                <span id={labelId} className="text-ink">
                  {control.label}
                </span>
                <Select
                  value={String(values[control.id] ?? control.def)}
                  options={control.options.map((option) => ({
                    value: option.value,
                    label: option.label,
                  }))}
                  onChange={(next) => onChange(control.id, next)}
                  labelId={labelId}
                />
              </div>
            )
          }

          const checked = Boolean(values[control.id] ?? control.def)
          return (
            <div key={control.id} className="flex items-center justify-between gap-3 text-caption">
              <span id={labelId} className="text-ink">
                {control.label}
              </span>
              <Switch
                checked={checked}
                onChange={(next) => onChange(control.id, next)}
                labelId={labelId}
              />
            </div>
          )
        })}
      </div>
    </section>
  )
}
