import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: ReactNode
  lede?: ReactNode
  /** 导语下面一行计数或状态 */
  meta?: ReactNode
  /** 右侧操作（排序、全选之类） */
  actions?: ReactNode
}

/** 大厅里的页头：特粗标题 + 导语，没有线也没有眉题。所有页面共用同一条基线，转页时标题不跳。 */
export function PageHeader({ title, lede, meta, actions }: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6 pb-10 pt-10 sm:pt-14">
      <div className="flex min-w-0 max-w-[46rem] flex-col gap-4">
        <h1 className="text-h1">{title}</h1>
        {lede ? <p className="max-w-[40em] text-body text-ink-2">{lede}</p> : null}
        {meta ? <div className="text-caption text-muted">{meta}</div> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  )
}
