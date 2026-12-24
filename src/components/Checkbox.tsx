import type { ChangeEvent } from 'react'
import { IconCheck } from './icons'

interface CheckboxProps {
  checked: boolean
  onChange: (checked: boolean) => void
  className?: string
}

/**
 * 自绘勾选框：真正的 <input type="checkbox"> 透明地盖在方块上，
 * 键盘、读屏、原生行为都保留；只画「选中是什么样」这件事。
 * 焦点环画在外层方块上（input 本身是透明的）。
 */
export function Checkbox({ checked, onChange, className = '' }: CheckboxProps) {
  return (
    <span
      className={`relative inline-flex size-5 shrink-0 items-center justify-center rounded-[var(--radius-card)] border-2 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink ${
        checked ? 'border-accent bg-accent text-accent-ink' : 'border-line-strong'
      }${className ? ` ${className}` : ''}`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(event.target.checked)}
        className="absolute inset-0 size-full cursor-pointer appearance-none opacity-0"
      />
      {checked ? <IconCheck size={14} /> : null}
    </span>
  )
}
