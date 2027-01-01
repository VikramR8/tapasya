import { cn } from "@/lib/utils"
import { PlatformLogo } from "@/components/brand/PlatformLogos"

const DIFFICULTY_STYLES = {
  EASY: "border-emerald-600/25 bg-emerald-500/8 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300",
  MEDIUM: "border-[#0284C7]/30 bg-[#0284C7]/10 text-[#0369A1] dark:border-[#38BDF8]/30 dark:bg-[#38BDF8]/12 dark:text-[#7DD3FC]",
  HARD: "border-rose-600/25 bg-rose-500/10 text-rose-700 dark:border-rose-400/35 dark:bg-rose-500/12 dark:text-rose-300",
  MASTER: "border-[#7C3AED]/35 bg-[#7C3AED]/10 text-[#5B21B6] dark:border-[#A78BFA]/45 dark:bg-[#A78BFA]/15 dark:text-[#DDD6FE]",
}

const STATUS_STYLES = {
  PENDING: "border-border bg-muted text-muted-foreground",
  SOLVED: "border-[#0284C7]/30 bg-[#0284C7]/10 text-[#0369A1] dark:border-[#38BDF8]/30 dark:bg-[#38BDF8]/12 dark:text-[#7DD3FC]",
  MASTERED: "border-emerald-600/25 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300",
}

const LAYER_STYLES = {
  CORE: "border-slate-500/25 bg-slate-500/10 text-slate-700 dark:border-[#E2E8F0]/22 dark:bg-[#E2E8F0]/8 dark:text-[#E2E8F0]",
  INTERVIEW: "border-[#0284C7]/30 bg-[#0284C7]/10 text-[#0369A1] dark:border-[#38BDF8]/35 dark:bg-[#38BDF8]/12 dark:text-[#38BDF8]",
  GOD_TIER: "border-[#7C3AED]/35 bg-[#7C3AED]/12 text-[#5B21B6] dark:border-[#A78BFA]/45 dark:bg-[#A78BFA]/15 dark:text-[#A78BFA]",
}

const LAYER_LABELS = {
  CORE: "L1 · Core",
  INTERVIEW: "L2 · Interview",
  GOD_TIER: "L3 · God-Tier",
}

const PLATFORM_LABELS = {
  LEETCODE: "LeetCode",
  GFG: "GeeksforGeeks",
  CSES: "CSES",
  CP_ALGORITHMS: "CP-Algorithms",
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

export function LayerBadge({ layer, className }) {
  if (!layer) return null
  return (
    <Pill className={cn(LAYER_STYLES[layer], className)}>
      {LAYER_LABELS[layer] || layer}
    </Pill>
  )
}

export function PlatformPill({ platform, href, className }) {
  const label = PLATFORM_LABELS[platform] || platform
  const logoClass = platform === "GFG" ? "size-[22px]" : "size-[18px]"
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
