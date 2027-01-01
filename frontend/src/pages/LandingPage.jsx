import { useEffect, useMemo, useRef, useState } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useAutoAnimate } from "@formkit/auto-animate/react"
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion"
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Sparkles } from "lucide-react"
import { GfgLogo, LeetCodeLogo, TapasyaMark } from "@/components/brand/PlatformLogos"
import { BlurReveal, DecryptLabel } from "@/components/motion/DecryptBlurText"
import { useLenisScroll } from "@/components/motion/LenisProvider"
import { MagneticCursor } from "@/components/motion/MagneticCursor"
import { MagneticDock } from "@/components/motion/MagneticDock"
import { RiveEmblemSlot } from "@/components/motion/RiveEmblemSlot"
import { RoyalMarquee } from "@/components/motion/RoyalMarquee"
import { SacredDivider, SacredMandala } from "@/components/motion/SacredGeometrySvg"
import { ShimmerButton } from "@/components/motion/ShimmerButton"
import { SpringTiltCard } from "@/components/motion/SpringTiltCard"
import { TextMorph } from "@/components/motion/TextMorph"

gsap.registerPlugin(ScrollTrigger)

const STORY_CHAPTERS = [
  {
    index: "01",
    eyebrow: "Curation",
    title: "Every problem earns its place.",
    body: "Three hundred and fifty distinct problems distilled across eleven foundational domains and sixty-seven recognizable patterns—drawn exclusively from LeetCode and GeeksforGeeks. No filler, no duplicates, no hunting for what comes next.",
    stat: "350 UNIQUE · 11 DOMAINS",
  },
  {
    index: "02",
    eyebrow: "Honesty",
    title: "Log how you actually solved it.",
    body: "A green checkmark hides the truth. Tapasya records whether you needed the editorial, took a hint, or solved it cold on your own. Only unassisted clarity moves a problem forward.",
    stat: "3 HONEST SOLVE MODES",
  },
  {
    index: "03",
    eyebrow: "Spaced Recall",
    title: "Memory scheduled with precision.",
    body: "Read the solution and it returns in two days. Lean on a hint and it waits four. Solve independently and it rests for seven. Prove it twice consecutively without help, and the problem graduates to Mastered.",
    stat: "+2D · +4D · +7D · RETIRED",
  },
  {
    index: "04",
    eyebrow: "Devotion",
    title: "Quiet momentum, made visible.",
    body: "A daily cadence of three LeetCode and two GeeksforGeeks problems, a year-long obsidian-and-gold activity ledger, and a calm revision queue keep your focus on the single problem in front of you.",
    stat: "3 LC + 2 GFG DAILY",
  },
]

const SIM_MODES = [
  {
    key: "READ_SOLUTION",
    label: "Read Solution",
    interval: "+2 days",
    streak: 0,
    status: "In Revision",
    note: "Streak resets to 0. Revisit in 48 hours to test genuine recall.",
  },
  {
    key: "USED_HINT",
    label: "With Hint",
    interval: "+4 days",
    streak: 0,
    status: "In Revision",
    note: "Streak resets to 0. Re-attempt independently in four days.",
  },
  {
    key: "IND_1",
    label: "Independent #1",
    interval: "+7 days",
    streak: 1,
    status: "In Revision",
    note: "One unassisted solve logged. One more graduates this problem.",
  },
  {
    key: "IND_2",
    label: "Independent #2",
    interval: "Retired",
    streak: 2,
    status: "Mastered",
    note: "Two consecutive independent solves achieved. Removed from daily queue.",
  },
]

const DOMAIN_CATEGORIES = [
  { key: "ALL", label: "All Domains" },
  { key: "CORE", label: "Core Structures" },
  { key: "GRAPHS", label: "Trees & Graphs" },
  { key: "PARADIGMS", label: "Paradigms" },
]

const DOMAINS = [
  { num: "01", name: "Arrays & Strings", cat: "CORE", patterns: "Two Pointers · Sliding Window · Prefix Sum" },
  { num: "02", name: "Hashing & Math", cat: "CORE", patterns: "Frequency Maps · Modular Arithmetic" },
  { num: "03", name: "Binary Search", cat: "PARADIGMS", patterns: "Bounds · Search on Answer · Rotated Arrays" },
  { num: "04", name: "Linked Lists", cat: "CORE", patterns: "Fast & Slow · Reversal · K-Group" },
  { num: "05", name: "Stacks & Queues", cat: "CORE", patterns: "Monotonic Stack · Deque · Design" },
  { num: "06", name: "Recursion & Backtracking", cat: "PARADIGMS", patterns: "Subsets · Permutations · Pruning" },
  { num: "07", name: "Trees & BST", cat: "GRAPHS", patterns: "Traversals · LCA · Diameter · Views" },
  { num: "08", name: "Heaps & Greedy", cat: "PARADIGMS", patterns: "Top-K · Intervals · Priority Queues" },
  { num: "09", name: "Graphs", cat: "GRAPHS", patterns: "BFS · DFS · Topological Sort · Dijkstra" },
  { num: "10", name: "Dynamic Programming", cat: "PARADIGMS", patterns: "1D · Grids · Knapsack · Subsequences" },
  { num: "11", name: "Tries & Bit Manipulation", cat: "CORE", patterns: "Prefix Trees · XOR · Bitmasks" },
]

const FAQS = [
  {
    q: "How does Tapasya decide when a problem returns?",
    a: "Every logged attempt follows one transparent rule: reading a solution schedules a review in 2 days (streak 0), using a hint schedules 4 days (streak 0), a first independent solve schedules 7 days (streak 1), and a second consecutive independent solve marks the problem Mastered and retires it from your queue.",
  },
  {
    q: "Why both LeetCode and GeeksforGeeks?",
    a: "Each of the 350 curated problems links to exactly one platform—254 on LeetCode and 96 on GeeksforGeeks—choosing the clearest problem statement and strongest practice fit for that pattern.",
  },
  {
    q: "Can I still find and practice mastered problems later?",
    a: "Yes. Retiring a problem only removes it from automated revision recommendations so your queue stays light. You can search, open, review, or reset any problem anytime in the Problems Bank.",
  },
  {
    q: "What happens if I take a hint on a problem I had solved once independently?",
    a: "Your independent streak resets to zero and the problem returns in 4 days. That way mastery always reflects two back-to-back clean solves, never luck.",
  },
  {
    q: "Where do my notes, streaks, and profile details live?",
    a: "Everything—your approach notes, daily logs, streaks, avatar, bio, college, and skills—stays private inside your account and syncs directly with your dashboard.",
  },
]

const HEAT_SAMPLE = [
  0, 1, 2, 0, 3, 4, 2, 1, 0, 2, 3, 1, 4, 2,
  1, 0, 3, 2, 1, 4, 3, 2, 0, 1, 2, 4, 3, 1,
  2, 3, 4, 2, 1, 0, 2, 3, 4, 3, 2, 1, 3, 4,
]
const HEAT_COLORS = ["#1E1B18", "#3F1926", "#6B2A38", "#A68429", "#D4AF37"]

export function LandingPage({ isAuthenticated, onNavigate }) {
  const { scrollTo } = useLenisScroll()
  const { scrollY } = useScroll()
  const [navSolid, setNavSolid] = useState(false)
  const [activeStep, setActiveStep] = useState(0)
  const [simKey, setSimKey] = useState("IND_1")
  const [domainCat, setDomainCat] = useState("ALL")
  const [openFaq, setOpenFaq] = useState(0)

  const heroRef = useRef(null)
  const storyPinRef = useRef(null)

  const [simPanelRef] = useAutoAnimate({ duration: 280 })
  const [domainGridRef] = useAutoAnimate({ duration: 320 })
  const [faqListRef] = useAutoAnimate({ duration: 280 })

  useMotionValueEvent(scrollY, "change", (latest) => {
    setNavSolid(latest > 48)
  })

  // GSAP Hero Entrance Timeline
  useEffect(() => {
    const heroEl = heroRef.current
    if (!heroEl) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced) return

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } })
      tl.from(".hero-eyebrow", { opacity: 0, y: 14, duration: 0.6 })
        .from(".hero-word", { opacity: 0, y: 34, duration: 0.85, stagger: 0.09 }, "-=0.35")
        .from(".hero-sub", { opacity: 0, y: 18, duration: 0.65 }, "-=0.45")
        .from(".hero-cta", { opacity: 0, y: 16, duration: 0.6, stagger: 0.08 }, "-=0.4")
        .from(".hero-emblem", { opacity: 0, scale: 0.92, duration: 0.95 }, "-=0.75")
    }, heroEl)

    return () => ctx.revert()
  }, [])

  // GSAP Pinned Scroll Storytelling (desktop only; graceful stack on mobile & reduced motion)
  useEffect(() => {
    const pinEl = storyPinRef.current
    if (!pinEl) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced) return

    const mm = gsap.matchMedia()
    mm.add("(min-width: 1024px)", () => {
      ScrollTrigger.create({
        trigger: pinEl,
        start: "top top",
        end: "+=2800",
        pin: true,
        scrub: 0.6,
        onUpdate: (self) => {
          const idx = Math.min(
            STORY_CHAPTERS.length - 1,
            Math.floor(self.progress * STORY_CHAPTERS.length)
          )
          setActiveStep(idx)
        },
      })
    })

    return () => mm.revert()
  }, [])

  const activeSim = useMemo(
    () => SIM_MODES.find((m) => m.key === simKey) || SIM_MODES[0],
    [simKey]
  )

  const filteredDomains = useMemo(
    () => (domainCat === "ALL" ? DOMAINS : DOMAINS.filter((d) => d.cat === domainCat)),
    [domainCat]
  )

  const primaryCtaTarget = isAuthenticated ? "/dashboard" : "/auth"
  const primaryCtaLabel = isAuthenticated ? "Go to Dashboard" : "Begin Your Practice"

  return (
    <div className="dark relative min-h-screen bg-[#0C0B0A] text-[#F4F1EA]">
      {/* Faint film grain overlay across landing canvas */}
      <div aria-hidden="true" className="film-grain fixed inset-0 z-[50]" />

      {/* Custom Magnetic Gold Cursor (desktop fine pointers only) */}
      <MagneticCursor />

      {/* Floating Morphing Top Navbar */}
      <header className="fixed inset-x-0 top-0 z-40 flex justify-center px-4 pt-4 sm:px-6">
        <motion.nav
          aria-label="Primary"
          animate={{
            maxWidth: navSolid ? 920 : 1240,
            paddingTop: navSolid ? 8 : 14,
            paddingBottom: navSolid ? 8 : 14,
          }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className={`flex w-full items-center justify-between rounded-full px-5 transition-colors duration-300 ${
            navSolid
              ? "border border-[#D4AF37]/20 bg-[#161412]/85 backdrop-blur-md"
              : "border border-transparent bg-transparent"
          }`}
        >
          <button
            type="button"
            onClick={() => scrollTo(0)}
            className="flex items-center gap-2.5 text-left"
          >
            <TapasyaMark className="size-7 shrink-0" />
            <span className="font-display text-xl font-semibold tracking-tight text-[#F4F1EA]">
              Tapasya
            </span>
          </button>

          <div className="hidden items-center gap-7 text-xs font-medium tracking-wide text-[#A69E92] md:flex">
            {[
              { label: "Philosophy", target: "#story" },
              { label: "Showcase", target: "#showcase" },
              { label: "Domains", target: "#domains" },
              { label: "FAQ", target: "#faq" },
            ].map((link) => (
              <button
                key={link.label}
                type="button"
                onClick={() => scrollTo(link.target)}
                className="transition-colors hover:text-[#E8D5B5]"
              >
                {link.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => onNavigate("/dashboard")}
                data-cursor="magnetic"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-[#D4AF37] px-4 py-2 text-xs font-semibold tracking-wide text-[#0C0B0A] transition-colors hover:bg-[#E8D5B5]"
              >
                Go to Dashboard
                <ArrowRight className="size-3.5" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate("/auth")}
                  className="hidden rounded-full px-3.5 py-2 text-xs font-medium text-[#E8D5B5] transition-colors hover:text-[#F4F1EA] sm:inline-flex"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("/auth")}
                  data-cursor="magnetic"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-[#D4AF37] px-4 py-2 text-xs font-semibold tracking-wide text-[#0C0B0A] transition-colors hover:bg-[#E8D5B5]"
                >
                  Get Started
                  <ArrowRight className="size-3.5" />
                </button>
              </>
            )}
          </div>
        </motion.nav>
      </header>

      {/* HERO SECTION (100dvh) */}
      <section
        ref={heroRef}
        className="relative flex min-h-[100dvh] flex-col justify-center overflow-hidden px-6 pt-28 pb-16 sm:px-10"
      >
        {/* Warm Radial Ambient Glow — Imperial Maroon & Antique Gold */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(62% 52% at 68% 42%, rgba(74, 21, 37, 0.42) 0%, rgba(12, 11, 10, 0) 70%), radial-gradient(46% 38% at 22% 18%, rgba(212, 175, 55, 0.08) 0%, rgba(12, 11, 10, 0) 72%)",
          }}
        />
        {/* Subtle vertical editorial guide lines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-full max-w-[1280px] -translate-x-1/2 justify-between px-6 lg:flex"
        >
          <div className="h-full w-px bg-[#D4AF37]/[0.06]" />
          <div className="h-full w-px bg-[#D4AF37]/[0.06]" />
        </div>

        <div className="relative z-10 mx-auto grid w-full max-w-[1220px] items-center gap-12 lg:grid-cols-[1.18fr_0.82fr]">
          <div className="space-y-8">
            <div className="hero-eyebrow inline-flex items-center gap-2.5 rounded-full border border-[#D4AF37]/25 bg-[#161412]/80 px-4 py-1.5 backdrop-blur-xs">
              <span className="size-1.5 rounded-full bg-[#D4AF37]" />
              <span className="font-mono-meta text-[10px] text-[#E8D5B5]">
                350 Curated Problems · Spaced Repetition
              </span>
            </div>

            <h1 className="font-display text-[clamp(3.2rem,6.6vw,6.1rem)] font-medium leading-[0.98] tracking-[-0.025em] text-[#F4F1EA]">
              <span className="hero-word block">Crafted for quiet,</span>
              <span className="hero-word block">
                unhurried{" "}
                <TextMorph words={["mastery.", "discipline.", "retention.", "focus."]} />
              </span>
            </h1>

            <p className="hero-sub max-w-xl text-base leading-[1.75] text-[#A69E92] sm:text-lg">
              Tapasya is a disciplined practice journal for data structures and algorithms. Log honest attempts, revisit problems at the exact moment memory fades, and graduate each pattern only when you truly own it.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <div className="hero-cta">
                <ShimmerButton onClick={() => onNavigate(primaryCtaTarget)}>
                  {primaryCtaLabel}
                  <ArrowRight className="size-4" />
                </ShimmerButton>
              </div>
              <div className="hero-cta">
                <button
                  type="button"
                  onClick={() => scrollTo("#story")}
                  className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/25 px-6 py-3 text-sm font-medium text-[#E8D5B5] transition-colors hover:border-[#D4AF37]/55 hover:bg-[#161412]"
                >
                  Explore the System
                </button>
              </div>
            </div>

            <div className="hero-cta flex flex-wrap items-center gap-8 border-t border-[#D4AF37]/12 pt-7">
              {[
                { val: "350", label: "Unique Problems" },
                { val: "11 / 67", label: "Domains · Patterns" },
                { val: "+2 / +4 / +7", label: "Recall Cadence (Days)" },
              ].map((stat) => (
                <div key={stat.label}>
                  <div className="font-mono text-base font-medium tracking-wider text-[#E8D5B5] tabular-nums">
                    {stat.val}
                  </div>
                  <div className="font-mono-meta mt-1 text-[9px] text-[#A69E92]">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="hero-emblem flex items-center justify-center">
            <RiveEmblemSlot />
          </div>
        </div>

        {/* Scroll Cue */}
        <button
          type="button"
          onClick={() => scrollTo("#story")}
          className="font-mono-meta absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1.5 text-[9px] text-[#A69E92]/80 transition-colors hover:text-[#E8D5B5] sm:flex"
        >
          <span>Scroll</span>
          <ChevronDown className="size-3.5 animate-bounce text-[#D4AF37]" />
        </button>
      </section>

      {/* INFINITE SERIF MARQUEE */}
      <RoyalMarquee />

      {/* PINNED SCROLL STORYTELLING (#story) */}
      <section id="story" ref={storyPinRef} className="relative bg-[#0C0B0A] py-20 lg:flex lg:min-h-[100dvh] lg:items-center lg:py-0">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(50% 45% at 75% 50%, rgba(74, 21, 37, 0.22) 0%, transparent 72%)",
          }}
        />
        <div className="relative z-10 mx-auto w-full max-w-[1220px] px-6 sm:px-10">
          {/* Desktop pinned view */}
          <div className="hidden items-center gap-16 lg:grid lg:grid-cols-[1.05fr_0.95fr]">
            <div className="space-y-8">
              <div className="flex items-center gap-4">
                <span className="font-mono-meta text-[10px] text-[#D4AF37]">
                  <DecryptLabel text={`CHAPTER ${STORY_CHAPTERS[activeStep].index} / 04`} />
                </span>
                <div className="h-px flex-1 bg-[#D4AF37]/15">
                  <div
                    className="h-full bg-[#D4AF37] transition-all duration-500"
                    style={{ width: `${((activeStep + 1) / STORY_CHAPTERS.length) * 100}%` }}
                  />
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={STORY_CHAPTERS[activeStep].index}
                  initial={{ opacity: 0, y: 20, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -16, filter: "blur(6px)" }}
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-5"
                >
                  <div className="font-mono-meta text-[11px] text-[#E8D5B5]/75">
                    {STORY_CHAPTERS[activeStep].eyebrow}
                  </div>
                  <h2 className="font-display text-5xl font-medium leading-[1.06] tracking-tight text-[#F4F1EA]">
                    {STORY_CHAPTERS[activeStep].title}
                  </h2>
                  <p className="max-w-lg text-base leading-[1.8] text-[#A69E92]">
                    {STORY_CHAPTERS[activeStep].body}
                  </p>
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/25 bg-[#161412] px-4 py-1.5 font-mono text-[11px] tracking-[0.14em] text-[#D4AF37]">
                    <Sparkles className="size-3" />
                    {STORY_CHAPTERS[activeStep].stat}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Clickable chapter step rail */}
              <div className="flex gap-2 pt-4">
                {STORY_CHAPTERS.map((chap, idx) => (
                  <button
                    key={chap.index}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    className={`rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.1em] transition-colors ${
                      idx === activeStep
                        ? "border-[#D4AF37]/60 bg-[#D4AF37]/15 text-[#E8D5B5]"
                        : "border-[#D4AF37]/15 text-[#A69E92] hover:border-[#D4AF37]/35 hover:text-[#F4F1EA]"
                    }`}
                  >
                    {chap.index}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col items-center justify-center">
              <div className="relative flex w-full max-w-[400px] items-center justify-center">
                <SacredMandala activeStep={activeStep} className="size-full" />
              </div>
            </div>
          </div>

          {/* Mobile / Tablet vertical editorial stack */}
          <div className="space-y-10 lg:hidden">
            <BlurReveal className="space-y-2">
              <span className="font-mono-meta text-[10px] text-[#D4AF37]">
                The Method
              </span>
              <h2 className="font-display text-4xl font-medium tracking-tight text-[#F4F1EA]">
                Four quiet principles.
              </h2>
            </BlurReveal>
            <div className="space-y-6">
              {STORY_CHAPTERS.map((chap) => (
                <BlurReveal
                  key={chap.index}
                  className="rounded-2xl border border-[#D4AF37]/15 bg-[#161412] p-6 space-y-3"
                >
                  <div className="flex items-center justify-between font-mono-meta text-[10px] text-[#D4AF37]">
                    <span>{chap.index} · {chap.eyebrow}</span>
                  </div>
                  <h3 className="font-display text-3xl font-medium text-[#F4F1EA]">
                    {chap.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#A69E92]">{chap.body}</p>
                </BlurReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1220px] px-6 sm:px-10">
        <SacredDivider />
      </div>

      {/* INTERACTIVE ROYAL BENTO SHOWCASE (#showcase) */}
      <section id="showcase" className="relative px-6 py-24 sm:px-10">
        <div className="mx-auto max-w-[1220px] space-y-12">
          <BlurReveal className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <div className="font-mono-meta text-[10px] text-[#D4AF37]">
                <DecryptLabel text="SIGNATURE ARCHITECTURE" />
              </div>
              <h2 className="font-display text-4xl font-medium leading-[1.08] tracking-tight text-[#F4F1EA] sm:text-5xl">
                Designed like a study, <span className="italic text-[#D4AF37]">engineered</span> for recall.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[#A69E92]">
              Every surface keeps cognitive clutter away so your energy belongs to the algorithm—never the tracker.
            </p>
          </BlurReveal>

          <div className="grid gap-5 lg:grid-cols-3">
            {/* Featured Wide Card with Border Beam + Interactive Auto-Animate Simulator */}
            <SpringTiltCard borderBeam tiltStrength={3} className="lg:col-span-2">
              <div className="flex h-full flex-col justify-between gap-8 p-7 sm:p-8">
                <div className="space-y-2">
                  <div className="font-mono-meta text-[10px] text-[#D4AF37]">
                    Interactive Preview · Recall Engine
                  </div>
                  <h3 className="font-display text-3xl font-medium text-[#F4F1EA]">
                    Try the spaced-repetition cadence.
                  </h3>
                  <p className="max-w-lg text-sm leading-relaxed text-[#A69E92]">
                    Select how you solved a problem today to preview exactly when Tapasya returns it to your queue.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {SIM_MODES.map((m) => {
                      const active = simKey === m.key
                      return (
                        <button
                          key={m.key}
                          type="button"
                          onClick={() => setSimKey(m.key)}
                          className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                            active
                              ? "border-[#D4AF37] bg-[#D4AF37] text-[#0C0B0A]"
                              : "border-[#D4AF37]/20 bg-[#0C0B0A]/60 text-[#E8D5B5] hover:border-[#D4AF37]/45"
                          }`}
                        >
                          {m.label}
                        </button>
                      )
                    })}
                  </div>

                  <div
                    ref={simPanelRef}
                    className="rounded-xl border border-[#D4AF37]/15 bg-[#0C0B0A]/80 p-5"
                  >
                    <div
                      key={activeSim.key}
                      className="flex flex-wrap items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-xs tracking-wider text-[#D4AF37] uppercase">
                            {activeSim.status}
                          </span>
                          <span className="text-[#A69E92]/40">·</span>
                          <span className="font-mono text-xs text-[#A69E92]">
                            Streak {activeSim.streak} / 2
                          </span>
                        </div>
                        <p className="text-sm text-[#E8D5B5]/90">{activeSim.note}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex gap-1.5">
                          {[0, 1].map((dot) => (
                            <span
                              key={dot}
                              className={`flex size-6 items-center justify-center rounded-full border ${
                                dot < activeSim.streak
                                  ? "border-[#D4AF37] bg-[#D4AF37] text-[#0C0B0A]"
                                  : "border-[#D4AF37]/25 bg-transparent"
                              }`}
                            >
                              {dot < activeSim.streak && <Check className="size-3.5" />}
                            </span>
                          ))}
                        </div>
                        <div className="rounded-lg border border-[#D4AF37]/30 bg-[#161412] px-3 py-1.5 font-mono text-xs font-medium text-[#E8D5B5]">
                          {activeSim.interval}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </SpringTiltCard>

            {/* Card 2: Platform Split */}
            <SpringTiltCard tiltStrength={5}>
              <div className="flex h-full flex-col justify-between gap-8 p-7">
                <div className="space-y-2">
                  <div className="font-mono-meta text-[10px] text-[#D4AF37]">
                    Curated Bank
                  </div>
                  <h3 className="font-display text-3xl font-medium text-[#F4F1EA]">
                    350 distinct links.
                  </h3>
                  <p className="text-sm leading-relaxed text-[#A69E92]">
                    Every problem points directly to one clean, free practice statement.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 text-[#E8D5B5]">
                        <LeetCodeLogo className="size-4" />
                        LeetCode
                      </span>
                      <span className="font-mono text-[#A69E92]">254</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-[#0C0B0A]">
                      <div className="h-full w-[72.6%] rounded-full bg-[#FFA116]" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 text-[#E8D5B5]">
                        <GfgLogo className="size-5" />
                        GeeksforGeeks
                      </span>
                      <span className="font-mono text-[#A69E92]">96</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-[#0C0B0A]">
                      <div className="h-full w-[27.4%] rounded-full bg-[#2F8D46]" />
                    </div>
                  </div>
                </div>
              </div>
            </SpringTiltCard>

            {/* Card 3: Daily Cadence */}
            <SpringTiltCard tiltStrength={5}>
              <div className="flex h-full flex-col justify-between gap-6 p-7">
                <div className="space-y-2">
                  <div className="font-mono-meta text-[10px] text-[#D4AF37]">
                    Daily Target
                  </div>
                  <h3 className="font-display text-3xl font-medium text-[#F4F1EA]">
                    3 LC + 2 GFG.
                  </h3>
                  <p className="text-sm leading-relaxed text-[#A69E92]">
                    A sustainable five-problem rhythm tracked on your dashboard every morning.
                  </p>
                </div>
                <div className="flex items-end gap-2 pt-2">
                  {[42, 68, 55, 84, 62, 92, 74].map((h, idx) => (
                    <div
                      key={idx}
                      className="flex-1 rounded-t-sm bg-gradient-to-t from-[#4A1525] to-[#D4AF37]/85"
                      style={{ height: `${h}px` }}
                    />
                  ))}
                </div>
              </div>
            </SpringTiltCard>

            {/* Card 4: Yearly Ledger Preview */}
            <SpringTiltCard tiltStrength={4} className="lg:col-span-2">
              <div className="flex h-full flex-col justify-between gap-6 p-7 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="font-mono-meta text-[10px] text-[#D4AF37]">
                      Consistency Ledger
                    </div>
                    <h3 className="font-display text-3xl font-medium text-[#F4F1EA]">
                      Obsidian, Imperial Maroon &amp; Gold.
                    </h3>
                    <p className="max-w-lg text-sm leading-relaxed text-[#A69E92]">
                      Track streaks, personal notes, college &amp; skills profile card, segmented time charts, and a 365-day activity heatmap inside your workspace.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate(primaryCtaTarget)}
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.12em] text-[#D4AF37] uppercase transition-colors hover:text-[#E8D5B5]"
                  >
                    Open Workspace
                    <ArrowUpRight className="size-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-14 gap-1.5">
                  {HEAT_SAMPLE.map((lvl, idx) => (
                    <div
                      key={idx}
                      className="aspect-square rounded-[4px]"
                      style={{ backgroundColor: HEAT_COLORS[lvl] }}
                    />
                  ))}
                </div>
              </div>
            </SpringTiltCard>
          </div>
        </div>
      </section>

      {/* FILTERABLE 11-DOMAIN INDEX (#domains — Auto Animate + LayoutId) */}
      <section id="domains" className="px-6 py-20 sm:px-10">
        <div className="mx-auto max-w-[1220px] space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <BlurReveal className="space-y-3">
              <div className="font-mono-meta text-[10px] text-[#D4AF37]">
                <DecryptLabel text="CURRICULUM INDEX · 11 DOMAINS" />
              </div>
              <h2 className="font-display text-4xl font-medium tracking-tight text-[#F4F1EA] sm:text-5xl">
                Every core <span className="italic text-[#D4AF37]">discipline</span> mapped.
              </h2>
            </BlurReveal>

            <div className="inline-flex flex-wrap gap-1 rounded-full border border-[#D4AF37]/20 bg-[#161412] p-1">
              {DOMAIN_CATEGORIES.map((cat) => {
                const active = domainCat === cat.key
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setDomainCat(cat.key)}
                    className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      active ? "text-[#0C0B0A]" : "text-[#A69E92] hover:text-[#F4F1EA]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="landingDomainFilter"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#D4AF37]"
                      />
                    )}
                    <span className="relative z-10">{cat.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div
            ref={domainGridRef}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filteredDomains.map((dom) => (
              <div
                key={dom.num}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[#D4AF37]/15 bg-[#161412] p-5 transition-colors hover:border-[#D4AF37]/38"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="font-mono text-xs text-[#D4AF37]">{dom.num}</span>
                  <span className="font-mono-meta text-[9px] text-[#A69E92]">
                    {dom.cat}
                  </span>
                </div>
                <div className="space-y-1">
                  <h3 className="font-display text-2xl font-medium text-[#F4F1EA]">
                    {dom.name}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#A69E92]">{dom.patterns}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ ACCORDION (#faq — Auto Animate) */}
      <section id="faq" className="px-6 py-24 sm:px-10">
        <div className="mx-auto max-w-3xl space-y-10">
          <BlurReveal className="space-y-3 text-center">
            <div className="font-mono-meta text-[10px] text-[#D4AF37]">
              <DecryptLabel text="FREQUENT QUESTIONS" />
            </div>
            <h2 className="font-display text-4xl font-medium tracking-tight text-[#F4F1EA] sm:text-5xl">
              Clear answers, <span className="italic text-[#D4AF37]">no guesswork.</span>
            </h2>
          </BlurReveal>

          <div
            ref={faqListRef}
            className="divide-y divide-[#D4AF37]/15 rounded-2xl border border-[#D4AF37]/15 bg-[#161412]"
          >
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                    aria-expanded={isOpen}
                  >
                    <span className="font-display text-xl font-medium text-[#F4F1EA] sm:text-2xl">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`size-4 shrink-0 text-[#D4AF37] transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-6 text-sm leading-[1.8] text-[#A69E92]">
                      {item.a}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1220px] px-6 sm:px-10">
        <SacredDivider />
      </div>

      {/* GRAND FINAL CTA & FOOTER */}
      <footer className="relative overflow-hidden px-6 pt-24 pb-28 sm:px-10 sm:pb-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[420px]"
          style={{
            background:
              "radial-gradient(50% 60% at 50% 100%, rgba(74, 21, 37, 0.36) 0%, transparent 72%)",
          }}
        />
        <div className="relative z-10 mx-auto max-w-[1220px] space-y-16">
          <BlurReveal className="flex flex-col items-center space-y-8 text-center">
            <div className="font-mono-meta text-[10px] text-[#D4AF37]">
              Begin Today
            </div>
            <h2 className="max-w-3xl font-display text-[clamp(2.8rem,6vw,5.4rem)] font-medium leading-[1.02] tracking-tight text-[#F4F1EA]">
              Return tomorrow. <br />
              <span className="italic text-[#D4AF37]">Leave sharper than today.</span>
            </h2>
            <ShimmerButton onClick={() => onNavigate(primaryCtaTarget)} className="px-8 py-3.5 text-sm">
              {primaryCtaLabel}
              <ArrowRight className="size-4" />
            </ShimmerButton>
          </BlurReveal>

          <div className="flex flex-wrap items-center justify-between gap-6 border-t border-[#D4AF37]/15 pt-8 text-xs text-[#A69E92]">
            <div className="flex items-center gap-2.5">
              <TapasyaMark className="size-6" />
              <span className="font-display text-lg font-medium text-[#F4F1EA]">Tapasya</span>
              <span className="font-mono-meta ml-2 text-[9px] text-[#A69E92]/75">
                Disciplined DSA Practice
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => onNavigate("/problems")}
                className="transition-colors hover:text-[#E8D5B5]"
              >
                Problems
              </button>
              <button
                type="button"
                onClick={() => onNavigate("/dashboard")}
                className="transition-colors hover:text-[#E8D5B5]"
              >
                Dashboard
              </button>
              <button
                type="button"
                onClick={() => onNavigate("/revisions")}
                className="transition-colors hover:text-[#E8D5B5]"
              >
                Revisions
              </button>
              <button
                type="button"
                onClick={() => onNavigate("/roadmap")}
                className="transition-colors hover:text-[#E8D5B5]"
              >
                Roadmap
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Sleek Magnetic Bottom Dock */}
      <MagneticDock isAuthenticated={isAuthenticated} onNavigate={onNavigate} />
    </div>
  )
}
