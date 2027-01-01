import { useRef } from "react"
import { animated, to, useSpring } from "@react-spring/web"
import { cn } from "@/lib/utils"

export function SpringTiltCard({
  children,
  className = "",
  borderBeam = false,
  tiltStrength = 5,
}) {
  const cardRef = useRef(null)
  const [style, api] = useSpring(() => ({
    rotateX: 0,
    rotateY: 0,
    scale: 1,
    config: { mass: 1, tension: 260, friction: 26 },
  }))

  const handleMove = (e) => {
    const el = cardRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height

    el.style.setProperty("--spot-x", `${e.clientX - rect.left}px`)
    el.style.setProperty("--spot-y", `${e.clientY - rect.top}px`)
    el.style.setProperty("--spot-opacity", "1")

    api.start({
      rotateX: (0.5 - py) * tiltStrength * 2,
      rotateY: (px - 0.5) * tiltStrength * 2,
      scale: 1.01,
    })
  }

  const handleLeave = () => {
    const el = cardRef.current
    if (el) {
      el.style.setProperty("--spot-opacity", "0")
    }
    api.start({ rotateX: 0, rotateY: 0, scale: 1 })
  }

  return (
    <animated.div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        transform: to(
          [style.rotateX, style.rotateY, style.scale],
          (rx, ry, s) =>
            `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${s})`
        ),
        transformStyle: "preserve-3d",
      }}
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-[#38BDF8]/15 bg-[#151F32] transition-colors duration-300 hover:border-[#38BDF8]/35",
        className
      )}
    >
      {/* Optional traveling antique-gold Border Beam */}
      {borderBeam && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
        >
          <div
            className="border-beam-spin absolute top-1/2 left-1/2 h-[220%] w-[220%] -translate-x-1/2 -translate-y-1/2"
            style={{
              background:
                "conic-gradient(from 0deg, transparent 0deg, transparent 310deg, rgba(167, 139, 250,0.18) 334deg, #38BDF8 352deg, transparent 360deg)",
            }}
          />
          <div className="absolute inset-[1px] rounded-[15px] bg-[#151F32]" />
        </div>
      )}

      {/* Floating Spotlight Glow following cursor */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] transition-opacity duration-300"
        style={{
          opacity: "var(--spot-opacity, 0)",
          background:
            "radial-gradient(360px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(56, 189, 248, 0.12), rgba(167, 139, 250, 0.08) 42%, transparent 72%)",
        }}
      />

      <div className="relative z-[2] h-full">{children}</div>
    </animated.div>
  )
}
