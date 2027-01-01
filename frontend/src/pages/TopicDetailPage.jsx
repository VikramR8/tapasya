import { useCallback, useEffect, useMemo, useState } from "react"
import { useAutoAnimate } from "@formkit/auto-animate/react"
import { motion } from "framer-motion"
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  FilterX,
  Search,
  StickyNote,
} from "lucide-react"
import { fetchTopicDetail, logQuestionAttempt } from "@/api/tapasyaApi"
import { LogAttemptModal } from "@/components/modals/LogAttemptModal"
import { DifficultyBadge, LayerBadge, PlatformPill, StatusBadge } from "@/components/ui/badges"
import { Button } from "@/components/ui/button"
import { Card, Input, Select } from "@/components/ui/primitives"
import { useToast } from "@/context/ToastContext"

const EASE = [0.22, 1, 0.36, 1]

function SubPatternSection({
  group,
  isCollapsed,
  onToggleCollapse,
  revealedTricks,
  onToggleTrick,
  tickingKey,
  onQuickTick,
  onOpenModal,
}) {
  const [bodyRef] = useAutoAnimate({ duration: 240 })
  const masteredPct = group.total > 0 ? (group.mastered / group.total) * 100 : 0
  const revisionPct = group.total > 0 ? (group.inRevision / group.total) * 100 : 0

  return (
    <Card className="overflow-hidden">
      <button
        type="button"
        onClick={onToggleCollapse}
        className="flex w-full flex-wrap items-center justify-between gap-4 border-b border-border/80 bg-muted/30 px-5 py-4 text-left transition-colors hover:bg-muted/55"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {isCollapsed ? (
            <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
          ) : (
            <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-display text-xl font-medium tracking-tight text-foreground">
                {group.name}
              </span>
              {group.layer === "GOD_TIER" && <LayerBadge layer="GOD_TIER" />}
            </div>
            <div className="font-mono text-[10px] text-muted-foreground tabular-nums">
              {group.solved} of {group.total} solved · {group.mastered} mastered
            </div>
          </div>
        </div>

        {/* Sub-Pattern Completion Bar */}
        <div className="flex items-center gap-3">
          <div className="flex h-2 w-32 overflow-hidden rounded-full bg-muted sm:w-44">
            <div
              className="h-full bg-emerald-600 transition-all duration-500 dark:bg-emerald-400"
              style={{ width: `${masteredPct}%` }}
            />
            <div
              className="h-full bg-gold transition-all duration-500"
              style={{ width: `${revisionPct}%` }}
            />
          </div>
          <span className="w-12 text-right font-mono text-xs font-medium text-gold tabular-nums">
            {group.completionPercentage.toFixed(0)}%
          </span>
        </div>
      </button>

      <div ref={bodyRef}>
        {!isCollapsed && (
          <div className="divide-y divide-border/70">
            {group.questions.map((q) => {
              const isPending = q.status === "PENDING"
              const isMastered = q.status === "MASTERED"
              const trickOpen = revealedTricks.has(q.externalKey)
              const busy = tickingKey === q.externalKey

              return (
                <div
                  key={q.externalKey}
                  className="px-5 py-3.5 transition-colors hover:bg-muted/20"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    {/* Left: Tick + Key + Title + Trick toggle */}
                    <div className="flex min-w-0 flex-1 items-start gap-3.5">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => (isPending ? onQuickTick(q) : onOpenModal(q))}
                        title={
                          isPending
                            ? "Quick tick as Independent (+7d)"
                            : isMastered
                              ? "Mastered — click to review or reset"
                              : "In Revision — click to log next attempt"
                        }
                        aria-label={isPending ? `Mark ${q.title} solved` : `Update ${q.title}`}
                        className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border transition-all duration-200 disabled:opacity-50 ${
                          isMastered
                            ? "border-emerald-600 bg-emerald-600 text-white dark:border-emerald-400 dark:bg-emerald-400 dark:text-[#0B1120]"
                            : !isPending
                              ? "border-gold bg-gold text-[#0B1120]"
                              : "border-input bg-background/60 hover:border-gold"
                        }`}
                      >
                        {!isPending && <Check className="size-3.5" strokeWidth={2.6} />}
                      </button>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                            {q.externalKey}
                          </span>
                          <a
                            href={q.problemUrl}
                            target="_blank"
                            rel="noreferrer"
                            className={`group text-sm font-medium transition-colors hover:text-gold ${
                              isMastered ? "text-muted-foreground" : "text-foreground"
                            }`}
                          >
                            {q.title}
                            <ExternalLink className="ml-1 inline size-3 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                          </a>
                          {q.notes && (
                            <StickyNote
                              className="size-3.5 shrink-0 text-gold"
                              title="Has personal notes"
                            />
                          )}
                        </div>

                        {q.keyTrick && (
                          <div>
                            <button
                              type="button"
                              onClick={() => onToggleTrick(q.externalKey)}
                              className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.06em] text-muted-foreground uppercase transition-colors hover:text-gold"
                            >
                              {trickOpen ? <EyeOff className="size-3" /> : <Eye className="size-3" />}
                              {trickOpen ? "Hide trick" : "Reveal trick"}
                            </button>
                            {trickOpen && (
                              <p className="mt-1.5 rounded-lg border border-gold/20 bg-background/60 px-3 py-2 text-xs leading-relaxed text-foreground/90">
                                {q.keyTrick}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right: Platform logo + Difficulty + Status + Streak + Action */}
                    <div className="flex flex-wrap items-center gap-3 pl-8 sm:pl-0">
                      <PlatformPill platform={q.platform} href={q.problemUrl} />
                      <DifficultyBadge difficulty={q.difficulty} />
                      <StatusBadge status={q.status} />

                      <div
                        className="hidden items-center gap-1 sm:flex"
                        title={`Independent streak: ${q.independentStreak || 0} / 2`}
                      >
                        {[0, 1].map((idx) => (
                          <span
                            key={idx}
                            className={`size-2 rounded-full ${
                              idx < (q.independentStreak || 0)
                                ? isMastered
                                  ? "bg-emerald-600 dark:bg-emerald-400"
                                  : "bg-gold"
                                : "bg-border"
                            }`}
                          />
                        ))}
                      </div>

                      <Button
                        type="button"
                        variant={isPending ? "outline" : "ghost"}
                        size="sm"
                        onClick={() => onOpenModal(q)}
                      >
                        {isPending ? "Log" : "Review"}
                      </Button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </Card>
  )
}

export function TopicDetailPage({ slug, onNavigate, onDataChanged }) {
  const { pushToast } = useToast()
  const [detail, setDetail] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const [difficulty, setDifficulty] = useState("")
  const [platform, setPlatform] = useState("")
  const [status, setStatus] = useState("")
  const [search, setSearch] = useState("")

  const [collapsedSubs, setCollapsedSubs] = useState(() => new Set())
  const [revealedTricks, setRevealedTricks] = useState(() => new Set())
  const [activeQuestion, setActiveQuestion] = useState(null)
  const [tickingKey, setTickingKey] = useState(null)

  const loadTopic = useCallback(() => {
    let cancelled = false
    fetchTopicDetail(slug)
      .then((data) => {
        if (!cancelled) {
          setDetail(data)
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
  }, [slug])

  useEffect(() => {
    return loadTopic()
  }, [loadTopic])

  const filteredGroups = useMemo(() => {
    if (!detail) return []
    const qLower = search.trim().toLowerCase()
    return detail.subPatterns
      .map((group) => {
        const questions = group.questions.filter((q) => {
          if (difficulty && q.difficulty !== difficulty) return false
          if (platform && q.platform !== platform) return false
          if (status && q.status !== status) return false
          if (
            qLower &&
            !q.title.toLowerCase().includes(qLower) &&
            !q.externalKey.toLowerCase().includes(qLower) &&
            !group.name.toLowerCase().includes(qLower)
          ) {
            return false
          }
          return true
        })
        return { ...group, questions }
      })
      .filter((g) => g.questions.length > 0)
  }, [detail, difficulty, platform, status, search])

  const handleQuickTick = async (question) => {
    setTickingKey(question.externalKey)
    try {
      const updated = await logQuestionAttempt(question.externalKey, {
        solveMode: "INDEPENDENT",
        notes: null,
      })
      pushToast(
        updated.status === "MASTERED"
          ? `${question.externalKey} mastered!`
          : `${question.externalKey} ticked as Independent · next review ${updated.nextRevisionAt}`
      )
      loadTopic()
      onDataChanged?.()
    } catch (err) {
      pushToast(err.message, "error")
    } finally {
      setTickingKey(null)
    }
  }

  const handleSaved = () => {
    loadTopic()
    onDataChanged?.()
  }

  const toggleCollapse = (subSlug) => {
    setCollapsedSubs((prev) => {
      const next = new Set(prev)
      if (next.has(subSlug)) next.delete(subSlug)
      else next.add(subSlug)
      return next
    })
  }

  const toggleTrick = (key) => {
    setRevealedTricks((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  const hasFilters = Boolean(difficulty || platform || status || search.trim())
  const clearFilters = () => {
    setDifficulty("")
    setPlatform("")
    setStatus("")
    setSearch("")
  }

  if (loading && !detail) {
    return (
      <div className="space-y-6">
        <div className="h-40 animate-pulse rounded-xl border border-border bg-card" />
        <div className="h-64 animate-pulse rounded-xl border border-border bg-card" />
      </div>
    )
  }

  if (error || !detail) {
    return (
      <Card className="space-y-4 p-8 text-center">
        <p className="text-sm text-destructive">{error || "Topic not found."}</p>
        <Button variant="outline" size="sm" onClick={() => onNavigate("/topics")}>
          <ArrowLeft className="size-3.5" />
          Back to All Topics
        </Button>
      </Card>
    )
  }

  const { topic, prevTopic, nextTopic } = detail
  const masteredPct = topic.total > 0 ? (topic.mastered / topic.total) * 100 : 0
  const revisionPct = topic.total > 0 ? (topic.inRevision / topic.total) * 100 : 0

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Hero Completion Card */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: EASE }}
        className="space-y-4"
      >
        <button
          type="button"
          onClick={() => onNavigate("/topics")}
          className="inline-flex items-center gap-1.5 font-mono-meta text-[10px] text-muted-foreground transition-colors hover:text-gold"
        >
          <ArrowLeft className="size-3" />
          All Topics
        </button>

        <Card className="p-6 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-xs font-medium text-gold tabular-nums">
                  TOPIC {String(topic.displayOrder).padStart(2, "0")}
                </span>
                <LayerBadge layer={topic.layer} />
              </div>
              <h1 className="font-display text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
                {topic.name}
              </h1>
              <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                {topic.subPatternCount} sub-patterns · {topic.total} unique items · Click any checkbox to quick-tick as Independent (+7d)
              </p>
            </div>

            <div className="text-right">
              <div className="font-display text-4xl font-semibold tracking-tight text-gold tabular-nums">
                {topic.completionPercentage.toFixed(1)}%
              </div>
              <div className="font-mono text-xs text-muted-foreground tabular-nums">
                {topic.solved} / {topic.total} completed
              </div>
            </div>
          </div>

          {/* Dedicated Topic Completion Bar */}
          <div className="mt-6 space-y-2.5">
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full bg-emerald-600 transition-all duration-500 dark:bg-emerald-400"
                style={{ width: `${masteredPct}%` }}
              />
              <div
                className="h-full bg-gold transition-all duration-500"
                style={{ width: `${revisionPct}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs tabular-nums">
              <div className="flex flex-wrap items-center gap-5">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <span className="size-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                  Mastered <strong className="text-foreground">{topic.mastered}</strong>
                </span>
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <span className="size-2 rounded-full bg-gold" />
                  In Revision <strong className="text-foreground">{topic.inRevision}</strong>
                </span>
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <span className="size-2 rounded-full bg-muted-foreground/30" />
                  Pending <strong className="text-foreground">{topic.pending}</strong>
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] text-muted-foreground">
                {topic.easyCount > 0 && <span>E {topic.easyCount}</span>}
                {topic.mediumCount > 0 && <span>M {topic.mediumCount}</span>}
                {topic.hardCount > 0 && <span>H {topic.hardCount}</span>}
                {topic.masterCount > 0 && <span>★ {topic.masterCount}</span>}
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Topic Filter Bar */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[210px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search inside this topic..."
              className="h-9 pl-8 text-xs"
            />
          </div>
          <Select aria-label="Filter by difficulty" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            <option value="">All Difficulties</option>
            <option value="EASY">Easy</option>
            <option value="MEDIUM">Medium</option>
            <option value="HARD">Hard</option>
            <option value="MASTER">Master</option>
          </Select>
          <Select aria-label="Filter by platform" value={platform} onChange={(e) => setPlatform(e.target.value)}>
            <option value="">All Platforms</option>
            <option value="LEETCODE">LeetCode</option>
            <option value="GFG">GeeksforGeeks</option>
            <option value="CSES">CSES</option>
            <option value="CP_ALGORITHMS">CP-Algorithms</option>
          </Select>
          <Select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="SOLVED">In Revision</option>
            <option value="MASTERED">Mastered</option>
          </Select>
          {hasFilters && (
            <Button variant="outline" size="sm" onClick={clearFilters}>
              <FilterX className="size-3.5" />
              Clear
            </Button>
          )}
        </div>
      </Card>

      {/* Sub-Pattern Sections with individual completion bars */}
      {filteredGroups.length === 0 ? (
        <Card className="p-12 text-center text-sm text-muted-foreground">
          No problems in this topic match your current filters.
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredGroups.map((group) => (
            <SubPatternSection
              key={group.slug}
              group={group}
              isCollapsed={collapsedSubs.has(group.slug)}
              onToggleCollapse={() => toggleCollapse(group.slug)}
              revealedTricks={revealedTricks}
              onToggleTrick={toggleTrick}
              tickingKey={tickingKey}
              onQuickTick={handleQuickTick}
              onOpenModal={setActiveQuestion}
            />
          ))}
        </div>
      )}

      {/* Previous / Next Topic Navigation */}
      <div className="grid gap-4 pt-2 sm:grid-cols-2">
        {prevTopic ? (
          <button
            type="button"
            onClick={() => onNavigate(`/topics/${prevTopic.slug}`)}
            className="text-left"
          >
            <Card className="flex items-center gap-3 p-4 transition-colors hover:border-gold/40">
              <ArrowLeft className="size-4 shrink-0 text-gold" />
              <div className="min-w-0">
                <div className="font-mono-meta text-[9px] text-muted-foreground">
                  Previous · {String(prevTopic.displayOrder).padStart(2, "0")}
                </div>
                <div className="truncate font-display text-lg font-medium text-foreground">
                  {prevTopic.name}
                </div>
              </div>
            </Card>
          </button>
        ) : (
          <div />
        )}

        {nextTopic && (
          <button
            type="button"
            onClick={() => onNavigate(`/topics/${nextTopic.slug}`)}
            className="text-right"
          >
            <Card className="flex items-center justify-end gap-3 p-4 transition-colors hover:border-gold/40">
              <div className="min-w-0">
                <div className="font-mono-meta text-[9px] text-muted-foreground">
                  Next · {String(nextTopic.displayOrder).padStart(2, "0")}
                </div>
                <div className="truncate font-display text-lg font-medium text-foreground">
                  {nextTopic.name}
                </div>
              </div>
              <ArrowRight className="size-4 shrink-0 text-gold" />
            </Card>
          </button>
        )}
      </div>

      <LogAttemptModal
        question={activeQuestion}
        onClose={() => setActiveQuestion(null)}
        onSaved={handleSaved}
      />
    </div>
  )
}
