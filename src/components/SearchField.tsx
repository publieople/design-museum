import { IconClose, IconSearch } from './icons'

interface SearchFieldProps {
  id?: string
  value: string
  onChange: (value: string) => void
  label: string
  clearLabel: string
  placeholder?: string
}

/** 页内过滤用的输入框：只筛当前列表，没有建议弹层（要跳词条用 SearchBox）。 */
export function SearchField({
  id,
  value,
  onChange,
  label,
  clearLabel,
  placeholder,
}: SearchFieldProps) {
  return (
    <div className="flex h-12 items-center gap-3 rounded-[var(--radius-control)] border border-line-strong bg-raised pl-3.5 pr-1.5 transition-[border-color,box-shadow] focus-within:border-ink focus-within:shadow-[0_0_0_4px_var(--accent-soft)]">
      <IconSearch size={20} className="shrink-0" />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
        placeholder={placeholder ?? label}
        className="min-w-0 flex-1 bg-transparent text-body text-ink outline-none placeholder:text-muted"
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label={clearLabel}
          className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-control)] transition-colors hover:bg-current/10"
        >
          <IconClose size={18} />
        </button>
      ) : null}
    </div>
  )
}
