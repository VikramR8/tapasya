import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"

export function TextMorph({ words, interval = 2800, className = "" }) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced) return
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length)
    }, interval)
    return () => window.clearInterval(timer)
  }, [words.length, interval])

  return (
    <span className={`relative inline-grid align-baseline ${className}`}>
      <AnimatePresence mode="wait">
        <motion.span
          key={words[index]}
          initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -14, filter: "blur(6px)" }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="col-start-1 row-start-1 italic text-[#D4AF37]"
        >
          {words[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}
