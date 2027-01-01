import { useCallback, useEffect, useState } from "react"
import { AnimatePresence, MotionConfig, motion } from "framer-motion"
import { fetchDashboard } from "@/api/tapasyaApi"
import { TapasyaMark } from "@/components/brand/PlatformLogos"
import { AppShell } from "@/components/layout/AppShell"
import { LenisProvider } from "@/components/motion/LenisProvider"
import { useAuth } from "@/context/AuthContext"
import { AuthPage } from "@/pages/AuthPage"
import { DashboardPage } from "@/pages/DashboardPage"
import { LandingPage } from "@/pages/LandingPage"
import { ProblemsPage } from "@/pages/ProblemsPage"
import { ProfilePage } from "@/pages/ProfilePage"
import { RevisionsPage } from "@/pages/RevisionsPage"
import { RoadmapPage } from "@/pages/RoadmapPage"
import { TopicDetailPage } from "@/pages/TopicDetailPage"
import { TopicsPage } from "@/pages/TopicsPage"

const EXACT_PATHS = new Set(["/", "/auth", "/topics", "/problems", "/dashboard", "/revisions", "/roadmap", "/profile"])

function normalizePath(raw) {
  if (raw === "/overview") return "/dashboard"
  if (raw.startsWith("/topics/") && raw.length > "/topics/".length) {
    return raw.replace(/\/+$/, "")
  }
  return EXACT_PATHS.has(raw) ? raw : "/"
}

export default function App() {
  const { isAuthenticated, initializing } = useAuth()
  const [path, setPath] = useState(() => normalizePath(window.location.pathname))
  const [stats, setStats] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [problemFilters, setProblemFilters] = useState(null)

  useEffect(() => {
    const onPopState = () => setPath(normalizePath(window.location.pathname))
    window.addEventListener("popstate", onPopState)
    return () => window.removeEventListener("popstate", onPopState)
  }, [])

  const navigate = useCallback((target) => {
    const next = normalizePath(target)
    if (next !== "/problems") {
      setProblemFilters(null)
    }
    if (window.location.pathname !== next) {
      window.history.pushState({}, "", next)
    }
    setPath(next)
    window.scrollTo({ top: 0, behavior: "instant" })
  }, [])

  const handleFilterProblems = useCallback((filters) => {
    setProblemFilters(filters)
    if (window.location.pathname !== "/problems") {
      window.history.pushState({}, "", "/problems")
    }
    setPath("/problems")
    window.scrollTo({ top: 0, behavior: "instant" })
  }, [])

  const handleDataChanged = useCallback(() => {
    setRefreshKey((k) => k + 1)
  }, [])

  useEffect(() => {
    if (!isAuthenticated) return
    let cancelled = false
    fetchDashboard()
      .then((dash) => {
        if (!cancelled) setStats(dash)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [isAuthenticated, refreshKey])

  if (initializing) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#0B1120] text-[#E2E8F0]">
        <div className="animate-pulse">
          <TapasyaMark className="size-10" />
        </div>
        <div className="font-mono-meta text-[10px] text-[#94A3B8]">
          Loading Tapasya
        </div>
      </div>
    )
  }

  let view
  if (path === "/") {
    view = (
      <motion.div
        key="landing"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      >
        <LandingPage isAuthenticated={isAuthenticated} onNavigate={navigate} />
      </motion.div>
    )
  } else if (!isAuthenticated) {
    view = (
      <motion.div
        key="auth"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      >
        <AuthPage
          onSuccess={() => navigate("/dashboard")}
          onBackHome={() => navigate("/")}
        />
      </motion.div>
    )
  } else {
    const activeAppPath = path === "/auth" ? "/dashboard" : path
    const isTopicDetail = activeAppPath.startsWith("/topics/")
    const topicSlug = isTopicDetail ? activeAppPath.slice("/topics/".length) : null

    view = (
      <motion.div
        key="app-shell"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      >
        <AppShell path={activeAppPath} onNavigate={navigate} stats={stats}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeAppPath}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              {activeAppPath === "/dashboard" && (
                <DashboardPage
                  onNavigate={navigate}
                  onFilterProblems={handleFilterProblems}
                  onStatsLoaded={setStats}
                  onDataChanged={handleDataChanged}
                  refreshKey={refreshKey}
                />
              )}
              {activeAppPath === "/topics" && (
                <TopicsPage onNavigate={navigate} refreshKey={refreshKey} />
              )}
              {isTopicDetail && (
                <TopicDetailPage
                  key={topicSlug}
                  slug={topicSlug}
                  onNavigate={navigate}
                  onDataChanged={handleDataChanged}
                />
              )}
              {activeAppPath === "/problems" && (
                <ProblemsPage
                  key={JSON.stringify(problemFilters || {})}
                  initialFilters={problemFilters}
                  onNavigate={navigate}
                  onDataChanged={handleDataChanged}
                />
              )}
              {activeAppPath === "/revisions" && (
                <RevisionsPage onDataChanged={handleDataChanged} />
              )}
              {activeAppPath === "/roadmap" && (
                <RoadmapPage
                  onNavigate={navigate}
                  onFilterProblems={handleFilterProblems}
                  refreshKey={refreshKey}
                />
              )}
              {activeAppPath === "/profile" && <ProfilePage />}
            </motion.div>
          </AnimatePresence>
        </AppShell>
      </motion.div>
    )
  }

  return (
    <MotionConfig reducedMotion="user">
      <LenisProvider>
        <AnimatePresence mode="wait">{view}</AnimatePresence>
      </LenisProvider>
    </MotionConfig>
  )
}
