import { useEffect, useRef } from "react"
import { animate, createDrawable, stagger } from "animejs"

export function SacredDivider({ className = "" }) {
  const ref = useRef(null)

  useEffect(() => {
    const svg = ref.current
    if (!svg) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced) return

    const targets = svg.querySelectorAll(".trace-line")
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return
        animate(createDrawable(targets), {
          draw: ["0 0", "0 1"],
          duration: 1400,
          delay: stagger(140),
          ease: "inOut(3)",
        })
        observer.disconnect()
      },
      { threshold: 0.3 }
    )
    observer.observe(svg)
    return () => observer.disconnect()
  }, [])

  return (
    <svg
      ref={ref}
      viewBox="0 0 800 32"
      fill="none"
      className={`h-8 w-full ${className}`}
      aria-hidden="true"
    >
      <line
        className="trace-line"
        x1="0"
        y1="16"
        x2="372"
        y2="16"
        stroke="rgba(56, 189, 248,0.28)"
        strokeWidth="1"
      />
      <path
        className="trace-line"
        d="M400 4L412 16L400 28L388 16L400 4Z"
        stroke="#38BDF8"
        strokeOpacity="0.7"
        strokeWidth="1"
      />
      <circle
        className="trace-line"
        cx="400"
        cy="16"
        r="3"
        stroke="#A78BFA"
        strokeWidth="1"
      />
      <line
        className="trace-line"
        x1="428"
        y1="16"
        x2="800"
        y2="16"
        stroke="rgba(56, 189, 248,0.28)"
        strokeWidth="1"
      />
    </svg>
  )
}

export function SacredMandala({ activeStep = 0, className = "" }) {
  const ref = useRef(null)

  useEffect(() => {
    const svg = ref.current
    if (!svg) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced) return

    const paths = svg.querySelectorAll(".mandala-draw")
    animate(createDrawable(paths), {
      draw: ["0 0", "0 1"],
      duration: 1300,
      delay: stagger(75),
      ease: "out(3)",
    })
  }, [activeStep])

  const rotation = activeStep * 22.5

  return (
    <svg
      ref={ref}
      viewBox="0 0 360 360"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <g
        style={{
          transformOrigin: "180px 180px",
          transform: `rotate(${rotation}deg)`,
          transition: "transform 1s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <circle className="mandala-draw" cx="180" cy="180" r="158" stroke="rgba(56, 189, 248,0.18)" strokeWidth="1" />
        <circle className="mandala-draw" cx="180" cy="180" r="126" stroke="rgba(56, 189, 248,0.24)" strokeWidth="1" strokeDasharray="3 7" />
        <circle className="mandala-draw" cx="180" cy="180" r="88" stroke="rgba(167, 139, 250,0.32)" strokeWidth="1" />
        <circle className="mandala-draw" cx="180" cy="180" r="46" stroke="rgba(56, 189, 248,0.48)" strokeWidth="1.1" />

        {/* Nested rotated diamonds */}
        <path
          className="mandala-draw"
          d="M180 28L332 180L180 332L28 180Z"
          stroke="rgba(56, 189, 248,0.36)"
          strokeWidth="1"
        />
        <rect
          className="mandala-draw"
          x="74"
          y="74"
          width="212"
          height="212"
          stroke="rgba(167, 139, 250,0.22)"
          strokeWidth="1"
        />
        <path
          className="mandala-draw"
          d="M180 62L282 121V239L180 298L78 239V121Z"
          stroke="rgba(56, 189, 248,0.42)"
          strokeWidth="1"
        />

        {/* Axis rays */}
        <line className="mandala-draw" x1="180" y1="22" x2="180" y2="338" stroke="rgba(56, 189, 248,0.14)" strokeWidth="1" />
        <line className="mandala-draw" x1="22" y1="180" x2="338" y2="180" stroke="rgba(56, 189, 248,0.14)" strokeWidth="1" />

        {/* Inner flame/lotus diamond */}
        <path
          className="mandala-draw"
          d="M180 120L214 180L180 240L146 180Z"
          stroke="#38BDF8"
          strokeWidth="1.4"
        />
      </g>

      {/* Center glowing core */}
      <circle cx="180" cy="180" r="6" fill="#38BDF8" />
      <circle cx="180" cy="180" r="16" stroke="rgba(56, 189, 248,0.45)" strokeWidth="1" />
    </svg>
  )
}
