import type { ChangeEvent } from 'react'
import { IconCheck } from './icons'

interface CheckboxProps {
  checked: boolean
  onChange: (checked: boolean) => void
  className?: string
}

/**
 * 自绘勾选框：真正的 <input type="checkbox"> 透明地盖在方块上，
 * 键盘、读屏与原生行为都保留，只把「长什么样」换掉。
 * 焦点环画在外层方块上（input 本身是透明的）。
 */
export function Checkbox({ checked, onChange, className = '' }: CheckboxProps) {
  return (
    <span
      className={`relative inline-flex size-4 shrink-0 items-center justify-center rounded-[5px] border transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${
        checked ? 'border-accent bg-accent text-accent-ink' : 'border-line-strong bg-raised'
      }${className ? ` ${className}` : ''}`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(event.target.checked)}
        className="absolute inset-0 size-full cursor-pointer appearance-none opacity-0"
      />
      {checked ? <IconCheck size={11} /> : null}
    </span>
  )
}
