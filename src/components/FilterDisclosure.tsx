import type { ReactNode } from 'react'
import { IconChevronDown } from './icons'

interface FilterDisclosureProps {
  /** 面板标题，例如「筛选」 */
  label: ReactNode
  /** 已选条件摘要，例如「3 个条件」；没有筛选时不传 */
  activeLabel?: ReactNode
  clearLabel?: ReactNode
  onClear?: () => void
  /** 有筛选时默认展开，让用户直接看到自己选了什么 */
  openByDefault?: boolean
  children: ReactNode
}

/**
 * 可折叠的筛选面板。
 *
 * 用原生 <details>：预渲染就能展开/收起，不依赖 JS；键盘行为也和用户的预期一致。
 */
export function FilterDisclosure({
  label,
  activeLabel,
  clearLabel,
  onClear,
  openByDefault = false,
  children,
}: FilterDisclosureProps) {
  return (
    <details className="disclosure group" open={openByDefault || undefined}>
      <summary className="flex w-fit cursor-pointer list-none items-center gap-2 rounded-[var(--radius-control)] py-1.5 text-caption font-semibold [&::-webkit-details-marker]:hidden">
        <IconChevronDown
          size={18}
          className="transition-transform duration-150 group-open:rotate-180"
        />
        <span>{label}</span>
        {activeLabel ? <span className="font-normal">{activeLabel}</span> : null}
        {onClear && clearLabel && activeLabel ? (
          <button
            type="button"
            onClick={(event) => {
              event.preventDefault()
              event.stopPropagation()
              onClear()
            }}
            className="text-link ml-2 cursor-pointer font-normal"
          >
            {clearLabel}
          </button>
        ) : null}
      </summary>
      <div className="grid gap-x-10 gap-y-6 pb-4 pt-4 md:grid-cols-2 xl:grid-cols-4">{children}</div>
    </details>
  )
}
