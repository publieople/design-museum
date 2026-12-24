/**
 * 馆标：一根爱奥尼柱。柱头一笔画成，两端向内卷起；柱身的三道凹槽就是三根柱子。
 * 只有一种颜色，跟着文字走。小于 20 像素时涡卷会糊，标签页用的 public/favicon.svg 是少卷一圈的简化版。
 * 指到馆名时柱头从中间重新画一遍，见 global.css 的 .mark-*。
 */
export function MuseumMark({ size = 24, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path className="mark-scroll" pathLength="1" d="M14 3H6.9A5.6 5.6 0 0 0 6.9 14.2A3.7 3.7 0 0 0 6.9 6.8A1.75 1.75 0 0 0 6.9 10.3" />
      <path className="mark-scroll" pathLength="1" d="M14 3H21.1A5.6 5.6 0 0 1 21.1 14.2A3.7 3.7 0 0 1 21.1 6.8A1.75 1.75 0 0 1 21.1 10.3" />
      <path className="mark-flute" d="M8.5 18V25" />
      <path className="mark-flute" d="M14 8.5V25" />
      <path className="mark-flute" d="M19.5 18V25" />
    </svg>
  )
}
