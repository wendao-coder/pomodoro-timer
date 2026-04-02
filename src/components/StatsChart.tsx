export type ChartDay = {
  iso: string
  label: string
  value: number
}

export interface StatsChartProps {
  title: string
  subtitle: string
  days: ChartDay[]
  focusMinutes: number
}

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n))
}

export function StatsChart({ title, subtitle, days, focusMinutes }: StatsChartProps) {
  const max = Math.max(1, ...days.map((d) => d.value))
  const maxFocusMinutes = max * focusMinutes
  const todayFocusMinutes = (days[days.length - 1]?.value ?? 0) * focusMinutes

  return (
    <section className="mt-4 w-full">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-[color:var(--pomodoro-tomato)]">{title}</h2>
          <p className="mt-0.5 text-[11px] font-medium text-pomodoro-caption">{subtitle}</p>
        </div>

        <div className="text-right text-[11px] font-semibold text-pomodoro-caption">
          今日专注：{todayFocusMinutes} 分钟
        </div>
      </div>

      <div className="mt-3 flex gap-2">
        {days.map((d) => {
          const h = Math.round(clamp01(d.value / max) * 64)
          return (
            <div key={d.iso} className="flex flex-1 flex-col items-center gap-2">
              <div className="flex w-full flex-1 items-end justify-center">
                <div
                  className="w-full rounded-full bg-[color:var(--pomodoro-tomato)] shadow-[0_10px_20px_rgba(230,36,69,0.18)]"
                  style={{ height: h || 6 }}
                  aria-label={`${d.label}: ${d.value}`}
                />
              </div>
              <div className="text-[11px] font-semibold text-pomodoro-caption">{d.label}</div>
            </div>
          )
        })}
      </div>

      <div className="mt-2 text-[11px] font-medium text-pomodoro-caption">
        最多 {max} 个番茄钟（约 {maxFocusMinutes} 分钟）
      </div>
    </section>
  )
}

