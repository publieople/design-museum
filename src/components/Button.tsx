import type { ButtonHTMLAttributes } from 'react'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost'
export type ButtonSize = 'sm' | 'md'

// 次操作与幽灵按钮用 currentColor：同一个按钮放在灰泥白、展签、任何一面墙上都读得出来
const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'border-transparent bg-accent text-accent-ink hover:bg-accent/85',
  secondary: 'border-current/45 bg-transparent hover:border-current hover:bg-current/8',
  ghost: 'border-transparent bg-transparent hover:bg-current/10',
}

const SIZES: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-3.5 py-1.5 text-caption',
  md: 'min-h-11 px-5 py-2 text-body',
}

export interface ButtonClassOptions {
  variant?: ButtonVariant
  size?: ButtonSize
}

/**
 * 给 <Link> 这类元素穿上同一套按钮时用这个函数取类名，
 * 保证 primary / secondary / ghost 只在这里定义一次。
 */
// oxlint-disable-next-line react/only-export-components
export function buttonClass({ variant = 'primary', size = 'md' }: ButtonClassOptions = {}): string {
  return [
    'inline-flex cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-control)] border',
    'font-semibold leading-tight no-underline transition-[color,background-color,border-color,scale] duration-150 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50',
    VARIANTS[variant],
    SIZES[size],
  ].join(' ')
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
}

export function Button({ variant, size, className = '', type = 'button', ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={className ? `${buttonClass({ variant, size })} ${className}` : buttonClass({ variant, size })}
      {...rest}
    />
  )
}
