import { useMemo, useState } from "react"
import { motion } from "framer-motion"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

const RANGES = [
  { key: "today", label: "Today" },
  { key: "week", label: "This Week" },
  { key: "month", label: "This Month" },
  { key: "year", label: "This Year" },
]

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

function toIsoDate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

function CustomTooltip({ active, payload, label, unit }) {
  if (!active || !payload?.length) return null
  const value = payload[0].value ?? 0
  const fullLabel = payload[0].payload?.fullLabel || label

  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-sm">
      <div className="font-medium text-muted-foreground">{fullLabel}</div>
      <div className="mt-0.5 font-heading text-sm font-semibold text-foreground tabular-nums">
        {value} {value === 1 ? unit.singular : unit.plural}
      </div>
    </div>
  )
}

export function ActivityChart({ today, heatmap }) {
  const [range, setRange] = useState("week")

  const series = useMemo(() => {
    const counts = new Map()
    for (const d of heatmap?.days || []) {
      counts.set(d.date, d.count)
    }

    const end = heatmap?.toDate ? new Date(`${heatmap.toDate}T00:00:00`) : new Date()

    if (range === "today") {
      const hourly = today?.hourly?.length
        ? today.hourly
        : Array.from({ length: 24 }, (_, hour) => ({
            hour,
            label: hour === 0 ? "12a" : hour < 12 ? `${hour}a` : hour === 12 ? "12p" : `${hour - 12}p`,
            count: 0,
          }))

      const data = hourly.map((bucket) => ({
        label: bucket.label,
        fullLabel: `${bucket.label} – ${bucket.hour === 23 ? "12a" : bucket.hour + 1 === 12 ? "12p" : bucket.hour + 1 < 12 ? `${bucket.hour + 1}a` : `${bucket.hour - 11}p`}`,
        count: bucket.count,
      }))
      const total = data.reduce((sum, item) => sum + item.count, 0)
      const peak = Math.max(0, ...data.map((d) => d.count))
      return {
        type: "bar",
        data,
        total,
        headline: `${total} logged today`,
        subtitle:
          peak > 0
            ? `Hourly breakdown · peak ${peak} in one hour`
            : "No attempts logged yet today",
        unit: { singular: "attempt", plural: "attempts" },
        xInterval: 3,
      }
    }

    if (range === "week") {
      const data = []
      for (let i = 6; i >= 0; i--) {
        const d = new Date(end)
        d.setDate(end.getDate() - i)
        const iso = toIsoDate(d)
        data.push({
          label: DAY_SHORT[d.getDay()],
          fullLabel: d.toLocaleDateString(undefined, {
            weekday: "short",
            month: "short",
            day: "numeric",
          }),
          count: counts.get(iso) || 0,
        })
      }
      const total = data.reduce((sum, item) => sum + item.count, 0)
      const activeDays = data.filter((d) => d.count > 0).length
      return {
        type: "area",
        data,
        total,
        headline: `${total} attempts`,
        subtitle: `${activeDays} of 7 days active`,
        unit: { singular: "attempt", plural: "attempts" },
        xInterval: 0,
      }
    }

    if (range === "month") {
      const data = []
      for (let i = 29; i >= 0; i--) {
        const d = new Date(end)
        d.setDate(end.getDate() - i)
        const iso = toIsoDate(d)
        data.push({
          label: `${MONTH_SHORT[d.getMonth()]} ${d.getDate()}`,
          fullLabel: d.toLocaleDateString(undefined, {
            weekday: "short",
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
          count: counts.get(iso) || 0,
        })
      }
      const total = data.reduce((sum, item) => sum + item.count, 0)
      const activeDays = data.filter((d) => d.count > 0).length
      return {
        type: "area",
        data,
        total,
        headline: `${total} attempts`,
        subtitle: `${activeDays} of 30 days active`,
        unit: { singular: "attempt", plural: "attempts" },
        xInterval: 4,
      }
    }

    // Trailing 12 months
    const monthTotals = new Map()
    const months = []
    for (let i = 11; i >= 0; i--) {
      const d = new Date(end.getFullYear(), end.getMonth() - i, 1)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
      monthTotals.set(key, 0)
      months.push({
        key,
        label: MONTH_SHORT[d.getMonth()],
        fullLabel: d.toLocaleDateString(undefined, { month: "long", year: "numeric" }),
      })
    }
    for (const day of heatmap?.days || []) {
      const key = day.date.slice(0, 7)
      if (monthTotals.has(key)) {
        monthTotals.set(key, monthTotals.get(key) + day.count)
      }
    }
    const data = months.map((m) => ({
      label: m.label,
      fullLabel: m.fullLabel,
      count: monthTotals.get(m.key) || 0,
    }))
    const total = data.reduce((sum, item) => sum + item.count, 0)
    const activeMonths = data.filter((d) => d.count > 0).length
    return {
      type: "area",
      data,
      total,
      headline: `${total} attempts`,
      subtitle: `Trailing 12 months · ${activeMonths} active months`,
      unit: { singular: "attempt", plural: "attempts" },
      xInterval: 0,
    }
  }, [range, today, heatmap])

  return (
    <div className="flex h-full flex-col">
      {/* Header + Segmented Control */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-heading text-base font-semibold tracking-tight text-foreground">
            Solving Activity
          </h2>
          <div className="mt-1 flex flex-wrap items-baseline gap-2">
            <span className="font-heading text-2xl font-semibold tracking-tight text-foreground tabular-nums">
              {series.headline}
            </span>
            <span className="text-xs text-muted-foreground">{series.subtitle}</span>
          </div>
        </div>

        <div
          className="inline-flex rounded-lg border border-border bg-muted/60 p-1"
          role="tablist"
          aria-label="Chart time range"
        >
          {RANGES.map((item) => {
            const active = range === item.key
            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setRange(item.key)}
                className={`relative rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="activityRangePill"
                    transition={{ type: "spring", stiffness: 460, damping: 36 }}
                    className="absolute inset-0 rounded-md border border-border bg-card shadow-xs"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="mt-6 h-[250px] w-full min-w-0 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          {series.type === "bar" ? (
            <BarChart data={series.data} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--chart-grid)" strokeDasharray="3 3" />
              <XAxis
                dataKey="label"
                interval={series.xInterval}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                dy={8}
              />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              />
              <Tooltip
                cursor={{ fill: "var(--primary-soft)", opacity: 0.6 }}
                content={<CustomTooltip unit={series.unit} />}
              />
              <Bar
                dataKey="count"
                fill="var(--chart-stroke)"
                radius={[4, 4, 0, 0]}
                maxBarSize={22}
                animationDuration={320}
              />
            </BarChart>
          ) : (
            <AreaChart data={series.data} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
              <defs>
                <linearGradient id="tapasyaGoldFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-stroke)" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="var(--chart-stroke)" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--chart-grid)" strokeDasharray="3 3" />
              <XAxis
                dataKey="label"
                interval={series.xInterval}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                dy={8}
              />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              />
              <Tooltip
                cursor={{ stroke: "var(--border)", strokeWidth: 1, strokeDasharray: "3 3" }}
                content={<CustomTooltip unit={series.unit} />}
              />
              <Area
                type="monotone"
                dataKey="count"
                stroke="var(--chart-stroke)"
                strokeWidth={2}
                fill="url(#tapasyaGoldFill)"
                dot={false}
                activeDot={{
                  r: 4,
                  fill: "var(--card)",
                  stroke: "var(--chart-stroke)",
                  strokeWidth: 2,
                }}
                animationDuration={380}
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  )
}
