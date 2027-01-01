export function ProgressRing({
  value = 0,
  max = 100,
  size = 56,
  strokeWidth = 5,
  color = "var(--primary)",
  children,
}) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0
  const dashOffset = circumference * (1 - ratio)

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--muted)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.55s cubic-bezier(0.22, 1, 0.36, 1)" }}
        />
      </svg>
      {children && (
        <div className="absolute inset-0 flex items-center justify-center">
          {children}
        </div>
      )}
    </div>
  )
}

export function MasteryRing({
  mastered = 0,
  inRevision = 0,
  total = 350,
  size = 168,
  strokeWidth = 12,
}) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const safeTotal = total > 0 ? total : 1
  const totalSolved = mastered + inRevision
  const masteredLen = (mastered / safeTotal) * circumference
  const inRevLen = (inRevision / safeTotal) * circumference
  const pct = total > 0 ? ((totalSolved / total) * 100).toFixed(1) : "0.0"

  const masteredCap = inRevLen > 0 ? "butt" : "round"
  const inRevCap = masteredLen > 0 ? "butt" : "round"

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--muted)"
          strokeWidth={strokeWidth}
        />
        {inRevLen > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--primary)"
            strokeWidth={strokeWidth}
            strokeDasharray={`${inRevLen} ${circumference}`}
            strokeDashoffset={-masteredLen}
            strokeLinecap={inRevCap}
            style={{ transition: "stroke-dasharray 0.65s cubic-bezier(0.22, 1, 0.36, 1), stroke-dashoffset 0.65s cubic-bezier(0.22, 1, 0.36, 1)" }}
          />
        )}
        {masteredLen > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            strokeDasharray={`${masteredLen} ${circumference}`}
            strokeLinecap={masteredCap}
            className="stroke-emerald-600 dark:stroke-emerald-400"
            style={{ transition: "stroke-dasharray 0.65s cubic-bezier(0.22, 1, 0.36, 1)" }}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-heading text-3xl font-semibold tracking-tight text-foreground tabular-nums">
          {totalSolved}
        </span>
        <span className="text-[11px] text-muted-foreground tabular-nums">
          of {total} solved
        </span>
        <span className="mt-1.5 rounded-md bg-primary-soft px-2 py-0.5 font-heading text-[11px] font-semibold text-primary tabular-nums">
          {pct}%
        </span>
      </div>
    </div>
  )
}
