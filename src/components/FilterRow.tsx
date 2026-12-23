import type { ReactNode } from 'react'

export interface FilterOption {
  value: string
  label: string
  /** 悬停时用原生 title 给一句解释，不额外占版面 */
  hint?: string
}

interface FilterRowProps {
  /** 这一组的标题，通常是问题或类名 */
  legend: ReactNode
  options: FilterOption[]
  selected: string[]
  onToggle: (value: string) => void
  /** lg：感觉导航里的大号答案 */
  size?: 'md' | 'lg'
  className?: string
}

/**
 * 一组可多选的筛选片。
 *
 * 单选也走它：已选中再点一次即取消，由页面决定更新哪个 URL 参数。
 * 选中态是整块填实，不只换文字颜色。
 */
export function FilterRow({
  legend,
  options,
  selected,
  onToggle,
  size = 'md',
  className = '',
}: FilterRowProps) {
  const large = size === 'lg'
  return (
    <fieldset className={`min-w-0 border-0 p-0${className ? ` ${className}` : ''}`}>
      <legend className={large ? 'mb-3 font-display text-h2 font-extrabold' : 'label-mono mb-2'}>
        {legend}
      </legend>
      <div className={`flex flex-wrap ${large ? 'gap-2' : 'gap-1.5'}`}>
        {options.map((option) => {
          const active = selected.includes(option.value)
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              title={option.hint}
              onClick={() => onToggle(option.value)}
              className={`cursor-pointer rounded-[var(--radius-control)] transition-colors ${
                large ? 'px-4 py-2 text-[1.0625rem] font-semibold' : 'px-2.5 py-1 text-caption'
              } ${
                active
                  ? 'bg-accent text-accent-ink'
                  : 'bg-current/8 text-ink hover:bg-current/16'
              }`}
            >
              {option.label}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
