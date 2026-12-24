import { useEffect, useRef, useState } from 'react'
import { useT } from '../i18n'
import { copyText } from '../lib/copy'
import { buttonClass, type ButtonClassOptions } from './Button'
import { useToast } from './Toast'
import { IconCheck, IconCopy } from './icons'

interface CopyButtonProps extends ButtonClassOptions {
  text: string
  label: string
  /** 给了才弹 toast；展台顶栏只需要按钮本身变成「已复制」 */
  toastMessage?: string
  className?: string
}

/**
 * 带成功态的复制按钮：复制成功后图标换成对勾、文案换成「已复制」，
 * 1.8 秒后回落。比弹一个 toast 更近——按钮就在手边，反馈也该在按钮上。
 */
export function CopyButton({
  text,
  label,
  toastMessage,
  className = '',
  variant = 'secondary',
  size = 'sm',
}: CopyButtonProps) {
  const t = useT()
  const { notify } = useToast()
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current)
    },
    [],
  )

  async function handleCopy() {
    const ok = await copyText(text)
    if (!ok) {
      notify(t('copy.manual'), 'error')
      return
    }
    setCopied(true)
    if (toastMessage) notify(toastMessage, 'ok')
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-live="polite"
      className={[
        buttonClass({ variant, size }),
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* 两种状态叠在同一格里交替，按钮宽度不会跟着文案变 */}
      <span aria-hidden="true" className="swap" data-swapped={copied}>
        <IconCopy size={16} />
        <IconCheck size={16} />
      </span>
      <span className="swap" data-swapped={copied}>
        <span aria-hidden={copied}>{label}</span>
        <span aria-hidden={!copied}>{t('common.copied')}</span>
      </span>
    </button>
  )
}
