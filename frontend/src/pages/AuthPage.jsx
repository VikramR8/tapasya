import { useState } from "react"
import { motion } from "framer-motion"
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react"
import { TapasyaMark } from "@/components/brand/PlatformLogos"
import { ShimmerButton } from "@/components/motion/ShimmerButton"
import { Input } from "@/components/ui/primitives"
import { useAuth } from "@/context/AuthContext"
import { useToast } from "@/context/ToastContext"

const CADENCE_STEPS = [
  { step: "Read Solution", interval: "+2 days", note: "Resets independent streak" },
  { step: "With Hint", interval: "+4 days", note: "Resets independent streak" },
  { step: "Independent #1", interval: "+7 days", note: "Streak advances to 1 / 2" },
  { step: "Independent #2", interval: "Mastered", note: "Retired from daily queue" },
]

export function AuthPage({ onSuccess, onBackHome }) {
  const { login, register } = useAuth()
  const { pushToast } = useToast()
  const [mode, setMode] = useState("login")
  const [form, setForm] = useState({
    username: "",
    email: "",
    fullName: "",
    usernameOrEmail: "",
    password: "",
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [fieldErrors, setFieldErrors] = useState({})

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: undefined }))
    }
  }

  const switchMode = (next) => {
    setMode(next)
    setError("")
    setFieldErrors({})
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError("")
    setFieldErrors({})

    try {
      if (mode === "login") {
        const user = await login({
          usernameOrEmail: form.usernameOrEmail,
          password: form.password,
        })
        pushToast(`Welcome back, ${user.fullName || user.username}.`)
      } else {
        const user = await register({
          username: form.username,
          email: form.email,
          fullName: form.fullName || null,
          password: form.password,
        })
        pushToast(`Account created — welcome, ${user.fullName || user.username}.`)
      }
      onSuccess()
    } catch (err) {
      setError(err.message)
      if (err.fieldErrors) {
        setFieldErrors(err.fieldErrors)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="dark relative grid min-h-screen bg-[#0B1120] text-[#E2E8F0] lg:grid-cols-[1.08fr_0.92fr]">
      <div aria-hidden="true" className="film-grain fixed inset-0 z-0" />

      {/* Editorial Left Column */}
      <div className="relative z-10 hidden flex-col justify-between overflow-hidden border-r border-[#38BDF8]/15 bg-[#0E1626] px-14 py-12 lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(60% 50% at 30% 40%, rgba(167, 139, 250, 0.36) 0%, transparent 72%)",
          }}
        />

        <div className="relative flex items-center justify-between">
          <button
            type="button"
            onClick={onBackHome}
            className="flex items-center gap-2.5 text-left"
          >
            <TapasyaMark className="size-7" />
            <span className="font-display text-xl font-semibold tracking-tight text-[#E2E8F0]">
              Tapasya
            </span>
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 font-mono-meta text-[10px] text-[#94A3B8] transition-colors hover:text-[#A78BFA]"
          >
            <ArrowLeft className="size-3" />
            Home
          </button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative max-w-lg space-y-10"
        >
          <div className="space-y-4">
            <div className="font-mono-meta text-[10px] text-[#38BDF8]">
              DSA Practice &amp; Spaced Repetition
            </div>
            <h1 className="font-display text-5xl font-medium leading-[1.06] tracking-tight text-[#E2E8F0]">
              Disciplined problem solving, <span className="italic text-[#38BDF8]">scheduled</span> with precision.
            </h1>
            <p className="text-sm leading-[1.75] text-[#94A3B8]">
              Track 436 curated LeetCode, GeeksforGeeks, CSES, and CP-Algorithms problems across 16 pattern domains and 3 mastery layers.
            </p>
          </div>

          <div className="rounded-2xl border border-[#38BDF8]/15 bg-[#151F32]/80 p-5">
            <div className="font-mono-meta mb-3 text-[10px] text-[#94A3B8]">
              Revision Schedule Rules
            </div>
            <div className="divide-y divide-[#38BDF8]/12">
              {CADENCE_STEPS.map((item) => (
                <div key={item.step} className="flex items-center justify-between py-2.5 text-sm">
                  <div>
                    <div className="font-medium text-[#E2E8F0]">{item.step}</div>
                    <div className="text-xs text-[#94A3B8]">{item.note}</div>
                  </div>
                  <span className="rounded-md border border-[#38BDF8]/25 bg-[#38BDF8]/10 px-2 py-0.5 font-mono text-[10px] font-medium text-[#A78BFA]">
                    {item.interval}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        <div className="relative flex items-center gap-2 text-xs text-[#94A3B8]">
          <ShieldCheck className="size-4 text-[#38BDF8]" />
          Your progress, streaks, and notes stay private to your account.
        </div>
      </div>

      {/* Right Auth Column */}
      <div className="relative z-10 flex items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md space-y-6"
        >
          <div className="flex items-center justify-between lg:hidden">
            <button
              type="button"
              onClick={onBackHome}
              className="flex items-center gap-2.5"
            >
              <TapasyaMark className="size-7" />
              <span className="font-display text-xl font-semibold text-[#E2E8F0]">
                Tapasya
              </span>
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1 font-mono-meta text-[10px] text-[#94A3B8] hover:text-[#A78BFA]"
            >
              <ArrowLeft className="size-3" />
              Home
            </button>
          </div>

          <div className="space-y-1.5">
            <h2 className="font-display text-4xl font-medium tracking-tight text-[#E2E8F0]">
              {mode === "login" ? "Welcome back" : "Create your account"}
            </h2>
            <p className="text-sm text-[#94A3B8]">
              {mode === "login"
                ? "Sign in to continue your daily revision queue."
                : "Start tracking all 436 DSA problems and guides."}
            </p>
          </div>

          <div className="rounded-2xl border border-[#38BDF8]/15 bg-[#151F32] p-6">
            <div className="mb-6 grid grid-cols-2 rounded-lg border border-[#38BDF8]/15 bg-[#0B1120] p-1">
              {[
                { key: "login", label: "Sign In" },
                { key: "register", label: "Register" },
              ].map((tab) => {
                const active = mode === tab.key
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => switchMode(tab.key)}
                    className={`relative rounded-md py-1.5 text-xs font-semibold transition-colors ${
                      active ? "text-[#0B1120]" : "text-[#94A3B8] hover:text-[#E2E8F0]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="authModePill"
                        transition={{ type: "spring", stiffness: 460, damping: 36 }}
                        className="absolute inset-0 rounded-md bg-[#38BDF8]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                )
              })}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "login" ? (
                <div className="space-y-1.5">
                  <label htmlFor="auth-identifier" className="font-mono-meta text-[10px] text-[#94A3B8]">
                    Username or Email
                  </label>
                  <Input
                    id="auth-identifier"
                    type="text"
                    autoComplete="username"
                    placeholder="johndoe or johndoe@mail.com"
                    value={form.usernameOrEmail}
                    onChange={(e) => updateField("usernameOrEmail", e.target.value)}
                    required
                  />
                  {fieldErrors.usernameOrEmail && (
                    <p className="text-xs text-[#E58A8A]">{fieldErrors.usernameOrEmail}</p>
                  )}
                </div>
              ) : (
                <>
                  <div className="space-y-1.5">
                    <label htmlFor="auth-username" className="font-mono-meta text-[10px] text-[#94A3B8]">
                      Username
                    </label>
                    <Input
                      id="auth-username"
                      type="text"
                      autoComplete="username"
                      placeholder="johndoe"
                      value={form.username}
                      onChange={(e) => updateField("username", e.target.value)}
                      required
                    />
                    {fieldErrors.username && (
                      <p className="text-xs text-[#E58A8A]">{fieldErrors.username}</p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="auth-fullname" className="font-mono-meta text-[10px] text-[#94A3B8]">
                      Full Name (optional)
                    </label>
                    <Input
                      id="auth-fullname"
                      type="text"
                      autoComplete="name"
                      placeholder="John Doe"
                      value={form.fullName}
                      onChange={(e) => updateField("fullName", e.target.value)}
                    />
                    {fieldErrors.fullName && (
                      <p className="text-xs text-[#E58A8A]">{fieldErrors.fullName}</p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="auth-email" className="font-mono-meta text-[10px] text-[#94A3B8]">
                      Email
                    </label>
                    <Input
                      id="auth-email"
                      type="email"
                      autoComplete="email"
                      placeholder="johndoe@mail.com"
                      value={form.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      required
                    />
                    {fieldErrors.email && (
                      <p className="text-xs text-[#E58A8A]">{fieldErrors.email}</p>
                    )}
                  </div>
                </>
              )}

              <div className="space-y-1.5">
                <label htmlFor="auth-password" className="font-mono-meta text-[10px] text-[#94A3B8]">
                  Password
                </label>
                <Input
                  id="auth-password"
                  type="password"
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  placeholder={mode === "login" ? "Enter your password" : "Minimum 8 characters"}
                  value={form.password}
                  onChange={(e) => updateField("password", e.target.value)}
                  required
                />
                {fieldErrors.password && (
                  <p className="text-xs text-[#E58A8A]">{fieldErrors.password}</p>
                )}
              </div>

              {error && (
                <div className="rounded-lg border border-[#D46A6A]/35 bg-[#D46A6A]/10 px-3 py-2 text-xs font-medium text-[#F0B4B4]">
                  {error}
                </div>
              )}

              <ShimmerButton
                type="submit"
                className="w-full rounded-lg py-2.5 text-sm font-semibold"
                disabled={submitting}
              >
                {submitting
                  ? mode === "login"
                    ? "Signing in..."
                    : "Creating account..."
                  : mode === "login"
                    ? "Sign In"
                    : "Create Account"}
                <ArrowRight className="size-4" />
              </ShimmerButton>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
