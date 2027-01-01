import { useEffect, useRef } from "react"

export function MagneticCursor() {
  const ringRef = useRef(null)
  const dotRef = useRef(null)

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!finePointer || reduced) return

    const ring = ringRef.current
    const dot = dotRef.current
    if (!ring || !dot) return

    let tx = window.innerWidth / 2
    let ty = window.innerHeight / 2
    let rx = tx
    let ry = ty
    let visible = false
    let expanded = false
    let rafId = 0

    const onMove = (e) => {
      tx = e.clientX
      ty = e.clientY
      if (!visible) {
        visible = true
        ring.style.opacity = "1"
        dot.style.opacity = "1"
      }
      dot.style.transform = `translate3d(${tx}px, ${ty}px, 0) translate(-50%, -50%)`

      const target = e.target?.closest?.("a, button, [data-cursor='magnetic']")
      const nextExpanded = Boolean(target)
      if (nextExpanded !== expanded) {
        expanded = nextExpanded
        ring.style.width = expanded ? "48px" : "28px"
        ring.style.height = expanded ? "48px" : "28px"
        ring.style.borderColor = expanded
          ? "rgba(212, 175, 55, 0.85)"
          : "rgba(212, 175, 55, 0.42)"
        ring.style.backgroundColor = expanded
          ? "rgba(212, 175, 55, 0.08)"
          : "transparent"
      }
    }

    const onLeave = () => {
      visible = false
      ring.style.opacity = "0"
      dot.style.opacity = "0"
    }

    const tick = () => {
      rx += (tx - rx) * 0.16
      ry += (ty - ry) * 0.16
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`
      rafId = window.requestAnimationFrame(tick)
    }

    window.addEventListener("mousemove", onMove, { passive: true })
    document.addEventListener("mouseleave", onLeave)
    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.removeEventListener("mousemove", onMove)
      document.removeEventListener("mouseleave", onLeave)
      window.cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[90] hidden rounded-full border border-[#D4AF37]/42 opacity-0 transition-[width,height,border-color,background-color,opacity] duration-200 md:block"
        style={{ width: 28, height: 28, willChange: "transform" }}
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[91] hidden size-1.5 rounded-full bg-[#D4AF37] opacity-0 transition-opacity duration-200 md:block"
        style={{ willChange: "transform" }}
      />
    </>
  )
}
