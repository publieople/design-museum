/** 从外到里的五道门：群青 → 石绿 → 朱磦 → 胭脂 → 藤黄，越往里越亮 */
const DOORS = ['motion', 'feedback', 'type', 'visual', 'layout'] as const

/**
 * 馆标：站在第一间厅，透过一道道门望到最里面那间。
 * 五扇门底边对齐，和 public/favicon.svg 是同一个图形。
 */
export function EnfiladeMark({ size = 24, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 30 30"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {DOORS.map((hall, index) => (
        <rect
          key={hall}
          x={index * 3}
          y={index * 5}
          width={30 - index * 6}
          height={30 - index * 5}
          fill={`var(--wall-${hall})`}
        />
      ))}
    </svg>
  )
}
