interface SwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  /** 开关的可访问名；不传就指向外部标签的 labelId */
  label?: string
  labelId?: string
  className?: string
}

/**
 * 自绘开关：胶囊轨道 + 抬起的圆片。
 * 轨道两态的差别不只是颜色——「关」是内凹的次级面，「开」是实心朱红，
 * 圆片位置也跟着变，所以不靠颜色也能看出状态（WCAG 1.4.11）。
 */
export function Switch({ checked, onChange, label, labelId, className = '' }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-labelledby={label ? undefined : labelId}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-150 ${
        checked ? 'border-accent bg-accent' : 'border-line-strong bg-surface'
      }${className ? ` ${className}` : ''}`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none size-4 rounded-full bg-raised shadow-[var(--shadow-4)] transition-transform duration-150 ${
          checked ? 'translate-x-[1.15rem]' : 'translate-x-0.5'
        }`}
      />
    </button>
  )
}
