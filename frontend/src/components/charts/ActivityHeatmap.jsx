import { useMemo, useState } from "react"

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

function toIsoDate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

function getHeatColor(count) {
  if (count <= 0) return "var(--heat-0)"
  if (count === 1) return "var(--heat-1)"
  if (count <= 3) return "var(--heat-2)"
  if (count <= 5) return "var(--heat-3)"
  return "var(--heat-4)"
}

export function ActivityHeatmap({ heatmap }) {
  const [hovered, setHovered] = useState(null)

  const { weeks, monthLabels } = useMemo(() => {
    const counts = new Map()
    for (const day of heatmap?.days || []) {
      counts.set(day.date, day.count)
    }

    const end = heatmap?.toDate ? new Date(`${heatmap.toDate}T00:00:00`) : new Date()
    const start = new Date(end)
    start.setDate(end.getDate() - 364)
    start.setDate(start.getDate() - start.getDay())

    const allWeeks = []
    const labels = []
    const cursor = new Date(start)
    let weekIdx = 0
    let lastMonth = -1

    while (cursor <= end) {
      const week = []
      for (let d = 0; d < 7; d++) {
        const cellDate = new Date(cursor)
        const iso = toIsoDate(cellDate)
        const inRange = cellDate <= end
        week.push({
          iso,
          count: inRange ? counts.get(iso) || 0 : 0,
          inRange,
          label: cellDate.toLocaleDateString(undefined, {
            weekday: "short",
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
        })
        if (d === 0 && cellDate.getMonth() !== lastMonth && inRange) {
          labels.push({ weekIdx, name: MONTH_NAMES[cellDate.getMonth()] })
          lastMonth = cellDate.getMonth()
        }
        cursor.setDate(cursor.getDate() + 1)
      }
      allWeeks.push(week)
      weekIdx++
    }
    return { weeks: allWeeks, monthLabels: labels }
  }, [heatmap])

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto pb-1">
        <div className="inline-flex min-w-max flex-col gap-1.5">
          {/* Month labels */}
          <div className="flex pl-8 text-[10px] font-medium text-muted-foreground">
            {weeks.map((_, wi) => {
              const found = monthLabels.find((m) => m.weekIdx === wi)
              return (
                <div key={wi} className="w-[15px] shrink-0 overflow-visible whitespace-nowrap">
                  {found ? found.name : ""}
                </div>
              )
            })}
          </div>
          <div className="flex gap-2">
            {/* Weekday labels */}
            <div className="flex w-6 flex-col justify-between py-0.5 text-[10px] font-medium text-muted-foreground">
              <span />
              <span>Mon</span>
              <span />
              <span>Wed</span>
              <span />
              <span>Fri</span>
              <span />
            </div>
            {/* Cells */}
            <div className="flex gap-[3px]">
              {weeks.map((week, wi) => (
                <div key={wi} className="flex flex-col gap-[3px]">
                  {week.map((cell) =>
                    cell.inRange ? (
                      <button
                        key={cell.iso}
                        type="button"
                        onMouseEnter={() => setHovered(cell)}
                        onMouseLeave={() => setHovered(null)}
                        onFocus={() => setHovered(cell)}
                        onBlur={() => setHovered(null)}
                        style={{ backgroundColor: getHeatColor(cell.count) }}
                        className="size-[12px] rounded-[3px] transition-transform duration-150 hover:scale-125 hover:ring-1 hover:ring-foreground/30 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                        aria-label={`${cell.label}: ${cell.count} attempts`}
                      />
                    ) : (
                      <div key={cell.iso} className="size-[12px]" />
                    )
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <div className="min-h-4 tabular-nums">
          {hovered ? (
            <span className="font-medium text-foreground">
              {hovered.count} {hovered.count === 1 ? "attempt" : "attempts"} · {hovered.label}
            </span>
          ) : (
            <span>
              {heatmap?.totalActivities || 0} logged attempts across {heatmap?.activeDays || 0} active days in the past year
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 text-[11px]">
          <span>Less</span>
          {[0, 1, 2, 4, 6].map((n) => (
            <span
              key={n}
              style={{ backgroundColor: getHeatColor(n) }}
              className="size-[11px] rounded-[3px]"
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  )
}
