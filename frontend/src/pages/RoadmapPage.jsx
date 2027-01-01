import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { ArrowUpRight, ChevronDown, ChevronRight } from "lucide-react"
import { fetchDashboard } from "@/api/tapasyaApi"
import { LayerBadge } from "@/components/ui/badges"
import { Card } from "@/components/ui/primitives"

const EASE = [0.22, 1, 0.36, 1]

export function RoadmapPage({ onNavigate, onFilterProblems, refreshKey }) {
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [expanded, setExpanded] = useState(() => new Set())

  useEffect(() => {
    let cancelled = false
    fetchDashboard()
      .then((data) => {
        if (!cancelled) {
          setDashboard(data)
          setError("")
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [refreshKey])

  const toggleExpand = (slug) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(slug)) next.delete(slug)
      else next.add(slug)
      return next
    })
  }

  if (loading && !dashboard) {
    return (
      <div className="space-y-4">
        <div className="h-28 animate-pulse rounded-xl border border-border bg-card" />
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-xl border border-border bg-card" />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return <Card className="p-6 text-sm text-destructive">{error}</Card>
  }

  const domains = dashboard.byDomain || []
  const totalPatterns = domains.reduce((sum, d) => sum + (d.patterns?.length || 0), 0)

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: EASE }}
      >
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-[26px]">
          DSA Roadmap
        </h1>
        <p className="mt-1 text-sm text-muted-foreground tabular-nums">
          Structured mastery across {domains.length} core domains and {totalPatterns} problem-solving patterns.
        </p>
      </motion.div>

      {/* Overall Progression Banner */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, delay: 0.05, ease: EASE }}
      >
        <Card className="p-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-muted-foreground">Overall Sheet Completion</div>
              <div className="mt-1 flex items-baseline gap-2.5">
                <span className="font-heading text-3xl font-semibold tracking-tight text-foreground tabular-nums">
                  {dashboard.completionPercentage}%
                </span>
                <span className="text-sm text-muted-foreground tabular-nums">
                  {dashboard.solvedCount} of {dashboard.totalQuestions} problems solved
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-5 text-xs">
              <div className="flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                <span className="text-muted-foreground tabular-nums">
                  Mastered <strong className="text-foreground">{dashboard.masteredCount}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-primary" />
                <span className="text-muted-foreground tabular-nums">
                  In Revision <strong className="text-foreground">{dashboard.inRevisionCount}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-muted" />
                <span className="text-muted-foreground tabular-nums">
                  Pending <strong className="text-foreground">{dashboard.pendingCount}</strong>
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 flex h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-emerald-600 transition-all duration-700 dark:bg-emerald-400"
              style={{ width: `${(dashboard.masteredCount / (dashboard.totalQuestions || 1)) * 100}%` }}
            />
            <div
              className="h-full bg-primary transition-all duration-700"
              style={{ width: `${(dashboard.inRevisionCount / (dashboard.totalQuestions || 1)) * 100}%` }}
            />
          </div>
        </Card>
      </motion.div>

      {/* Domain Cards Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {domains.map((domain, index) => {
          const isOpen = expanded.has(domain.slug)
          const pct = domain.total > 0 ? Math.round((domain.solved / domain.total) * 100) : 0
          const masteredPct = domain.total > 0 ? (domain.mastered / domain.total) * 100 : 0
          const revisionPct = domain.total > 0 ? ((domain.solved - domain.mastered) / domain.total) * 100 : 0

          return (
            <motion.div
              key={domain.slug}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, delay: Math.min(0.28, 0.08 + index * 0.025), ease: EASE }}
            >
              <Card className="overflow-hidden">
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] font-semibold text-gold tabular-nums">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <h2 className="truncate font-heading text-xl font-semibold tracking-tight text-foreground">
                          {domain.name}
                        </h2>
                        <LayerBadge layer={domain.layer} />
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground tabular-nums">
                        {domain.solved} / {domain.total} solved · {domain.mastered} mastered · {domain.patterns?.length || 0} patterns
                      </p>
                    </div>
                    <span className="font-heading text-lg font-semibold text-foreground tabular-nums">
                      {pct}%
                    </span>
                  </div>

                  {/* Stacked Progress Bar */}
                  <div className="mt-4 flex h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full bg-emerald-600 transition-all duration-500 dark:bg-emerald-400"
                      style={{ width: `${masteredPct}%` }}
                    />
                    <div
                      className="h-full bg-primary transition-all duration-500"
                      style={{ width: `${revisionPct}%` }}
                    />
                  </div>

                  {/* Actions */}
                  <div className="mt-4 flex items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => toggleExpand(domain.slug)}
                      className="inline-flex items-center gap-1 font-medium text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {isOpen ? (
                        <ChevronDown className="size-3.5" />
                      ) : (
                        <ChevronRight className="size-3.5" />
                      )}
                      {isOpen ? "Hide patterns" : "View patterns"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate
                          ? onNavigate(`/topics/${domain.slug}`)
                          : onFilterProblems?.({ domain: domain.slug })
                      }
                      className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                    >
                      Open topic
                      <ArrowUpRight className="size-3.5" />
                    </button>
                  </div>
                </div>

                {isOpen && domain.patterns?.length > 0 && (
                  <div className="divide-y divide-border/70 border-t border-border bg-muted/20">
                    {domain.patterns.map((pat) => {
                      const patPct = pat.total > 0 ? Math.round((pat.solved / pat.total) * 100) : 0
                      return (
                        <button
                          key={pat.slug}
                          type="button"
                          onClick={() =>
                            onFilterProblems?.({ domain: domain.slug, pattern: pat.slug })
                          }
                          className="flex w-full items-center justify-between gap-3 px-5 py-2.5 text-left text-xs transition-colors hover:bg-muted/50"
                        >
                          <span className="truncate font-medium text-foreground">{pat.name}</span>
                          <div className="flex shrink-0 items-center gap-3">
                            <div className="hidden h-1 w-16 overflow-hidden rounded-full bg-muted sm:block">
                              <div
                                className="h-full rounded-full bg-primary"
                                style={{ width: `${patPct}%` }}
                              />
                            </div>
                            <span className="w-11 text-right text-muted-foreground tabular-nums">
                              {pat.solved}/{pat.total}
                            </span>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                )}
              </Card>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
