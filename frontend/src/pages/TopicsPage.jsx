import { useEffect, useMemo, useState } from "react"
import { useAutoAnimate } from "@formkit/auto-animate/react"
import { motion } from "framer-motion"
import { ArrowUpRight, Search } from "lucide-react"
import { fetchTopics } from "@/api/tapasyaApi"
import { LayerBadge } from "@/components/ui/badges"
import { Card, Input } from "@/components/ui/primitives"

const EASE = [0.22, 1, 0.36, 1]

const LAYER_TABS = [
  { key: "ALL", label: "All Layers" },
  { key: "CORE", label: "Layer 1 · Core" },
  { key: "INTERVIEW", label: "Layer 2 · Interview" },
  { key: "GOD_TIER", label: "Layer 3 · God-Tier" },
]

export function TopicsPage({ onNavigate, refreshKey }) {
  const [topics, setTopics] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [layer, setLayer] = useState("ALL")
  const [search, setSearch] = useState("")
  const [gridRef] = useAutoAnimate({ duration: 280 })

  useEffect(() => {
    let cancelled = false
    fetchTopics()
      .then((data) => {
        if (!cancelled) {
          setTopics(data)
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

  const totals = useMemo(() => {
    return topics.reduce(
      (acc, t) => ({
        total: acc.total + t.total,
        solved: acc.solved + t.solved,
        mastered: acc.mastered + t.mastered,
        inRevision: acc.inRevision + t.inRevision,
        pending: acc.pending + t.pending,
        subPatterns: acc.subPatterns + t.subPatternCount,
      }),
      { total: 0, solved: 0, mastered: 0, inRevision: 0, pending: 0, subPatterns: 0 }
    )
  }, [topics])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return topics.filter((t) => {
      if (layer !== "ALL" && t.layer !== layer) return false
      if (q && !t.name.toLowerCase().includes(q) && !t.slug.includes(q)) return false
      return true
    })
  }, [topics, layer, search])

  if (loading && topics.length === 0) {
    return (
      <div className="space-y-6">
        <div className="h-32 animate-pulse rounded-xl border border-border bg-card" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-44 animate-pulse rounded-xl border border-border bg-card" />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return <Card className="p-6 text-sm text-destructive">{error}</Card>
  }

  const overallPct = totals.total > 0 ? ((totals.solved / totals.total) * 100).toFixed(1) : "0.0"

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: EASE }}
      >
        <div className="font-mono-meta text-[10px] text-gold">
          Dedicated Pattern Workspaces
        </div>
        <h1 className="mt-1 font-display text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
          Pattern Topics
        </h1>
        <p className="mt-1 text-sm text-muted-foreground tabular-nums">
          Open any topic to focus exclusively on its sub-patterns, live completion bar, and problems—{topics.length} domains · {totals.subPatterns} sub-patterns · {totals.total} unique items.
        </p>
      </motion.div>

      {/* Overall Completion Bar */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: 0.04, ease: EASE }}
      >
        <Card className="p-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="font-mono-meta text-[10px] text-muted-foreground">
                Master Sheet Completion
              </div>
              <div className="mt-1 flex items-baseline gap-3">
                <span className="font-display text-4xl font-semibold tracking-tight text-foreground tabular-nums">
                  {overallPct}%
                </span>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  {totals.solved} / {totals.total} ticked
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-5 text-xs tabular-nums">
              <span className="flex items-center gap-2 text-muted-foreground">
                <span className="size-2.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                Mastered <strong className="text-foreground">{totals.mastered}</strong>
              </span>
              <span className="flex items-center gap-2 text-muted-foreground">
                <span className="size-2.5 rounded-full bg-gold" />
                In Revision <strong className="text-foreground">{totals.inRevision}</strong>
              </span>
              <span className="flex items-center gap-2 text-muted-foreground">
                <span className="size-2.5 rounded-full bg-muted-foreground/30" />
                Pending <strong className="text-foreground">{totals.pending}</strong>
              </span>
            </div>
          </div>

          <div className="mt-5 flex h-2.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-emerald-600 transition-all duration-700 dark:bg-emerald-400"
              style={{ width: `${totals.total > 0 ? (totals.mastered / totals.total) * 100 : 0}%` }}
            />
            <div
              className="h-full bg-gold transition-all duration-700"
              style={{ width: `${totals.total > 0 ? (totals.inRevision / totals.total) * 100 : 0}%` }}
            />
          </div>
        </Card>
      </motion.div>

      {/* Filter Bar */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: 0.08, ease: EASE }}
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <div className="inline-flex flex-wrap gap-1 rounded-full border border-border bg-card p-1">
          {LAYER_TABS.map((tab) => {
            const active = layer === tab.key
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setLayer(tab.key)}
                className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="topicLayerPill"
                    transition={{ type: "spring", stiffness: 440, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-gold"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            )
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Find a topic..."
            className="h-9 pl-8 text-xs"
          />
        </div>
      </motion.div>

      {/* Topic Route Cards */}
      {filtered.length === 0 ? (
        <Card className="p-12 text-center text-sm text-muted-foreground">
          No topics match your current filter.
        </Card>
      ) : (
        <div ref={gridRef} className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((topic) => {
            const masteredPct = topic.total > 0 ? (topic.mastered / topic.total) * 100 : 0
            const revisionPct = topic.total > 0 ? (topic.inRevision / topic.total) * 100 : 0

            return (
              <button
                key={topic.slug}
                type="button"
                onClick={() => onNavigate(`/topics/${topic.slug}`)}
                className="group block h-full text-left"
              >
                <Card className="flex h-full flex-col justify-between gap-5 p-5 transition-all duration-200 hover:border-gold/45 hover:bg-card/90">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-medium text-gold tabular-nums">
                          {String(topic.displayOrder).padStart(2, "0")}
                        </span>
                        <LayerBadge layer={topic.layer} />
                      </div>
                      <ArrowUpRight className="size-4 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-gold" />
                    </div>

                    <div>
                      <h2 className="font-display text-2xl font-medium leading-tight tracking-tight text-foreground transition-colors group-hover:text-gold">
                        {topic.name}
                      </h2>
                      <p className="mt-1 font-mono text-[10px] tracking-[0.06em] text-muted-foreground uppercase tabular-nums">
                        {topic.subPatternCount} sub-patterns · {topic.total} items
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {/* Live Completion Bar */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs tabular-nums">
                        <span className="text-muted-foreground">
                          <strong className="font-semibold text-foreground">{topic.solved}</strong> / {topic.total} solved
                        </span>
                        <span className="font-mono text-[11px] font-medium text-gold">
                          {topic.completionPercentage.toFixed(1)}%
                        </span>
                      </div>
                      <div className="flex h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full bg-emerald-600 transition-all duration-500 dark:bg-emerald-400"
                          style={{ width: `${masteredPct}%` }}
                        />
                        <div
                          className="h-full bg-gold transition-all duration-500"
                          style={{ width: `${revisionPct}%` }}
                        />
                      </div>
                    </div>

                    {/* Compact Difficulty Breakdown */}
                    <div className="flex flex-wrap items-center gap-3 border-t border-border/70 pt-3 font-mono text-[10px] text-muted-foreground tabular-nums">
                      {topic.easyCount > 0 && (
                        <span>
                          <span className="text-emerald-600 dark:text-emerald-400">E</span> {topic.easyCount}
                        </span>
                      )}
                      {topic.mediumCount > 0 && (
                        <span>
                          <span className="text-gold">M</span> {topic.mediumCount}
                        </span>
                      )}
                      {topic.hardCount > 0 && (
                        <span>
                          <span className="text-rose-400">H</span> {topic.hardCount}
                        </span>
                      )}
                      {topic.masterCount > 0 && (
                        <span>
                          <span className="text-[#A78BFA]">★</span> {topic.masterCount}
                        </span>
                      )}
                    </div>
                  </div>
                </Card>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
