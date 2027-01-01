import { cn } from "@/lib/utils"
import { PlatformLogo } from "@/components/brand/PlatformLogos"

const DIFFICULTY_STYLES = {
  EASY: "border-emerald-600/25 bg-emerald-500/8 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300",
  MEDIUM: "border-[#8C6A1D]/30 bg-[#8C6A1D]/10 text-[#6F5212] dark:border-[#D4AF37]/30 dark:bg-[#D4AF37]/10 dark:text-[#E8D5B5]",
  HARD: "border-[#4A1525]/30 bg-[#4A1525]/10 text-[#6D1F37] dark:border-[#C25A75]/35 dark:bg-[#4A1525]/45 dark:text-[#F0B4C2]",
}

const STATUS_STYLES = {
  PENDING: "border-border bg-muted text-muted-foreground",
  SOLVED: "border-[#8C6A1D]/30 bg-[#8C6A1D]/10 text-[#6F5212] dark:border-[#D4AF37]/30 dark:bg-[#D4AF37]/10 dark:text-[#E8D5B5]",
  MASTERED: "border-emerald-600/25 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300",
}

const SOLVE_MODE_LABELS = {
  INDEPENDENT: "Independent",
  USED_HINT: "With Hint",
  READ_SOLUTION: "Read Solution",
}

function Pill({ className, children }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[10px] font-medium tracking-[0.06em] uppercase whitespace-nowrap",
        className
      )}
    >
      {children}
    </span>
  )
}

export function DifficultyBadge({ difficulty }) {
  const label = difficulty ? difficulty[0] + difficulty.slice(1).toLowerCase() : ""
  return <Pill className={DIFFICULTY_STYLES[difficulty]}>{label}</Pill>
}

export function PlatformPill({ platform, href, className }) {
  const label = platform === "LEETCODE" ? "LeetCode" : "GeeksforGeeks"
  const logoClass = platform === "LEETCODE" ? "size-[18px]" : "size-[22px]"
  const inner = <PlatformLogo platform={platform} className={cn(logoClass, "shrink-0")} />
  const styles = cn(
    "inline-flex items-center justify-center text-foreground transition-transform duration-150 hover:scale-110",
    className
  )

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        title={`Open on ${label}`}
        aria-label={`Open on ${label}`}
        className={styles}
      >
        {inner}
      </a>
    )
  }
  return (
    <span title={label} aria-label={label} className={styles}>
      {inner}
    </span>
  )
}

export function StatusBadge({ status }) {
  const labels = {
    PENDING: "Pending",
    SOLVED: "In Revision",
    MASTERED: "Mastered",
  }
  return <Pill className={STATUS_STYLES[status]}>{labels[status] || status}</Pill>
}

export function SolveModeLabel({ mode }) {
  if (!mode) return <span className="text-muted-foreground">—</span>
  return (
    <span className="text-xs font-medium text-foreground/85">
      {SOLVE_MODE_LABELS[mode] || mode}
    </span>
  )
}
