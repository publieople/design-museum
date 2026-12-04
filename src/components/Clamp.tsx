import type { CSSProperties, ReactNode } from 'react'
import { useClamped } from '../lib/clamp'

type ClampTag = 'span' | 'p'

interface ClampProps {
  /** 横向（单行，右端渐隐）还是纵向（多行，最后一行右端渐隐） */
  axis?: 'x' | 'y'
  as?: ClampTag
  /** axis="y" 时最多显示几行（默认 2） */
  lines?: number
  className?: string
  children: ReactNode
}

/**
 * 放不下的文字：不再用省略号硬切，而是往右渐隐。
 * 只有真的放不下时才加遮罩（useClamped 量出来），放得下时一个字都不动。
 *
 * 单行用 axis="x"（自带不换行 + 裁掉溢出）；
 * 多行用 axis="y" + lines（自带 max-height 截断，不用 line-clamp——它总会补一个省略号）。
 */
export function Clamp({ axis = 'x', as = 'span', lines = 2, className = '', children }: ClampProps) {
  const [ref, clamped] = useClamped<HTMLSpanElement & HTMLParagraphElement>(axis)
  const Tag = as
  return (
    <Tag
      ref={ref}
      data-clamped={clamped ? 'true' : undefined}
      title={clamped && typeof children === 'string' ? children : undefined}
      style={axis === 'y' ? ({ '--clamp-lines': String(lines) } as CSSProperties) : undefined}
      className={`${axis === 'x' ? 'clamp-x' : 'clamp-y'}${className ? ` ${className}` : ''}`}
    >
      {children}
    </Tag>
  )
}
