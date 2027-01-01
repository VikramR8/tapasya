import { useRef, useState } from "react"
import { motion, useScroll, useMotionValueEvent } from "framer-motion"
import { ArrowUp, ArrowRight, Compass, HelpCircle, Layers } from "lucide-react"
import { useLenisScroll } from "./LenisProvider"

export function MagneticDock({ isAuthenticated, onNavigate }) {
  const { scrollTo } = useLenisScroll()
  const { scrollY } = useScroll()
  const [visible, setVisible] = useState(false)
  const [hoveredIdx, setHoveredIdx] = useState(null)
  const dockRef = useRef(null)

  useMotionValueEvent(scrollY, "change", (latest) => {
    setVisible(latest > 420)
  })

  const items = [
    { label: "Top", icon: ArrowUp, action: () => scrollTo(0) },
    { label: "Story", icon: Compass, action: () => scrollTo("#story") },
    { label: "Showcase", icon: Layers, action: () => scrollTo("#showcase") },
    { label: "FAQ", icon: HelpCircle, action: () => scrollTo("#faq") },
    {
      label: isAuthenticated ? "Dashboard" : "Sign In",
      icon: ArrowRight,
      accent: true,
      action: () => onNavigate(isAuthenticated ? "/dashboard" : "/auth"),
    },
  ]

  return (
    <motion.nav
      ref={dockRef}
      aria-label="Quick navigation dock"
      initial={false}
      animate={{
        opacity: visible ? 1 : 0,
        y: visible ? 0 : 28,
        pointerEvents: visible ? "auto" : "none",
      }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="fixed bottom-5 left-1/2 z-40 hidden -translate-x-1/2 items-center gap-1 rounded-full border border-[#D4AF37]/25 bg-[#161412]/90 p-1.5 backdrop-blur-md sm:flex"
      style={{ boxShadow: "0 18px 42px rgba(0,0,0,0.45)" }}
    >
      {items.map((item, idx) => {
        const Icon = item.icon
        const distance = hoveredIdx === null ? 3 : Math.abs(hoveredIdx - idx)
        const scale = distance === 0 ? 1.18 : distance === 1 ? 1.07 : 1

        return (
          <motion.button
            key={item.label}
            type="button"
            onClick={item.action}
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
            animate={{ scale }}
            transition={{ type: "spring", stiffness: 420, damping: 24 }}
            className={`group relative flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-colors ${
              item.accent
                ? "bg-[#D4AF37] text-[#0C0B0A] hover:bg-[#E8D5B5]"
                : "text-[#A69E92] hover:bg-[#D4AF37]/10 hover:text-[#F4F1EA]"
            }`}
          >
            <Icon className="size-3.5 shrink-0" />
            <span>{item.label}</span>
          </motion.button>
        )
      })}
    </motion.nav>
  )
}
