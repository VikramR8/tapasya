import { useEffect, useMemo, useState } from "react"
import { motion } from "framer-motion"
import {
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  FilterX,
  Search,
  StickyNote,
} from "lucide-react"
import { fetchPatterns, fetchQuestions } from "@/api/tapasyaApi"
import { LogAttemptModal } from "@/components/modals/LogAttemptModal"
import { DifficultyBadge, LayerBadge, PlatformPill, StatusBadge } from "@/components/ui/badges"
import { Button } from "@/components/ui/button"
import { Card, Input, Select } from "@/components/ui/primitives"

const EASE = [0.22, 1, 0.36, 1]

export function ProblemsPage({ initialFilters, onNavigate, onDataChanged }) {
  const [domains, setDomains] = useState([])
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const [domain, setDomain] = useState(initialFilters?.domain || "")
  const [pattern, setPattern] = useState(initialFilters?.pattern || "")
  const [difficulty, setDifficulty] = useState(initialFilters?.difficulty || "")
  const [platform, setPlatform] = useState(initialFilters?.platform || "")
  const [layer, setLayer] = useState(initialFilters?.layer || "")
  const [status, setStatus] = useState(initialFilters?.status || "")
  const [search, setSearch] = useState("")

  const [collapsedDomains, setCollapsedDomains] = useState(() => new Set())
  const [revealedTricks, setRevealedTricks] = useState(() => new Set())
  const [activeQuestion, setActiveQuestion] = useState(null)

  useEffect(() => {
    let cancelled = false
    Promise.all([fetchPatterns(), fetchQuestions()])
      .then(([patternData, questionData]) => {
        if (cancelled) return
        setDomains(patternData)
        setQuestions(questionData)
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
  }, [])

  const availablePatterns = useMemo(() => {
    if (!domain) return domains.flatMap((d) => d.subPatterns)
    return domains.find((d) => d.slug === domain)?.subPatterns || []
  }, [domains, domain])

  const filteredQuestions = useMemo(() => {
    const qLower = search.trim().toLowerCase()
    return questions.filter((q) => {
      if (difficulty && q.difficulty !== difficulty) return false
      if (platform && q.platform !== platform) return false
      if (layer && q.layer !== layer) return false
      if (status && q.status !== status) return false
      if (domain && !q.patterns.some((p) => p.domainSlug === domain)) return false
      if (pattern && !q.patterns.some((p) => p.slug === pattern)) return false
      if (
        qLower &&
        !q.title.toLowerCase().includes(qLower) &&
        !q.externalKey.toLowerCase().includes(qLower) &&
        !q.patterns.some((p) => p.name.toLowerCase().includes(qLower))
      ) {
        return false
      }
      return true
    })
  }, [questions, domain, pattern, difficulty, platform, layer, status, search])

  const groupedByDomain = useMemo(() => {
    const map = new Map()
    for (const d of domains) {
      map.set(d.slug, { domain: d, items: [] })
    }
    for (const q of filteredQuestions) {
      const slug = q.patterns[0]?.domainSlug || "other"
      if (!map.has(slug)) {
        map.set(slug, {
          domain: { slug, name: q.patterns[0]?.domainName || "Other", displayOrder: 99 },
          items: [],
        })
      }
      map.get(slug).items.push(q)
    }
    return [...map.values()].filter((group) => group.items.length > 0)
  }, [domains, filteredQuestions])

  const hasFilters = Boolean(domain || pattern || difficulty || platform || layer || status || search.trim())

  const clearFilters = () => {
    setDomain("")
    setPattern("")
    setDifficulty("")
    setPlatform("")
    setLayer("")
    setStatus("")
    setSearch("")
  }

  const toggleTrick = (key) => {
    setRevealedTricks((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  const toggleDomainCollapse = (slug) => {
    setCollapsedDomains((prev) => {
      const next = new Set(prev)
      if (next.has(slug)) next.delete(slug)
      else next.add(slug)
      return next
    })
  }

  const handleSaved = (updated, resetKey) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (updated && q.externalKey === updated.externalKey) return updated
        if (resetKey && q.externalKey === resetKey) {
          return {
            ...q,
            status: "PENDING",
            lastSolveMode: null,
            independentStreak: 0,
            totalAttempts: 0,
            notes: null,
            firstSolvedAt: null,
            lastSolvedAt: null,
            nextRevisionAt: null,
            masteredAt: null,
          }
        }
        return q
      })
    )
    onDataChanged?.()
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-24 animate-pulse rounded-xl border border-border bg-card" />
        <div className="h-96 animate-pulse rounded-xl border border-border bg-card" />
      </div>
    )
  }

  if (error) {
    return <Card className="p-6 text-sm text-destructive">{error}</Card>
  }

  const solvedVisible = filteredQuestions.filter((q) => q.status !== "PENDING").length

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: EASE }}
        className="flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-[26px]">
            Problems Bank
          </h1>
          <p className="mt-1 text-sm text-muted-foreground tabular-nums">
            Showing {filteredQuestions.length} of {questions.length} unique problems · {solvedVisible} solved in view
          </p>
        </div>
        {hasFilters && (
          <Button variant="outline" size="sm" onClick={clearFilters}>
            <FilterX className="size-3.5" />
            Clear filters
          </Button>
        )}
      </motion.div>

      {/* Filter Bar */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, delay: 0.05, ease: EASE }}
      >
        <Card className="p-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[230px] flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, pattern, or TAP-ID..."
                className="h-9 pl-9 text-xs"
              />
            </div>

            <Select
              aria-label="Filter by domain"
              value={domain}
              onChange={(e) => {
                setDomain(e.target.value)
                setPattern("")
              }}
            >
              <option value="">All Domains</option>
              {domains.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.name} ({d.totalQuestions})
                </option>
              ))}
            </Select>

            <Select
              aria-label="Filter by pattern"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
            >
              <option value="">All Patterns</option>
              {availablePatterns.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name} ({p.totalQuestions})
                </option>
              ))}
            </Select>

            <Select
              aria-label="Filter by difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
            >
              <option value="">All Difficulties</option>
              <option value="EASY">Easy</option>
              <option value="MEDIUM">Medium</option>
              <option value="HARD">Hard</option>
              <option value="MASTER">Master</option>
            </Select>

            <Select
              aria-label="Filter by platform"
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
            >
              <option value="">All Platforms</option>
              <option value="LEETCODE">LeetCode</option>
              <option value="GFG">GeeksforGeeks</option>
              <option value="CSES">CSES</option>
              <option value="CP_ALGORITHMS">CP-Algorithms</option>
            </Select>

            <Select
              aria-label="Filter by layer"
              value={layer}
              onChange={(e) => setLayer(e.target.value)}
            >
              <option value="">All Layers</option>
              <option value="CORE">Layer 1: Core</option>
              <option value="INTERVIEW">Layer 2: Interview</option>
              <option value="GOD_TIER">Layer 3: God-Tier</option>
            </Select>

            <Select
              aria-label="Filter by status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="SOLVED">In Revision</option>
              <option value="MASTERED">Mastered</option>
            </Select>
          </div>
        </Card>
      </motion.div>

      {/* Domain Groups */}
      {groupedByDomain.length === 0 ? (
        <Card className="p-12 text-center text-sm text-muted-foreground">
          No problems match your current filters.
        </Card>
      ) : (
        <div className="space-y-4">
          {groupedByDomain.map(({ domain: d, items }) => {
            const isCollapsed = collapsedDomains.has(d.slug)
            const groupSolved = items.filter((i) => i.status !== "PENDING").length
            const pct = items.length ? Math.round((groupSolved / items.length) * 100) : 0

            return (
              <Card key={d.slug} className="overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/80 bg-muted/30 px-5 py-3.5 transition-colors hover:bg-muted/55">
                  <button
                    type="button"
                    onClick={() => toggleDomainCollapse(d.slug)}
                    className="flex items-center gap-2.5 text-left"
                  >
                    {isCollapsed ? (
                      <ChevronRight className="size-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="size-4 text-muted-foreground" />
                    )}
                    <span className="font-heading text-base font-semibold tracking-tight text-foreground">
                      {d.name}
                    </span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {groupSolved} / {items.length} solved
                    </span>
                  </button>
                  <div className="flex items-center gap-3">
                    {onNavigate && (
                      <button
                        type="button"
                        onClick={() => onNavigate(`/topics/${d.slug}`)}
                        className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.06em] text-gold uppercase hover:underline"
                      >
                        Open topic
                        <ArrowUpRight className="size-3" />
                      </button>
                    )}
                    <div className="hidden h-1.5 w-28 overflow-hidden rounded-full bg-muted sm:block">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-9 text-right font-mono text-xs font-semibold text-muted-foreground tabular-nums">
                      {pct}%
                    </span>
                  </div>
                </div>

                {!isCollapsed && (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-border text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                          <th className="py-3 pr-3 pl-5">ID</th>
                          <th className="px-3 py-3">Problem</th>
                          <th className="px-3 py-3">Platform</th>
                          <th className="px-3 py-3">Difficulty</th>
                          <th className="px-3 py-3">Status</th>
                          <th className="px-3 py-3">Streak</th>
                          <th className="px-3 py-3">Next Review</th>
                          <th className="py-3 pr-5 pl-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/70">
                        {items.map((q) => {
                          const isPending = q.status === "PENDING"
                          return (
                            <tr
                              key={q.externalKey}
                              className="transition-colors hover:bg-muted/25"
                            >
                              <td className="py-3.5 pr-3 pl-5 font-heading text-xs font-medium text-muted-foreground tabular-nums">
                                {q.externalKey}
                              </td>
                              <td className="max-w-[300px] px-3 py-3.5">
                                <div className="flex items-center gap-1.5">
                                  <a
                                    href={q.problemUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="group truncate font-medium text-foreground transition-colors hover:text-primary"
                                    title={q.title}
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
                                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                                  <span className="truncate">{q.patterns.map((p) => p.name).join(" · ")}</span>
                                  {q.layer === "GOD_TIER" && <LayerBadge layer="GOD_TIER" />}
                                  {q.keyTrick && (
                                    <button
                                      type="button"
                                      onClick={() => toggleTrick(q.externalKey)}
                                      className="inline-flex items-center gap-1 font-mono text-[9px] tracking-[0.06em] text-gold uppercase hover:underline"
                                    >
                                      {revealedTricks.has(q.externalKey) ? <EyeOff className="size-2.5" /> : <Eye className="size-2.5" />}
                                      {revealedTricks.has(q.externalKey) ? "Hide" : "Trick"}
                                    </button>
                                  )}
                                </div>
                                {q.keyTrick && revealedTricks.has(q.externalKey) && (
                                  <p className="mt-1.5 rounded-md border border-gold/20 bg-background/60 px-2.5 py-1.5 text-[11px] leading-relaxed text-foreground/90">
                                    {q.keyTrick}
                                  </p>
                                )}
                              </td>
                              <td className="px-3 py-3.5">
                                <PlatformPill platform={q.platform} href={q.problemUrl} />
                              </td>
                              <td className="px-3 py-3.5">
                                <DifficultyBadge difficulty={q.difficulty} />
                              </td>
                              <td className="px-3 py-3.5">
                                <StatusBadge status={q.status} />
                              </td>
                              <td className="px-3 py-3.5">
                                <div className="flex items-center gap-1.5" title={`Independent streak: ${q.independentStreak} / 2`}>
                                  {[0, 1].map((idx) => (
                                    <span
                                      key={idx}
                                      className={`size-2 rounded-full transition-colors ${
                                        idx < (q.independentStreak || 0)
                                          ? q.status === "MASTERED"
                                            ? "bg-emerald-600 dark:bg-emerald-400"
                                            : "bg-gold"
                                          : "bg-border"
                                      }`}
                                    />
                                  ))}
                                  <span className="ml-0.5 text-[11px] text-muted-foreground tabular-nums">
                                    {q.independentStreak || 0}/2
                                  </span>
                                </div>
                              </td>
                              <td className="px-3 py-3.5 text-xs text-muted-foreground tabular-nums">
                                {q.status === "MASTERED"
                                  ? "Retired"
                                  : q.nextRevisionAt || "—"}
                              </td>
                              <td className="py-3.5 pr-5 pl-3 text-right">
                                <Button
                                  type="button"
                                  variant={isPending ? "default" : "outline"}
                                  size="sm"
                                  onClick={() => setActiveQuestion(q)}
                                >
                                  {isPending ? "Log Solve" : "Review"}
                                </Button>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}

      <LogAttemptModal
        question={activeQuestion}
        onClose={() => setActiveQuestion(null)}
        onSaved={handleSaved}
      />
    </div>
  )
}
