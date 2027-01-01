import { useCallback, useEffect, useMemo, useState } from "react"
import { motion } from "framer-motion"
import {
  Award,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  Flame,
  GraduationCap,
  Link2,
  MapPin,
  Pencil,
  RefreshCw,
} from "lucide-react"
import { fetchDashboard, fetchHeatmap, fetchRevisions } from "@/api/tapasyaApi"
import { GfgLogo, LeetCodeLogo, PlatformLogo } from "@/components/brand/PlatformLogos"
import { ActivityChart } from "@/components/charts/ActivityChart"
import { ActivityHeatmap } from "@/components/charts/ActivityHeatmap"
import { MasteryRing, ProgressRing } from "@/components/charts/ProgressRing"
import { LogAttemptModal } from "@/components/modals/LogAttemptModal"
import { PlatformPill } from "@/components/ui/badges"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/primitives"
import { useAuth } from "@/context/AuthContext"

const EASE = [0.22, 1, 0.36, 1]

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.25, delay, ease: EASE },
})

const EMPTY_TODAY = {
  totalAttempts: 0,
  uniqueProblems: 0,
  leetCode: 0,
  gfg: 0,
  leetCodeGoal: 3,
  gfgGoal: 2,
  independent: 0,
  usedHint: 0,
  readSolution: 0,
  hourly: [],
}

const DIFF_META = {
  EASY: {
    label: "Easy",
    bar: "bg-emerald-600 dark:bg-emerald-400",
    dot: "bg-emerald-600 dark:bg-emerald-400",
  },
  MEDIUM: {
    label: "Medium",
    bar: "bg-gold",
    dot: "bg-gold",
  },
  HARD: {
    label: "Hard",
    bar: "bg-rose-600 dark:bg-rose-400",
    dot: "bg-rose-600 dark:bg-rose-400",
  },
  MASTER: {
    label: "Master",
    bar: "bg-[#A78BFA]",
    dot: "bg-[#A78BFA]",
  },
}

const PLAT_META = {
  LEETCODE: { label: "LeetCode", bar: "bg-[#FFA116]" },
  GFG: { label: "GeeksforGeeks", bar: "bg-[#2F8D46]" },
  CSES: { label: "CSES", bar: "bg-[#38BDF8]" },
  CP_ALGORITHMS: { label: "CP-Algorithms", bar: "bg-[#A78BFA]" },
}

export function DashboardPage({ onNavigate, onFilterProblems, onStatsLoaded, onDataChanged, refreshKey }) {
  const { user } = useAuth()
  const [dashboard, setDashboard] = useState(null)
  const [heatmap, setHeatmap] = useState(null)
  const [revisions, setRevisions] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [activeQuestion, setActiveQuestion] = useState(null)

  const loadAll = useCallback(() => {
    let cancelled = false
    Promise.all([fetchDashboard(), fetchHeatmap(365), fetchRevisions()])
      .then(([dash, heat, rev]) => {
        if (cancelled) return
        setDashboard(dash)
        setHeatmap(heat)
        setRevisions(rev)
        setError("")
        onStatsLoaded?.(dash)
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
  }, [onStatsLoaded])

  useEffect(() => {
    return loadAll()
  }, [loadAll, refreshKey])

  const skills = useMemo(
    () =>
      (user?.skills || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    [user?.skills]
  )

  const handleSaved = () => {
    onDataChanged?.()
    loadAll()
  }

  if (loading && !dashboard) {
    return (
      <div className="space-y-6">
        <div className="grid gap-6 xl:grid-cols-[296px_1fr]">
          <div className="h-[520px] animate-pulse rounded-xl border border-border bg-card" />
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-[132px] animate-pulse rounded-xl border border-border bg-card" />
              ))}
            </div>
            <div className="h-[260px] animate-pulse rounded-xl border border-border bg-card" />
            <div className="h-[340px] animate-pulse rounded-xl border border-border bg-card" />
          </div>
        </div>
        <div className="h-[210px] animate-pulse rounded-xl border border-border bg-card" />
      </div>
    )
  }

  if (error) {
    return <Card className="p-6 text-sm text-destructive">{error}</Card>
  }

  const today = dashboard.today || EMPTY_TODAY
  const lcGoal = today.leetCodeGoal || 3
  const gfgGoal = today.gfgGoal || 2
  const lcCapped = Math.min(today.leetCode, lcGoal)
  const gfgCapped = Math.min(today.gfg, gfgGoal)
  const goalDone = lcCapped + gfgCapped
  const goalTotal = lcGoal + gfgGoal
  const upNext = (revisions?.dueQuestions || []).slice(0, 5)

  const initials = (user?.fullName || user?.username || "U")
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  const joined = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        month: "short",
        year: "numeric",
      })
    : null

  return (
    <div className="space-y-6">
      {/* Classic LeetCode 2-Column Layout */}
      <div className="grid items-start gap-6 xl:grid-cols-[296px_1fr]">
        {/* Left Column: Profile Card */}
        <motion.aside {...fadeUp(0)} className="xl:sticky xl:top-24">
          <Card className="divide-y divide-border p-6">
            {/* Avatar & Identity */}
            <div className="space-y-4 pb-5">
              <div className="flex items-center gap-4">
                {user?.profileImageUrl ? (
                  <img
                    src={user.profileImageUrl}
                    alt={user.username}
                    className="size-20 shrink-0 rounded-2xl object-cover ring-1 ring-border"
                  />
                ) : (
                  <div className="flex size-20 shrink-0 items-center justify-center rounded-2xl border border-primary/20 bg-primary-soft font-heading text-2xl font-semibold text-primary">
                    {initials}
                  </div>
                )}
                <div className="min-w-0">
                  <h1 className="truncate font-heading text-lg font-semibold tracking-tight text-foreground">
                    {user?.fullName || user?.username}
                  </h1>
                  <p className="truncate text-xs text-muted-foreground">@{user?.username}</p>
                  {joined && (
                    <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-muted-foreground tabular-nums">
                      <CalendarDays className="size-3" />
                      Joined {joined}
                    </div>
                  )}
                </div>
              </div>

              {user?.bio ? (
                <p className="text-xs leading-relaxed text-muted-foreground">{user.bio}</p>
              ) : (
                <p className="text-xs italic leading-relaxed text-muted-foreground/80">
                  Add a short bio describing what you do and what roles you&apos;re preparing for.
                </p>
              )}

              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => onNavigate("/profile")}
              >
                <Pencil className="size-3.5" />
                Edit Profile
              </Button>
            </div>

            {/* Education, Location & Links */}
            <div className="space-y-2.5 py-5 text-xs">
              <div className="flex items-center gap-2.5 text-muted-foreground">
                <GraduationCap className="size-4 shrink-0 text-primary/80" />
                {user?.college ? (
                  <span className="text-foreground">{user.college}</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigate("/profile")}
                    className="italic hover:text-primary hover:underline"
                  >
                    Add college / university
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2.5 text-muted-foreground">
                <MapPin className="size-4 shrink-0 text-primary/80" />
                {user?.location ? (
                  <span className="text-foreground">{user.location}</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigate("/profile")}
                    className="italic hover:text-primary hover:underline"
                  >
                    Add location
                  </button>
                )}
              </div>

              {(user?.githubUrl || user?.linkedinUrl) && (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {user?.githubUrl && (
                    <a
                      href={user.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-foreground transition-colors hover:text-primary"
                    >
                      <Link2 className="size-3.5 text-muted-foreground" />
                      GitHub
                      <ExternalLink className="size-2.5 text-muted-foreground" />
                    </a>
                  )}
                  {user?.linkedinUrl && (
                    <a
                      href={user.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-foreground transition-colors hover:text-primary"
                    >
                      <Link2 className="size-3.5 text-muted-foreground" />
                      LinkedIn
                      <ExternalLink className="size-2.5 text-muted-foreground" />
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Skills */}
            <div className="space-y-2.5 py-5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  Skills
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate("/profile")}
                  className="text-[11px] font-medium text-primary hover:underline"
                >
                  {skills.length > 0 ? "Edit" : "Add"}
                </button>
              </div>
              {skills.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-border bg-muted/60 px-2.5 py-1 text-[11px] font-medium text-foreground"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs italic text-muted-foreground/80">
                  Add your skills in Profile Settings.
                </p>
              )}
            </div>

            {/* Community / Practice Stats */}
            <div className="space-y-3 pt-5">
              <div className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                Practice Stats
              </div>
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <Flame className="size-3.5 text-gold" />
                    Current Streak
                  </span>
                  <span className="font-heading font-semibold text-gold tabular-nums">
                    {dashboard.currentStreak}d
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <Award className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                    Mastered (2× Indep.)
                  </span>
                  <span className="font-heading font-semibold text-foreground tabular-nums">
                    {dashboard.masteredCount}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Longest Streak</span>
                  <span className="font-heading font-semibold text-foreground tabular-nums">
                    {dashboard.longestStreak}d
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Total Active Days</span>
                  <span className="font-heading font-semibold text-foreground tabular-nums">
                    {dashboard.totalActiveDays}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Logged Attempts (1y)</span>
                  <span className="font-heading font-semibold text-foreground tabular-nums">
                    {heatmap?.totalActivities || 0}
                  </span>
                </div>
              </div>
            </div>
          </Card>
        </motion.aside>

        {/* Right Column: Stats, Mastery Ring, Breakdown & Chart */}
        <div className="min-w-0 space-y-6">
          {/* Top KPI Row */}
          <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
            <motion.div {...fadeUp(0.04)}>
              <Card className="flex h-full flex-col justify-between p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-medium text-muted-foreground">Today&apos;s Progress</div>
                    <div className="mt-1 font-heading text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                      {goalDone}
                      <span className="text-base font-normal text-muted-foreground"> / {goalTotal}</span>
                    </div>
                  </div>
                  <ProgressRing
                    value={goalDone}
                    max={goalTotal}
                    size={46}
                    strokeWidth={4.5}
                    color={goalDone >= goalTotal ? "var(--gold)" : "var(--primary)"}
                  >
                    <span className="font-heading text-[10px] font-semibold text-foreground tabular-nums">
                      {Math.round((goalDone / goalTotal) * 100)}%
                    </span>
                  </ProgressRing>
                </div>
                <div className="mt-4 space-y-2">
                  <div className="flex items-center gap-2 text-[11px]">
                    <LeetCodeLogo className="size-3.5 shrink-0" />
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-[#FFA116] transition-all duration-500"
                        style={{ width: `${Math.min(100, (today.leetCode / lcGoal) * 100)}%` }}
                      />
                    </div>
                    <span className="w-8 text-right font-medium text-muted-foreground tabular-nums">
                      {today.leetCode}/{lcGoal}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px]">
                    <GfgLogo className="size-4 shrink-0" />
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-[#2F8D46] transition-all duration-500"
                        style={{ width: `${Math.min(100, (today.gfg / gfgGoal) * 100)}%` }}
                      />
                    </div>
                    <span className="w-8 text-right font-medium text-muted-foreground tabular-nums">
                      {today.gfg}/{gfgGoal}
                    </span>
                  </div>
                </div>
              </Card>
            </motion.div>

            <motion.div {...fadeUp(0.08)}>
              <Card className="flex h-full flex-col justify-between p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-medium text-muted-foreground">Active Streak</div>
                    <div className="mt-1 font-heading text-3xl font-semibold tracking-tight text-gold tabular-nums">
                      {dashboard.currentStreak}
                      <span className="ml-1 text-base font-medium text-muted-foreground">
                        {dashboard.currentStreak === 1 ? "day" : "days"}
                      </span>
                    </div>
                  </div>
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-gold/25 bg-gold-soft text-gold">
                    <Flame className="size-5" />
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground tabular-nums">
                  <span>Best: {dashboard.longestStreak}d</span>
                  <span>{dashboard.totalActiveDays} active days</span>
                </div>
              </Card>
            </motion.div>

            <motion.div {...fadeUp(0.12)}>
              <button
                type="button"
                onClick={() => onNavigate("/revisions")}
                className="block h-full w-full text-left"
              >
                <Card className="flex h-full flex-col justify-between p-5 transition-colors hover:border-primary/40">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-medium text-muted-foreground">Due for Revision</div>
                      <div className="mt-1 font-heading text-3xl font-semibold tracking-tight text-foreground tabular-nums">
                        {dashboard.dueForRevisionCount}
                      </div>
                    </div>
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-primary/15 bg-primary-soft text-primary">
                      <RefreshCw className="size-4" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">
                      {dashboard.dueForRevisionCount > 0 ? "Ready today" : "All caught up"}
                    </span>
                    <span className="font-medium text-primary">Open →</span>
                  </div>
                </Card>
              </button>
            </motion.div>

            <motion.div {...fadeUp(0.16)}>
              <Card className="flex h-full flex-col justify-between p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-medium text-muted-foreground">Total Solved</div>
                    <div className="mt-1 font-heading text-3xl font-semibold tracking-tight text-foreground tabular-nums">
                      {dashboard.solvedCount}
                      <span className="text-base font-normal text-muted-foreground">
                        {" "}/ {dashboard.totalQuestions}
                      </span>
                    </div>
                  </div>
                  <div className="rounded-md border border-border bg-muted px-2 py-1 font-heading text-xs font-semibold text-foreground tabular-nums">
                    {dashboard.completionPercentage}%
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-500"
                      style={{ width: `${Math.min(100, dashboard.completionPercentage)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
                    <span>{dashboard.masteredCount} mastered</span>
                    <span>{dashboard.inRevisionCount} in revision</span>
                  </div>
                </div>
              </Card>
            </motion.div>
          </div>

          {/* Sheet Mastery: Ring + Difficulty/Platform Breakdown */}
          <motion.div {...fadeUp(0.2)}>
            <Card className="p-6">
              <div className="grid items-center gap-8 md:grid-cols-[200px_1fr]">
                <div className="flex flex-col items-center gap-4">
                  <MasteryRing
                    mastered={dashboard.masteredCount}
                    inRevision={dashboard.inRevisionCount}
                    total={dashboard.totalQuestions}
                    size={160}
                    strokeWidth={11}
                  />
                  <div className="flex items-center gap-4 text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-1.5 tabular-nums">
                      <span className="size-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                      {dashboard.masteredCount}
                    </span>
                    <span className="flex items-center gap-1.5 tabular-nums">
                      <span className="size-2 rounded-full bg-primary" />
                      {dashboard.inRevisionCount}
                    </span>
                    <span className="flex items-center gap-1.5 tabular-nums">
                      <span className="size-2 rounded-full bg-muted-foreground/30" />
                      {dashboard.pendingCount}
                    </span>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 className="font-heading text-base font-semibold tracking-tight text-foreground">
                        Sheet Mastery &amp; Breakdown
                      </h2>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Select any row to jump directly into filtered problems.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate("/topics")}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      {dashboard.byDomain?.length || 16}-topic workspaces →
                    </button>
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2">
                    <div className="space-y-3">
                      <div className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        By Difficulty
                      </div>
                      {(dashboard.byDifficulty || []).map((row) => {
                        const meta = DIFF_META[row.difficulty] || {
                          label: row.difficulty,
                          bar: "bg-primary",
                          dot: "bg-primary",
                        }
                        const pct = row.total > 0 ? (row.solved / row.total) * 100 : 0
                        return (
                          <button
                            key={row.difficulty}
                            type="button"
                            onClick={() => onFilterProblems?.({ difficulty: row.difficulty })}
                            className="group block w-full space-y-1.5 text-left"
                          >
                            <div className="flex items-center justify-between text-xs">
                              <span className="flex items-center gap-2 font-medium text-foreground transition-colors group-hover:text-primary">
                                <span className={`size-2 rounded-full ${meta.dot}`} />
                                {meta.label}
                              </span>
                              <span className="text-muted-foreground tabular-nums">
                                <strong className="font-semibold text-foreground">{row.solved}</strong> / {row.total}
                              </span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${meta.bar}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </button>
                        )
                      })}
                    </div>

                    <div className="space-y-3">
                      <div className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        By Platform
                      </div>
                      {(dashboard.byPlatform || []).map((row) => {
                        const meta = PLAT_META[row.platform] || { label: row.platform, bar: "bg-primary" }
                        const pct = row.total > 0 ? (row.solved / row.total) * 100 : 0
                        return (
                          <button
                            key={row.platform}
                            type="button"
                            onClick={() => onFilterProblems?.({ platform: row.platform })}
                            className="group block w-full space-y-1.5 text-left"
                          >
                            <div className="flex items-center justify-between text-xs">
                              <span
                                className="flex items-center gap-2 font-medium text-foreground transition-colors group-hover:text-primary"
                                title={meta.label}
                              >
                                <PlatformLogo
                                  platform={row.platform}
                                  className={row.platform === "GFG" ? "size-5 shrink-0" : "size-4 shrink-0"}
                                />
                                <span>{meta.label}</span>
                              </span>
                              <span className="text-muted-foreground tabular-nums">
                                <strong className="font-semibold text-foreground">{row.solved}</strong> / {row.total}
                              </span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${meta.bar}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Segmented Activity Chart */}
          <motion.div {...fadeUp(0.24)}>
            <Card className="p-6">
              <ActivityChart today={today} heatmap={heatmap} />
            </Card>
          </motion.div>
        </div>
      </div>

      {/* Full-Width Yearly Activity Heatmap */}
      <motion.div {...fadeUp(0.28)}>
        <Card className="p-6">
          <div className="mb-4">
            <h2 className="font-heading text-base font-semibold tracking-tight text-foreground">
              Yearly Activity
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Every logged solve and spaced-repetition review over the last 365 days.
            </p>
          </div>
          <ActivityHeatmap heatmap={heatmap} />
        </Card>
      </motion.div>

      {/* Full-Width Up Next for Revision */}
      <motion.div {...fadeUp(0.32)}>
        <Card className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-heading text-base font-semibold tracking-tight text-foreground">
                Up Next for Revision
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                {revisions?.dueCount || 0} problems ready for review right now
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("/revisions")}
              className="text-xs font-medium text-primary hover:underline"
            >
              View full queue →
            </button>
          </div>

          {upNext.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-8 text-center">
              <div className="flex size-10 items-center justify-center rounded-full border border-border bg-muted/60 text-primary">
                <CheckCircle2 className="size-5" />
              </div>
              <p className="text-sm font-medium text-foreground">All caught up</p>
              <p className="text-xs text-muted-foreground">
                No revisions due today. Head to Problems to log a new solve.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-border">
              {upNext.map((item) => {
                const domainName = item.patterns?.[0]?.domainName || "DSA"
                return (
                  <div
                    key={item.externalKey}
                    className="flex flex-wrap items-center justify-between gap-4 py-3.5 first:pt-2 last:pb-0"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <PlatformPill platform={item.platform} href={item.problemUrl} />
                      <div className="min-w-0">
                        <a
                          href={item.problemUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="group block truncate text-sm font-medium text-foreground transition-colors hover:text-primary"
                          title={item.title}
                        >
                          {item.title}
                          <ExternalLink className="ml-1 inline size-3 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                        </a>
                        <div className="text-[11px] text-muted-foreground">
                          <span className="font-heading tabular-nums">{item.externalKey}</span> · {domainName}
                        </div>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      {item.overdueDays > 0 && (
                        <span className="rounded bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary tabular-nums">
                          {item.overdueDays}d late
                        </span>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setActiveQuestion(item)}
                      >
                        Mark Reviewed
                      </Button>
                    </div>
                  </div>
                )
              })}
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
