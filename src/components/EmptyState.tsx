import type { ReactNode } from 'react'

/** 空态：一面还没挂东西的墙——标题 + 一句解释 + 可选操作 */
export function EmptyState({
  title,
  body,
  action,
}: {
  title: ReactNode
  body?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="flex min-h-64 flex-col items-start justify-end gap-2 rounded-[var(--radius-card)] bg-surface p-6 sm:p-8">
      <p className="max-w-[28ch] font-display text-h3 font-extrabold text-ink">{title}</p>
      {body ? <p className="max-w-[44ch] text-caption text-muted">{body}</p> : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  )
}
