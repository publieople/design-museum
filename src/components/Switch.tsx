interface SwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  /** 开关的可访问名；不传就指向外部标签的 labelId */
  label?: string
  labelId?: string
  className?: string
}

/** 自绘开关：滑块位置和填充都变，所以不靠颜色也看得出状态（WCAG 1.4.11） */
export function Switch({ checked, onChange, label, labelId, className = '' }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-labelledby={label ? undefined : labelId}
      onClick={() => onChange(!checked)}
      className={`inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-[var(--radius-control)] border-2 p-0.5 transition-colors duration-150 ${
        checked ? 'border-accent bg-accent' : 'border-line-strong bg-transparent'
      }${className ? ` ${className}` : ''}`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none h-full w-4 rounded-[2px] transition-transform duration-150 ${
          checked ? 'translate-x-5 bg-accent-ink' : 'translate-x-0 bg-line-strong'
        }`}
      />
    </button>
  )
}
