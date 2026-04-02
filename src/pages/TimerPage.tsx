import { useEffect, useMemo, useRef } from 'react'
import type { PomodoroModeKey, PomodoroProgress, PomodoroSettings } from '../types/pomodoro'
import { ModeTabs } from '../components/ModeTabs'
import { TaskAndProgress } from '../components/TaskAndProgress'
import { TimerControls } from '../components/TimerControls'
import { TimerDisplay } from '../components/TimerDisplay'
import { clampNumber } from '../utils/time'
import { playPomodoroEndSound } from '../utils/sound'
import { requestNotificationPermission, sendPomodoroNotification } from '../utils/notification'
import { useLocalStorageState } from '../hooks/useLocalStorageState'

const LS_SETTINGS_KEY = 'pomodoro.settings'
const LS_PROGRESS_KEY = 'pomodoro.progress'
const LS_TASK_KEY = 'pomodoro.task'
const LS_TIMER_KEY = 'pomodoro.timer'
const LS_HISTORY_KEY = 'pomodoro.history'

const DEFAULT_SETTINGS: PomodoroSettings = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  goalPomodoros: 4,
  longBreakEvery: 4,
  autoStartNext: true,
}

function getTodayISO(): string {
  return new Date().toISOString().slice(0, 10)
}

function isoToUTCDate(iso: string): Date {
  // `YYYY-MM-DD` → UTC midnight, stable across timezones for our ISO-based keys.
  return new Date(`${iso}T00:00:00.000Z`)
}

function addDaysISO(iso: string, days: number): string {
  const d = isoToUTCDate(iso)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

function getWeekStartISO(iso: string): string {
  const d = isoToUTCDate(iso)
  // Monday as start of week. getUTCDay(): Sun=0..Sat=6
  const day = d.getUTCDay()
  const diffFromMonday = (day + 6) % 7
  d.setUTCDate(d.getUTCDate() - diffFromMonday)
  return d.toISOString().slice(0, 10)
}

type PomodoroHistory = Record<string, number>

function getModeDurationSeconds(mode: PomodoroModeKey, settings: PomodoroSettings): number {
  switch (mode) {
    case 'FOCUS':
      return settings.focusMinutes * 60
    case 'SHORT_BREAK':
      return settings.shortBreakMinutes * 60
    case 'LONG_BREAK':
      return settings.longBreakMinutes * 60
    default:
      return settings.focusMinutes * 60
  }
}

type TimerStorageState = {
  activeMode: PomodoroModeKey
  remainingSeconds: number
  isRunning: boolean
  lastTickMs: number
}

export function TimerPage() {
  const todayISO = useMemo(() => getTodayISO(), [])

  const [settings] = useLocalStorageState<PomodoroSettings>(LS_SETTINGS_KEY, DEFAULT_SETTINGS)
  const [progress, setProgress] = useLocalStorageState<PomodoroProgress>(LS_PROGRESS_KEY, {
    completedFocusPomodoros: 0,
    lastDateISO: todayISO,
  })
  const [taskName, setTaskName] = useLocalStorageState<string>(LS_TASK_KEY, '')
  const [history, setHistory] = useLocalStorageState<PomodoroHistory>(LS_HISTORY_KEY, {})

  const MODES = useMemo(
    () => [
      { key: 'FOCUS' as const, tabLabel: '专注', statusText: 'FOCUSING' as const },
      { key: 'SHORT_BREAK' as const, tabLabel: '短休息', statusText: 'SHORT BREAK' as const },
      { key: 'LONG_BREAK' as const, tabLabel: '长休息', statusText: 'LONG BREAK' as const },
    ],
    [],
  )

  const initialTimerState = useMemo<TimerStorageState>(() => {
    const now = Date.now()
    return {
      activeMode: 'FOCUS',
      remainingSeconds: getModeDurationSeconds('FOCUS', settings),
      isRunning: false,
      lastTickMs: now,
    }
  }, [settings])

  const [timerState, setTimerState] = useLocalStorageState<TimerStorageState>(LS_TIMER_KEY, initialTimerState)
  const activeMode = timerState.activeMode
  const remainingSeconds = timerState.remainingSeconds
  const isRunning = timerState.isRunning

  // Ensure timer is synced if settings changed (clamp remaining to mode total; keep running state).
  useEffect(() => {
    const total = getModeDurationSeconds(activeMode, settings)
    setTimerState((s) => ({
      ...s,
      remainingSeconds: Math.min(total, Math.max(0, s.remainingSeconds)),
    }))
  }, [activeMode, settings, setTimerState])

  const activeStatusText = useMemo(() => {
    return MODES.find((m) => m.key === activeMode)?.statusText ?? 'FOCUSING'
  }, [MODES, activeMode])

  // Reset today's progress when date changes.
  useEffect(() => {
    if (progress.lastDateISO === todayISO) return
    setProgress({ completedFocusPomodoros: 0, lastDateISO: todayISO })
  }, [progress.lastDateISO, setProgress, todayISO])

  // Ensure history always has today's bucket; migrate from legacy progress if needed.
  useEffect(() => {
    setHistory((h) => {
      const existingToday = h[todayISO]
      if (typeof existingToday === 'number') return h
      const migrated = progress.lastDateISO === todayISO ? progress.completedFocusPomodoros : 0
      return { ...h, [todayISO]: migrated }
    })
  }, [progress.completedFocusPomodoros, progress.lastDateISO, setHistory, todayISO])

  const didHandleEndRef = useRef(false)

  // Request notification permission on page load.
  useEffect(() => {
    void requestNotificationPermission()
  }, [])

  // Timer tick.
  useEffect(() => {
    if (!isRunning) return

    // On resume / refresh, compensate for time passed while not ticking (tab throttling, reload).
    setTimerState((s) => {
      const now = Date.now()
      const deltaSeconds = Math.max(0, Math.floor((now - s.lastTickMs) / 1000))
      if (deltaSeconds === 0) return { ...s, lastTickMs: now }
      return { ...s, remainingSeconds: Math.max(0, s.remainingSeconds - deltaSeconds), lastTickMs: now }
    })

    const id = window.setInterval(() => {
      setTimerState((s) => ({
        ...s,
        remainingSeconds: Math.max(0, s.remainingSeconds - 1),
        lastTickMs: Date.now(),
      }))
    }, 1000)

    return () => window.clearInterval(id)
  }, [isRunning, setTimerState])

  // Handle timer end.
  useEffect(() => {
    if (!isRunning) {
      didHandleEndRef.current = false
      return
    }

    if (remainingSeconds !== 0) {
      didHandleEndRef.current = false
      return
    }

    if (didHandleEndRef.current) return
    didHandleEndRef.current = true

    const endedMode = activeMode

    const completedThisEnd = endedMode === 'FOCUS' ? 1 : 0
    const nextCompletedFocusPomodoros = progress.completedFocusPomodoros + completedThisEnd

    const nextMode: PomodoroModeKey =
      endedMode === 'FOCUS'
        ? nextCompletedFocusPomodoros % clampNumber(settings.longBreakEvery, 2, 10) === 0
          ? 'LONG_BREAK'
          : 'SHORT_BREAK'
        : 'FOCUS'

    const nextDurationSeconds = getModeDurationSeconds(nextMode, settings)

    // Always show the same reminder message (per product requirement).
    void sendPomodoroNotification()
    playPomodoroEndSound()

    if (completedThisEnd > 0) {
      setProgress({ ...progress, completedFocusPomodoros: nextCompletedFocusPomodoros })
      setHistory((h) => ({ ...h, [todayISO]: (h[todayISO] ?? 0) + 1 }))
    }

    // This effect runs only when the countdown reaches 0, so state updates here
    // are safe and prevent double-counting via `didHandleEndRef`.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTimerState((s) => ({
      ...s,
      activeMode: nextMode,
      remainingSeconds: nextDurationSeconds,
      lastTickMs: Date.now(),
    }))

    // Auto start is optional; if disabled, keep timer paused on the next mode.
    setTimerState((s) => ({ ...s, isRunning: settings.autoStartNext }))
  }, [
    activeMode,
    isRunning,
    progress,
    remainingSeconds,
    setProgress,
    settings.autoStartNext,
    settings.longBreakEvery,
    settings,
    setTimerState,
    setHistory,
    todayISO,
  ])

  const handleSelectMode = (mode: PomodoroModeKey) => {
    setTimerState({
      activeMode: mode,
      isRunning: false,
      remainingSeconds: getModeDurationSeconds(mode, settings),
      lastTickMs: Date.now(),
    })
  }

  const handleToggleRunning = () => {
    setTimerState((s) => {
      const now = Date.now()
      const total = getModeDurationSeconds(s.activeMode, settings)
      const nextRemaining = Math.min(total, Math.max(0, s.remainingSeconds))
      return { ...s, remainingSeconds: nextRemaining, isRunning: !s.isRunning, lastTickMs: now }
    })
  }

  const handleReset = () => {
    setTimerState((s) => ({
      ...s,
      isRunning: false,
      remainingSeconds: getModeDurationSeconds(s.activeMode, settings),
      lastTickMs: Date.now(),
    }))
  }

  const modeTotalSeconds = getModeDurationSeconds(activeMode, settings)
  const todayCompleted = history[todayISO] ?? progress.completedFocusPomodoros
  const weekStartISO = useMemo(() => getWeekStartISO(todayISO), [todayISO])
  const weekCompleted = useMemo(() => {
    let sum = 0
    let cursor = weekStartISO
    for (let i = 0; i < 7; i += 1) {
      sum += history[cursor] ?? 0
      if (cursor === todayISO) break
      cursor = addDaysISO(cursor, 1)
    }
    return sum
  }, [history, todayISO, weekStartISO])

  return (
    <div className="min-h-full px-5 py-10 sm:py-14">
      <div className="mx-auto flex min-h-full w-full max-w-[420px] items-center justify-center">
        <div
          className={[
            'w-full',
            'rounded-[52px] bg-white/75 p-6 shadow-card ring-1 ring-white/60 backdrop-blur-sm',
            'sm:p-8',
          ].join(' ')}
        >
          <div className="flex min-h-[640px] flex-col">
            <div className="pt-1">
              <ModeTabs modes={MODES} activeMode={activeMode} onSelectMode={handleSelectMode} />
            </div>

            <div className="mt-8">
              <TimerDisplay
                remainingSeconds={remainingSeconds}
                totalSeconds={modeTotalSeconds}
                statusText={activeStatusText}
              />
            </div>

            <div className="mt-6">
              <TimerControls isRunning={isRunning} onToggleRunning={handleToggleRunning} onReset={handleReset} />
            </div>

            <div className="mt-auto pb-3">
              <TaskAndProgress
                taskName={taskName}
                onTaskNameChange={setTaskName}
                completedFocusPomodoros={progress.completedFocusPomodoros}
                goalPomodoros={settings.goalPomodoros}
                todayCompleted={todayCompleted}
                weekCompleted={weekCompleted}
              />

              <p className="mt-5 max-w-sm text-center text-[11px] leading-relaxed text-pomodoro-caption">
                切换模式会暂停并重置当前计时
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

