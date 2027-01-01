import { useEffect, useRef } from "react"
import { animated, to, useSpring } from "@react-spring/web"
import { useRive } from "@rive-app/react-canvas"
import { animate, createDrawable, stagger } from "animejs"

function RiveCanvasInner({ src, stateMachines = "State Machine 1" }) {
  const { RiveComponent } = useRive({
    src,
    stateMachines,
    autoplay: true,
  })
  return <RiveComponent className="size-full" />
}

export function RiveEmblemSlot({ riveSrc = null, className = "" }) {
  const svgRef = useRef(null)
  const containerRef = useRef(null)

  const [spring, api] = useSpring(() => ({
    rotateX: 0,
    rotateY: 0,
    scale: 1,
    config: { mass: 1.2, tension: 180, friction: 22 },
  }))

  useEffect(() => {
    if (riveSrc || !svgRef.current) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced) return

    const paths = svgRef.current.querySelectorAll(".emblem-stroke")
    animate(createDrawable(paths), {
      draw: ["0 0", "0 1"],
      duration: 1600,
      delay: stagger(110),
      ease: "out(3)",
    })
  }, [riveSrc])

  const handleMove = (e) => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    api.start({ rotateX: -py * 16, rotateY: px * 16, scale: 1.03 })
  }

  const handleLeave = () => {
    api.start({ rotateX: 0, rotateY: 0, scale: 1 })
  }

  const handlePulse = () => {
    api.start({ scale: 0.96 })
    window.setTimeout(() => api.start({ scale: 1.03 }), 120)
    if (!riveSrc && svgRef.current) {
      const paths = svgRef.current.querySelectorAll(".emblem-stroke")
      animate(createDrawable(paths), {
        draw: ["0 0", "0 1"],
        duration: 1100,
        delay: stagger(55),
        ease: "inOut(3)",
      })
    }
  }

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={handlePulse}
      data-cursor="magnetic"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") handlePulse()
      }}
      aria-label="Interactive Tapasya emblem — click to pulse"
      className={`relative flex aspect-square w-full max-w-[400px] items-center justify-center select-none ${className}`}
    >
      {/* Ambient radial maroon + gold aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(56, 189, 248,0.16) 0%, rgba(167, 139, 250,0.22) 45%, transparent 72%)",
        }}
      />

      <animated.div
        style={{
          transform: to(
            [spring.rotateX, spring.rotateY, spring.scale],
            (rx, ry, s) =>
              `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${s})`
          ),
        }}
        className="relative flex size-full items-center justify-center"
      >
        {riveSrc ? (
          <RiveCanvasInner src={riveSrc} />
        ) : (
          <svg ref={svgRef} viewBox="0 0 360 360" fill="none" className="size-full">
            {/* Outer slowly orbiting celestial rings */}
            <g className="slow-orbit" style={{ transformOrigin: "180px 180px" }}>
              <circle
                className="emblem-stroke"
                cx="180"
                cy="180"
                r="152"
                stroke="rgba(56, 189, 248,0.22)"
                strokeWidth="1"
                strokeDasharray="2 8"
              />
              <circle cx="180" cy="28" r="3" fill="#38BDF8" fillOpacity="0.85" />
              <circle cx="180" cy="332" r="2" fill="#A78BFA" fillOpacity="0.6" />
            </g>

            <g className="slow-orbit-reverse" style={{ transformOrigin: "180px 180px" }}>
              <circle
                className="emblem-stroke"
                cx="180"
                cy="180"
                r="122"
                stroke="rgba(167, 139, 250,0.18)"
                strokeWidth="1"
              />
              <circle cx="302" cy="180" r="2.5" fill="#38BDF8" fillOpacity="0.7" />
            </g>

            {/* Sacred Lotus Petals (8-fold symmetry) */}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <path
                key={deg}
                className="emblem-stroke"
                d="M180 76C198 112 198 148 180 180C162 148 162 112 180 76Z"
                transform={`rotate(${deg} 180 180)`}
                stroke={deg % 90 === 0 ? "rgba(56, 189, 248,0.65)" : "rgba(167, 139, 250,0.28)"}
                strokeWidth="1.05"
              />
            ))}

            {/* Inner diamond sanctum */}
            <path
              className="emblem-stroke"
              d="M180 116L244 180L180 244L116 180Z"
              stroke="#A78BFA"
              strokeOpacity="0.55"
              strokeWidth="1.2"
            />
            <path
              className="emblem-stroke"
              d="M180 138L216 180L180 222L144 180Z"
              stroke="#38BDF8"
              strokeWidth="1.4"
            />

            {/* Living central flame dot */}
            <circle cx="180" cy="180" r="5" fill="#38BDF8" />
            <circle
              cx="180"
              cy="180"
              r="18"
              stroke="rgba(56, 189, 248,0.38)"
              strokeWidth="1"
            />
          </svg>
        )}
      </animated.div>

      <div className="font-mono-meta pointer-events-none absolute -bottom-2 text-[9px] text-[#94A3B8]/75">
        Click to pulse
      </div>
    </div>
  )
}
