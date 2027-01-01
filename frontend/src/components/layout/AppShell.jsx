import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  Flame,
  Home,
  Layers,
  LayoutGrid,
  ListChecks,
  LogOut,
  Map,
  Menu,
  Moon,
  RefreshCw,
  Sun,
  X,
} from "lucide-react"
import { TapasyaMark } from "@/components/brand/PlatformLogos"
import { useAuth } from "@/context/AuthContext"
import { useTheme } from "@/context/ThemeContext"

const NAV_ITEMS = [
  { path: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { path: "/topics", label: "Topics", icon: Layers },
  { path: "/problems", label: "Problems", icon: ListChecks },
  { path: "/revisions", label: "Revisions", icon: RefreshCw, showDue: true },
  { path: "/roadmap", label: "Roadmap", icon: Map },
]

const PAGE_TITLES = {
  "/topics": "Topics",
  "/problems": "Problems",
  "/dashboard": "Dashboard",
  "/revisions": "Revisions",
  "/roadmap": "Roadmap",
  "/profile": "Profile",
}

function SidebarBody({ path, onNavigate, stats, onCloseMobile }) {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()

  const initials = (user?.fullName || user?.username || "U")
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  const handleNav = (target) => {
    onNavigate(target)
    onCloseMobile?.()
  }

  return (
    <div className="flex h-full flex-col">
      {/* Brand Wordmark (links to public Landing Page /) */}
      <div className="flex h-16 items-center justify-between px-5">
        <button
          type="button"
          onClick={() => handleNav("/")}
          className="flex items-center gap-2.5 text-left"
          title="Visit Landing Page"
        >
          <TapasyaMark className="size-7 shrink-0" />
          <span className="font-display text-xl font-semibold tracking-tight text-foreground">
            Tapasya
          </span>
        </button>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground lg:hidden"
            aria-label="Close navigation"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {/* Primary Navigation */}
      <nav className="flex-1 space-y-1 px-3 pt-2" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const active = path === item.path || (item.path === "/topics" && path.startsWith("/topics/"))
          return (
            <button
              key={item.path}
              type="button"
              onClick={() => handleNav(item.path)}
              className={`relative flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? "text-gold"
                  : "text-muted-foreground hover:text-sidebar-accent-foreground"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="sidebarActivePill"
                  transition={{ type: "spring", stiffness: 460, damping: 36 }}
                  className="absolute inset-0 rounded-lg border border-gold/25 bg-gold-soft"
                />
              )}
              <span className="relative z-10 flex items-center gap-2.5">
                <Icon className="size-4 shrink-0" strokeWidth={active ? 2 : 1.7} />
                {item.label}
              </span>
              {item.showDue && stats?.dueForRevisionCount > 0 && (
                <span className="relative z-10 rounded-md bg-gold-soft px-1.5 py-0.5 font-mono text-[10px] font-semibold text-gold tabular-nums">
                  {stats.dueForRevisionCount}
                </span>
              )}
            </button>
          )
        })}

        <div className="pt-3">
          <div className="mb-2 border-t border-sidebar-border" />
          <button
            type="button"
            onClick={() => handleNav("/")}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
          >
            <Home className="size-3.5 shrink-0" />
            Landing Page
          </button>
        </div>
      </nav>

      {/* Bottom Controls */}
      <div className="space-y-2 border-t border-sidebar-border p-3">
        <button
          type="button"
          onClick={() => handleNav("/profile")}
          className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors ${
            path === "/profile" ? "bg-gold-soft text-foreground" : "hover:bg-sidebar-accent"
          }`}
        >
          {user?.profileImageUrl ? (
            <img
              src={user.profileImageUrl}
              alt={user.username}
              className="size-8 shrink-0 rounded-full object-cover ring-1 ring-border"
            />
          ) : (
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-gold-soft font-display text-sm font-semibold text-gold">
              {initials}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-semibold text-foreground">
              {user?.fullName || user?.username}
            </div>
            <div className="truncate text-[11px] text-muted-foreground">@{user?.username}</div>
          </div>
        </button>

        {/* Pinned Theme Toggle + Logout */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-gold/35 hover:text-foreground"
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
            <span>{theme === "dark" ? "Light" : "Dark"}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              logout()
              onNavigate("/")
            }}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-destructive/35 hover:text-destructive"
            aria-label="Log out"
            title="Log out"
          >
            <LogOut className="size-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}

export function AppShell({ path, onNavigate, stats, children }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const pageTitle = path.startsWith("/topics/") ? "Topic Workspace" : PAGE_TITLES[path] || "Tapasya"

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Slim Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 border-r border-sidebar-border bg-sidebar lg:block">
        <SidebarBody path={path} onNavigate={onNavigate} stats={stats} />
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-40 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-[#0B1120]/65 backdrop-blur-[2px]"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -240 }}
              animate={{ x: 0 }}
              exit={{ x: -240 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-50 h-full w-60 border-r border-sidebar-border bg-sidebar shadow-xl"
            >
              <SidebarBody
                path={path}
                onNavigate={onNavigate}
                stats={stats}
                onCloseMobile={() => setMobileOpen(false)}
              />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/88 px-5 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="size-5" />
            </button>
            <div className="flex items-center gap-2 lg:hidden">
              <TapasyaMark className="size-5" />
            </div>
            <span className="font-mono-meta text-[11px] text-foreground/85">
              {pageTitle}
            </span>
          </div>

          <div
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-medium tabular-nums transition-colors ${
              stats?.solvedToday
                ? "border-gold/35 bg-gold-soft text-gold"
                : "border-border bg-card text-muted-foreground"
            }`}
            title={
              stats?.solvedToday
                ? "Daily streak active — practiced today"
                : "Log a solve today to keep your streak alive"
            }
          >
            <Flame className={`size-3.5 ${stats?.solvedToday ? "text-gold" : ""}`} />
            <span>{stats?.currentStreak ?? 0}D STREAK</span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1260px] flex-1 px-5 py-7 sm:px-8 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  )
}
