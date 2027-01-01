import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { BookOpen, Check, ExternalLink, Eye, EyeOff, Lightbulb, RotateCcw, Sparkles, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DifficultyBadge, LayerBadge, PlatformPill, StatusBadge } from "@/components/ui/badges"
import { Textarea } from "@/components/ui/primitives"
import { logQuestionAttempt, resetQuestionProgress, updateQuestionNotes } from "@/api/tapasyaApi"
import { useToast } from "@/context/ToastContext"

const SOLVE_MODES = [
  {
    value: "INDEPENDENT",
    title: "Independent (+7d)",
    icon: Sparkles,
    badgeClass: "text-emerald-700 dark:text-emerald-300",
    activeClass: "border-primary bg-primary-soft",
    getHint: (streak) =>
      streak >= 1
        ? "2nd consecutive independent solve — marks Mastered and retires from queue."
        : "Schedules next revision in 7 days (independent streak → 1 / 2).",
  },
  {
    value: "USED_HINT",
    title: "With Hint (+4d/+7d)",
    icon: Lightbulb,
    badgeClass: "text-gold",
    activeClass: "border-gold/60 bg-gold-soft",
    getHint: () => "Resets independent streak to 0 and schedules again in 4 days.",
  },
  {
    value: "READ_SOLUTION",
    title: "Read Solution (+2d/+4d/+7d)",
    icon: BookOpen,
    badgeClass: "text-primary",
    activeClass: "border-primary/50 bg-primary-soft",
    getHint: () => "Resets independent streak to 0 and schedules again in 2 days.",
  },
]

function ModalContent({ question, onClose, onSaved }) {
  const { pushToast } = useToast()
  const [solveMode, setSolveMode] = useState(question.lastSolveMode || "INDEPENDENT")
  const [notes, setNotes] = useState(question.notes || "")
  const [saving, setSaving] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [showTrick, setShowTrick] = useState(false)
  const [error, setError] = useState("")

  const hasProgress = question.status && question.status !== "PENDING"
  const currentStreak = question.independentStreak || 0

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [onClose])

  const handleLogAttempt = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError("")
    try {
      const updated = await logQuestionAttempt(question.externalKey, {
        solveMode,
        notes,
      })
      pushToast(
        updated.status === "MASTERED"
          ? `${question.externalKey} mastered!`
          : `${question.externalKey} logged · next review ${updated.nextRevisionAt}`
      )
      onSaved(updated)
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleSaveNotesOnly = async () => {
    setSaving(true)
    setError("")
    try {
      const updated = await updateQuestionNotes(question.externalKey, notes)
      pushToast(`Notes saved for ${question.externalKey}`)
      onSaved(updated)
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleReset = async () => {
    if (!window.confirm(`Reset progress and activity logs for ${question.externalKey}?`)) return
    setResetting(true)
    setError("")
    try {
      await resetQuestionProgress(question.externalKey)
      pushToast(`${question.externalKey} reset to Pending`)
      onSaved(null, question.externalKey)
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setResetting(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.98 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full max-w-lg rounded-xl border border-border bg-card p-6 shadow-lg"
      onClick={(e) => e.stopPropagation()}
      role="dialog"
      aria-modal="true"
      aria-label={`Log attempt for ${question.title}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-heading text-xs font-semibold tracking-wide text-primary tabular-nums">
              {question.externalKey}
            </span>
            <PlatformPill platform={question.platform} href={question.problemUrl} />
            <DifficultyBadge difficulty={question.difficulty} />
            {question.layer === "GOD_TIER" && <LayerBadge layer={question.layer} />}
            <StatusBadge status={question.status} />
          </div>
          <h2 className="font-heading text-xl font-semibold leading-snug tracking-tight text-foreground">
            {question.title}
          </h2>
          <a
            href={question.problemUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            Open problem statement
            <ExternalLink className="size-3" />
          </a>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          aria-label="Close modal"
        >
          <X className="size-4" />
        </button>
      </div>

      {question.keyTrick && (
        <div className="mt-4">
          <button
            type="button"
            onClick={() => setShowTrick((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-md border border-gold/25 bg-gold-soft px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.08em] text-gold uppercase transition-colors hover:border-gold/50"
          >
            {showTrick ? <EyeOff className="size-3" /> : <Eye className="size-3" />}
            {showTrick ? "Hide Key Trick" : "Reveal Key Trick"}
          </button>
          <AnimatePresence>
            {showTrick && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden pt-2 text-xs leading-relaxed text-muted-foreground"
              >
                <span className="block rounded-lg border border-gold/20 bg-background/60 px-3 py-2 text-foreground/90">
                  {question.keyTrick}
                </span>
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      )}

      <form onSubmit={handleLogAttempt} className="mt-5 space-y-5">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Select solve type</span>
            <span className="tabular-nums">Independent streak: {currentStreak} / 2</span>
          </div>
          <div className="space-y-2">
            {SOLVE_MODES.map((mode) => {
              const Icon = mode.icon
              const active = solveMode === mode.value
              return (
                <button
                  key={mode.value}
                  type="button"
                  onClick={() => setSolveMode(mode.value)}
                  className={`flex w-full items-start gap-3 rounded-lg border px-3.5 py-3 text-left transition-colors ${
                    active ? mode.activeClass : "border-border bg-background/40 hover:bg-muted/60"
                  }`}
                >
                  <Icon className={`mt-0.5 size-4 shrink-0 ${mode.badgeClass}`} />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-foreground">{mode.title}</div>
                    <div className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                      {mode.getHint(currentStreak)}
                    </div>
                  </div>
                  {active && (
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check className="size-3" />
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="attempt-notes" className="text-xs font-medium text-muted-foreground">
            Approach &amp; Complexity Notes (optional)
          </label>
          <Textarea
            id="attempt-notes"
            placeholder="e.g. Two pointers inward — O(n) time, O(1) space. Watch duplicate edge cases."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={5000}
          />
        </div>

        {error && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
          <div>
            {hasProgress && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleReset}
                disabled={saving || resetting}
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <RotateCcw className="size-3.5" />
                Reset
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2">
            {hasProgress && (
              <Button
                type="button"
                variant="outline"
                onClick={handleSaveNotesOnly}
                disabled={saving || resetting}
              >
                Save Notes
              </Button>
            )}
            <Button type="submit" disabled={saving || resetting}>
              {saving ? "Saving..." : "Log Attempt"}
            </Button>
          </div>
        </div>
      </form>
    </motion.div>
  )
}

export function LogAttemptModal({ question, onClose, onSaved }) {
  return (
    <AnimatePresence>
      {question && (
        <motion.div
          key={question.externalKey}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0D0F]/55 p-4 backdrop-blur-[2px]"
          onClick={onClose}
        >
          <ModalContent question={question} onClose={onClose} onSaved={onSaved} />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
