import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { StatsChart } from '../components/StatsChart'
import { useLocalStorageState } from '../hooks/useLocalStorageState'
import {
  DEFAULT_SETTINGS,
  LS_HISTORY_KEY,
  LS_SETTINGS_KEY,
  addDaysISO,
  getTodayISO,
  isoToUTCDate,
  type PomodoroHistory,
} from '../utils/pomodoroStorage'
import type { PomodoroSettings } from '../types/pomodoro'

const STAT_RANGE_DAYS = 7

export function StatsPage() {
  const navigate = useNavigate()
  const todayISO = useMemo(() => getTodayISO(), [])
  const [settings] = useLocalStorageState<PomodoroSettings>(LS_SETTINGS_KEY, DEFAULT_SETTINGS)
  const [history] = useLocalStorageState<PomodoroHistory>(LS_HISTORY_KEY, {})

  const rangeStartISO = useMemo(() => addDaysISO(todayISO, -(STAT_RANGE_DAYS - 1)), [todayISO])
  const rangeCompleted = useMemo(() => {
    let sum = 0
    let cursor = rangeStartISO
    for (let i = 0; i < STAT_RANGE_DAYS; i += 1) {
      sum += history[cursor] ?? 0
      cursor = addDaysISO(cursor, 1)
    }
    return sum
  }, [history, rangeStartISO])

  const chartDays = useMemo(() => {
    const days: { iso: string; label: string; value: number }[] = []
    const weekdayLabel = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    let cursor = rangeStartISO
    for (let i = 0; i < STAT_RANGE_DAYS; i += 1) {
      const date = isoToUTCDate(cursor)
      const label = weekdayLabel[date.getUTCDay()] ?? cursor
      days.push({ iso: cursor, label, value: history[cursor] ?? 0 })
      cursor = addDaysISO(cursor, 1)
    }
    return days
  }, [history, rangeStartISO])

  return (
    <div className="min-h-full px-5 py-10 sm:py-14">
      <div className="mx-auto flex min-h-full w-full max-w-[420px] items-center justify-center">
        <div className="w-full rounded-[52px] bg-white/75 p-6 shadow-card ring-1 ring-white/60 backdrop-blur-sm sm:p-8">
          <div className="flex min-h-[640px] flex-col">
            <div className="flex items-center justify-between gap-3">
              <div className="text-sm font-bold text-[color:var(--pomodoro-tomato)]">统计</div>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="rounded-full bg-white/70 px-4 py-2 text-sm font-semibold text-pomodoro-primary shadow-[0_2px_10px_rgba(230,36,69,0.10)] ring-1 ring-white/60 backdrop-blur-sm"
              >
                返回
              </button>
            </div>

            <div className="mt-5">
              <StatsChart
                title="工作效率"
                subtitle={`最近 ${STAT_RANGE_DAYS} 天：共 ${rangeCompleted} 个番茄钟，约 ${rangeCompleted * settings.focusMinutes} 分钟`}
                days={chartDays}
                focusMinutes={settings.focusMinutes}
              />
            </div>

            <div className="mt-auto pt-6">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="w-full rounded-full bg-white/70 px-4 py-2 text-center text-sm font-semibold text-pomodoro-primary shadow-[0_2px_10px_rgba(230,36,69,0.10)] ring-1 ring-white/60 backdrop-blur-sm"
              >
                返回首页
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

