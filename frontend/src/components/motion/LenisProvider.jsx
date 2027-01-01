import { createContext, useCallback, useContext, useEffect, useRef } from "react"
import Lenis from "lenis"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(ScrollTrigger)

const LenisContext = createContext({ scrollTo: () => {} })

export function LenisProvider({ children }) {
  const lenisRef = useRef(null)

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (prefersReduced) return

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
    })
    lenisRef.current = lenis

    lenis.on("scroll", ScrollTrigger.update)

    const raf = (time) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(raf)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  const scrollTo = useCallback((target, options = {}) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { duration: 1.15, ...options })
    } else if (typeof target === "number") {
      window.scrollTo({ top: target, behavior: "smooth" })
    } else {
      const el = typeof target === "string" ? document.querySelector(target) : target
      el?.scrollIntoView({ behavior: "smooth" })
    }
  }, [])

  return (
    <LenisContext.Provider value={{ scrollTo }}>
      {children}
    </LenisContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLenisScroll() {
  return useContext(LenisContext)
}
