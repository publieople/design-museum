/**
 * 馆标：一件 D 形展品（Design），右下角贴着它的展签。
 * 和 public/favicon.svg 是同一个图形；展签的颜色取自展厅的灯，见 global.css 的 .mark-label。
 */
export function MuseumMark({ size = 24, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path fill="currentColor" d="M5 8h18a24 24 0 0 1 0 48H5z" />
      <rect className="mark-label" x="47" y="45" width="12" height="11" />
    </svg>
  )
}
