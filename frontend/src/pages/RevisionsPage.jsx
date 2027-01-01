import { useCallback, useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Award, CalendarClock, CheckCircle2, ExternalLink, RefreshCw } from "lucide-react"
import { fetchRevisions } from "@/api/tapasyaApi"
import { LogAttemptModal } from "@/components/modals/LogAttemptModal"
import { DifficultyBadge, PlatformPill, SolveModeLabel } from "@/components/ui/badges"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/primitives"

const EASE = [0.22, 1, 0.36, 1]

export function RevisionsPage({ onDataChanged }) {
  const [queue, setQueue] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [activeQuestion, setActiveQuestion] = useState(null)
  const [refreshTick, setRefreshTick] = useState(0)

  const reloadQueue = useCallback(() => {
    setRefreshTick((t) => t + 1)
  }, [])

  useEffect(() => {
    let cancelled = false
    fetchRevisions()
      .then((data) => {
        if (!cancelled) {
          setQueue(data)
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
  }, [refreshTick])

  const handleSaved = () => {
    reloadQueue()
    onDataChanged?.()
  }

  if (loading && !queue) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl border border-border bg-card" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-xl border border-border bg-card" />
      </div>
    )
  }

  if (error) {
    return <Card className="p-6 text-sm text-destructive">{error}</Card>
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: EASE }}
        className="flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-[26px]">
            Revision Queue
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Read Solution (+2d) · With Hint (+4d) · Independent #1 (+7d) · Independent #2 (Mastered)
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={reloadQueue}>
          <RefreshCw className="size-3.5" />
          Refresh
        </Button>
      </motion.div>

      {/* Summary Cards */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, delay: 0.05, ease: EASE }}
        className="grid gap-4 sm:grid-cols-3"
      >
        <Card className="flex items-center gap-4 p-5">
          <div className="flex size-10 items-center justify-center rounded-lg border border-primary/15 bg-primary-soft text-primary">
            <RefreshCw className="size-4" />
          </div>
          <div>
            <div className="font-heading text-2xl font-semibold tracking-tight text-foreground tabular-nums">
              {queue.dueCount}
            </div>
            <div className="text-xs text-muted-foreground">Due today &amp; overdue</div>
          </div>
        </Card>
        <Card className="flex items-center gap-4 p-5">
          <div className="flex size-10 items-center justify-center rounded-lg border border-gold/25 bg-gold-soft text-gold">
            <CalendarClock className="size-4" />
          </div>
          <div>
            <div className="font-heading text-2xl font-semibold tracking-tight text-foreground tabular-nums">
              {queue.upcomingCount}
            </div>
            <div className="text-xs text-muted-foreground">Scheduled upcoming</div>
          </div>
        </Card>
        <Card className="flex items-center gap-4 p-5">
          <div className="flex size-10 items-center justify-center rounded-lg border border-emerald-600/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
            <Award className="size-4" />
          </div>
          <div>
            <div className="font-heading text-2xl font-semibold tracking-tight text-foreground tabular-nums">
              {queue.masteredCount}
            </div>
            <div className="text-xs text-muted-foreground">Mastered &amp; retired</div>
          </div>
        </Card>
      </motion.div>

      {/* Due Today & Overdue */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, delay: 0.1, ease: EASE }}
      >
        <Card className="overflow-hidden">
          <div className="border-b border-border bg-muted/30 px-5 py-3.5">
            <h2 className="font-heading text-sm font-semibold tracking-tight text-foreground">
              Due Today &amp; Overdue
            </h2>
          </div>
          {queue.dueQuestions.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
              <CheckCircle2 className="size-9 text-primary/70" />
              <p className="font-heading text-sm font-semibold text-foreground">All caught up</p>
              <p className="max-w-sm text-xs text-muted-foreground">
                No problems are due for revision right now. Solve new problems from the bank to build your schedule.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border/80">
              {queue.dueQuestions.map((item) => (
                <div
                  key={item.externalKey}
                  className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-muted/20"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-heading text-xs font-semibold text-muted-foreground tabular-nums">
                        {item.externalKey}
                      </span>
                      <a
                        href={item.problemUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="group font-medium text-foreground transition-colors hover:text-primary"
                      >
                        {item.title}
                        <ExternalLink className="ml-1 inline size-3 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                      </a>
                      {item.overdueDays > 0 ? (
                        <span className="rounded bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary tabular-nums">
                          {item.overdueDays}d overdue
                        </span>
                      ) : (
                        <span className="rounded bg-gold-soft px-2 py-0.5 text-[11px] font-semibold text-gold">
                          Due today
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground">
                      <PlatformPill platform={item.platform} href={item.problemUrl} />
                      <DifficultyBadge difficulty={item.difficulty} />
                      <span>·</span>
                      <span>{item.patterns.map((p) => p.name).join(" · ")}</span>
                      <span>·</span>
                      <span>Last: <SolveModeLabel mode={item.lastSolveMode} /></span>
                      <span>·</span>
                      <span className="tabular-nums">Streak {item.independentStreak}/2</span>
                    </div>
                  </div>
                  <Button size="sm" onClick={() => setActiveQuestion(item)}>
                    Mark Reviewed
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </motion.div>

      {/* Upcoming Schedule */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, delay: 0.14, ease: EASE }}
      >
        <Card className="overflow-hidden">
          <div className="border-b border-border bg-muted/30 px-5 py-3.5">
            <h2 className="font-heading text-sm font-semibold tracking-tight text-foreground">
              Upcoming Schedule
            </h2>
          </div>
          {queue.upcomingQuestions.length === 0 ? (
            <div className="px-6 py-10 text-center text-xs text-muted-foreground">
              No future revisions scheduled yet.
            </div>
          ) : (
            <div className="divide-y divide-border/80">
              {queue.upcomingQuestions.map((item) => (
                <div
                  key={item.externalKey}
                  className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-muted/20"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-heading text-xs font-medium text-muted-foreground tabular-nums">
                        {item.externalKey}
                      </span>
                      <a
                        href={item.problemUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm font-medium text-foreground transition-colors hover:text-primary"
                      >
                        {item.title}
                      </a>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <PlatformPill platform={item.platform} href={item.problemUrl} />
                      <DifficultyBadge difficulty={item.difficulty} />
                      <span>·</span>
                      <span>Last: <SolveModeLabel mode={item.lastSolveMode} /></span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-md border border-border bg-muted/50 px-2.5 py-1 font-heading text-xs font-medium text-foreground tabular-nums">
                      {item.nextRevisionAt}
                    </span>
                    <Button variant="outline" size="sm" onClick={() => setActiveQuestion(item)}>
                      Review Early
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </motion.div>

      <LogAttemptModal
        question={activeQuestion}
        onClose={() => setActiveQuestion(null)}
        onSaved={handleSaved}
      />
    </div>
  )
}
