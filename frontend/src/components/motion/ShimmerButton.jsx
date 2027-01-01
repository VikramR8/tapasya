import { useRef } from "react"
import { animated, to, useSpring } from "@react-spring/web"
import { cn } from "@/lib/utils"

export function ShimmerButton({
  children,
  onClick,
  className = "",
  variant = "gold",
  type = "button",
  ...props
}) {
  const ref = useRef(null)
  const [spring, api] = useSpring(() => ({
    x: 0,
    y: 0,
    scale: 1,
    config: { mass: 0.7, tension: 320, friction: 20 },
  }))

  const onMove = (e) => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18
    api.start({ x: dx, y: dy, scale: 1.02 })
  }

  const onLeave = () => {
    api.start({ x: 0, y: 0, scale: 1 })
  }

  const variantClass =
    variant === "gold"
      ? "bg-[#38BDF8] text-[#0B1120] hover:bg-[#A78BFA] border border-[#A78BFA]/40"
      : "bg-[#151F32] text-[#E2E8F0] hover:bg-[#1D2B45] border border-[#38BDF8]/30 hover:border-[#38BDF8]/60"

  return (
    <animated.button
      ref={ref}
      type={type}
      onClick={onClick}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{
        transform: to(
          [spring.x, spring.y, spring.scale],
          (x, y, s) => `translate3d(${x}px, ${y}px, 0) scale(${s})`
        ),
      }}
      data-cursor="magnetic"
      className={cn(
        "shimmer-sweep relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full px-6 py-3 text-sm font-medium tracking-wide transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#38BDF8]/50 focus-visible:outline-none",
        variantClass,
        className
      )}
      {...props}
    >
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </animated.button>
  )
}
