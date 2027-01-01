import { useEffect, useRef, useState } from "react"
import { motion } from "framer-motion"

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·"

export function BlurReveal({ children, className = "", delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function DecryptLabel({ text, className = "" }) {
  const ref = useRef(null)
  const [display, setDisplay] = useState(text)
  const startedRef = useRef(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced) return

    let rafId = 0
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || startedRef.current) return
        startedRef.current = true
        let frame = 0
        const totalFrames = Math.max(18, text.length * 2)

        const step = () => {
          frame++
          const progress = frame / totalFrames
          const settled = Math.floor(progress * text.length)
          let out = ""
          for (let i = 0; i < text.length; i++) {
            const ch = text[i]
            if (ch === " " || ch === "·" || i < settled) {
              out += ch
            } else {
              out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
            }
          }
          setDisplay(out)
          if (frame < totalFrames) {
            rafId = window.requestAnimationFrame(step)
          } else {
            setDisplay(text)
          }
        }
        rafId = window.requestAnimationFrame(step)
        observer.disconnect()
      },
      { threshold: 0.4 }
    )

    observer.observe(el)
    return () => {
      observer.disconnect()
      window.cancelAnimationFrame(rafId)
    }
  }, [text])

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  )
}
