import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { Clamp } from './Clamp'
import { IconCheck, IconChevronDown } from './icons'

export interface SelectOption {
  value: string
  label: string
}

/**
 * 自绘下拉：触发器是胶囊按钮，展开是一张抬起的列表。
 * 不用原生 <select>——系统控件的弹层跟着平台走，样式和圆角都对不上站内语言。
 *
 * 键盘：↑ ↓ 移动，Home / End 跳到头尾，Enter / 空格选中，Esc 收起，Tab 收起并离开。
 * 焦点始终留在触发器上，高亮项用 aria-activedescendant 报给读屏。
 */
interface SelectProps {
  value: string
  options: readonly SelectOption[]
  onChange: (value: string) => void
  /** 触发器的可访问名；不传就指向外部标签的 labelId */
  label?: string
  labelId?: string
  size?: 'sm' | 'md'
  className?: string
}

export function Select({
  value,
  options,
  onChange,
  label,
  labelId,
  size = 'sm',
  className = '',
}: SelectProps) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const buttonRef = useRef<HTMLButtonElement | null>(null)
  const current = options.find((option) => option.value === value) ?? options[0]

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false)
    }
    // 这里监听的是 document，用 DOM 的 KeyboardEvent；React 的同名类型只用于组件的 onKeyDown
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const openList = () => {
    setActive(Math.max(0, options.findIndex((option) => option.value === value)))
    setOpen(true)
  }

  const commit = (index: number) => {
    const option = options[index]
    if (option) onChange(option.value)
    setOpen(false)
    buttonRef.current?.focus()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const { key } = event
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault()
      if (!open) {
        openList()
        return
      }
      setActive((index) =>
        key === 'ArrowDown' ? (index + 1) % options.length : (index - 1 + options.length) % options.length,
      )
    } else if (key === 'Home' || key === 'End') {
      if (!open) return
      event.preventDefault()
      setActive(key === 'Home' ? 0 : options.length - 1)
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault()
      if (open) commit(active)
      else openList()
    } else if (key === 'Escape' || key === 'Tab') {
      if (open) setOpen(false)
    }
  }

  return (
    <div ref={rootRef} className={`relative inline-block ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-label={label}
        aria-labelledby={label ? undefined : labelId}
        aria-activedescendant={open ? `${id}-opt-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={handleKeyDown}
        className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-full border border-line-strong bg-raised font-medium text-ink transition-colors hover:border-ink ${
          size === 'sm' ? 'px-3 py-1.5 text-[12px]' : 'px-4 py-2.5 text-[13px]'
        }`}
      >
        <Clamp className="min-w-0">{current?.label}</Clamp>
        <IconChevronDown
          size={14}
          className={`shrink-0 text-muted transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open ? (
        <ul
          id={`${id}-list`}
          role="listbox"
          aria-label={label}
          className="absolute left-0 top-full z-40 mt-1.5 min-w-full overflow-hidden rounded-[12px] border border-line-strong bg-raised p-1 shadow-[var(--shadow-16)]"
        >
          {options.map((option, index) => {
            const selected = option.value === value
            return (
              <li
                key={option.value}
                id={`${id}-opt-${index}`}
                role="option"
                aria-selected={selected}
                onMouseEnter={() => setActive(index)}
                onClick={() => commit(index)}
                className={`flex cursor-pointer items-center gap-3 whitespace-nowrap rounded-[8px] px-2.5 py-1.5 text-[12px] transition-colors ${
                  index === active ? 'bg-surface text-ink' : 'text-ink-2'
                }`}
              >
                <span>{option.label}</span>
                {selected ? <IconCheck size={12} className="ml-auto shrink-0 text-accent" /> : null}
              </li>
            )
          })}
        </ul>
      ) : null}
    </div>
  )
}
