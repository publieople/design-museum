import type { ReactNode } from 'react'

/** 小标签：关键词、命中理由。code 用于 CSS 属性名这类真正的代码 */
export function Tag({ children, code = false }: { children: ReactNode; code?: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded-[var(--radius-card)] bg-surface px-2 py-0.5 text-ink-2 ${
        code ? 'font-mono text-micro' : 'text-[13px]'
      }`}
    >
      {children}
    </span>
  )
}

/** 键帽：/、Ctrl K 之类 */
export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded-[var(--radius-control)] border border-line-strong px-1 font-sans text-micro text-muted">
      {children}
    </kbd>
  )
}
