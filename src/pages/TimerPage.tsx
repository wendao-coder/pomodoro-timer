import { useEffect, useMemo, useRef, useState } from 'react'
import type { PomodoroModeKey, PomodoroProgress, PomodoroSettings, PomodoroTask } from '../types/pomodoro'
import { ModeTabs } from '../components/ModeTabs'
import { TimerControls } from '../components/TimerControls'
import { TimerDisplay } from '../components/TimerDisplay'
import { clampNumber, formatSeconds } from '../utils/time'
import { playPomodoroEndSound } from '../utils/sound'
import { requestNotificationPermission, sendPomodoroNotification } from '../utils/notification'
import { useLocalStorageState } from '../hooks/useLocalStorageState'
import { TaskSummaryCard } from '../components/TaskSummaryCard'
import {
  DEFAULT_SETTINGS,
  LS_ACTIVE_TASK_ID_KEY,
  LS_HISTORY_KEY,
  LS_PROGRESS_KEY,
  LS_SETTINGS_KEY,
  LS_TASKS_KEY,
  LS_TASK_HISTORY_KEY,
  LS_TASK_LEGACY_KEY,
  LS_TIMER_KEY,
  generateId,
  getTodayISO,
  type PomodoroHistory,
  type PomodoroTaskHistory,
} from '../utils/pomodoroStorage'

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
  endAtMs: number | null
}

export function TimerPage() {
  const todayISO = useMemo(() => getTodayISO(), [])
  const [notificationPermission, setNotificationPermission] = useState<'default' | 'granted' | 'denied' | 'unsupported'>(() => {
    if (typeof window === 'undefined') return 'unsupported'
    if (!('Notification' in window)) return 'unsupported'
    return Notification.permission
  })

  const [settings] = useLocalStorageState<PomodoroSettings>(LS_SETTINGS_KEY, DEFAULT_SETTINGS)
  const [progress, setProgress] = useLocalStorageState<PomodoroProgress>(LS_PROGRESS_KEY, {
    completedFocusPomodoros: 0,
    lastDateISO: todayISO,
  })
  const [, setHistory] = useLocalStorageState<PomodoroHistory>(LS_HISTORY_KEY, {})

  const [tasks, setTasks] = useLocalStorageState<PomodoroTask[]>(LS_TASKS_KEY, [])
  const [activeTaskId, setActiveTaskId] = useLocalStorageState<string>(LS_ACTIVE_TASK_ID_KEY, '')
  const [, setTaskHistory] = useLocalStorageState<PomodoroTaskHistory>(LS_TASK_HISTORY_KEY, {})

  const MODES = useMemo(
    () => [
      { key: 'FOCUS' as const, tabLabel: '专注', statusText: 'FOCUSING' as const },
      { key: 'SHORT_BREAK' as const, tabLabel: '短休息', statusText: 'SHORT BREAK' as const },
      { key: 'LONG_BREAK' as const, tabLabel: '长休息', statusText: 'LONG BREAK' as const },
    ],
    [],
  )

  const initialTimerState = useMemo<TimerStorageState>(() => {
    return {
      activeMode: 'FOCUS',
      remainingSeconds: getModeDurationSeconds('FOCUS', settings),
      isRunning: false,
      endAtMs: null,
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

  // Update tab title so remaining time is visible when switching tabs.
  useEffect(() => {
    if (typeof document === 'undefined') return
    const prev = document.title
    document.title = `${formatSeconds(remainingSeconds)} · 番茄钟`
    return () => {
      document.title = prev
    }
  }, [remainingSeconds])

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

  // Migrate legacy single-task name into the new task list.
  const didMigrateTasksRef = useRef(false)
  useEffect(() => {
    if (didMigrateTasksRef.current) return
    didMigrateTasksRef.current = true

    if (tasks.length > 0) return
    if (typeof window === 'undefined') return

    const legacyName = (window.localStorage.getItem(LS_TASK_LEGACY_KEY) ?? '').trim()
    const nameToUse = legacyName || '编写 Vibe Coding 教程'

    const id = generateId()
    setTasks([{ id, name: nameToUse, createdAtMs: Date.now() }])
    setActiveTaskId(id)
  }, [tasks.length, setTasks, setActiveTaskId])

  // Ensure active task id is valid.
  useEffect(() => {
    if (tasks.length === 0) return
    if (!activeTaskId || !tasks.some((t) => t.id === activeTaskId)) {
      setActiveTaskId(tasks[0]?.id ?? '')
    }
  }, [activeTaskId, tasks, setActiveTaskId])

  const didHandleEndRef = useRef(false)

  // Request notification permission on page load.
  useEffect(() => {
    void (async () => {
      await requestNotificationPermission()
      if (!('Notification' in window)) {
        setNotificationPermission('unsupported')
        return
      }
      setNotificationPermission(Notification.permission)
    })()
  }, [])

  // Timer tick.
  useEffect(() => {
    if (!isRunning) return

    // Ensure we have a stable "end at" timestamp to avoid drift.
    setTimerState((s) => {
      if (s.endAtMs != null) return s
      return { ...s, endAtMs: Date.now() + s.remainingSeconds * 1000 }
    })

    const id = window.setInterval(() => {
      setTimerState((s) => {
        if (!s.isRunning) return s
        const endAt = s.endAtMs ?? Date.now() + s.remainingSeconds * 1000
        const nextRemaining = Math.max(0, Math.ceil((endAt - Date.now()) / 1000))
        if (nextRemaining === s.remainingSeconds && endAt === s.endAtMs) return s
        return { ...s, remainingSeconds: nextRemaining, endAtMs: endAt }
      })
    }, 250)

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

      if (activeTaskId) {
        setTaskHistory((th) => {
          const existing = th[activeTaskId] ?? {}
          return {
            ...th,
            [activeTaskId]: { ...existing, [todayISO]: (existing[todayISO] ?? 0) + 1 },
          }
        })
      }
    }

    // This effect runs only when the countdown reaches 0, so state updates here
    // are safe and prevent double-counting via `didHandleEndRef`.
    setTimerState((s) => {
      const nextRunning = settings.autoStartNext
      return {
        ...s,
        activeMode: nextMode,
        remainingSeconds: nextDurationSeconds,
        isRunning: nextRunning,
        endAtMs: nextRunning ? Date.now() + nextDurationSeconds * 1000 : null,
      }
    })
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
    activeTaskId,
    todayISO,
    setTaskHistory,
  ])

  const handleSelectMode = (mode: PomodoroModeKey) => {
    setTimerState({
      activeMode: mode,
      isRunning: false,
      remainingSeconds: getModeDurationSeconds(mode, settings),
      endAtMs: null,
    })
  }

  const handleToggleRunning = () => {
    setTimerState((s) => {
      const total = getModeDurationSeconds(s.activeMode, settings)
      const nextRemaining = Math.min(total, Math.max(0, s.remainingSeconds))
      const nextRunning = !s.isRunning
      return {
        ...s,
        remainingSeconds: nextRemaining,
        isRunning: nextRunning,
        endAtMs: nextRunning ? Date.now() + nextRemaining * 1000 : null,
      }
    })
  }

  const handleReset = () => {
    setTimerState((s) => ({
      ...s,
      isRunning: false,
      remainingSeconds: getModeDurationSeconds(s.activeMode, settings),
      endAtMs: null,
    }))
  }

  const modeTotalSeconds = getModeDurationSeconds(activeMode, settings)
  const notificationHint = useMemo(() => {
    if (notificationPermission === 'unsupported') return '当前浏览器不支持通知提醒'
    if (notificationPermission === 'denied') return '你已拒绝通知权限，可在浏览器设置中重新开启'
    return null
  }, [notificationPermission])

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
              <TaskSummaryCard
                tasks={tasks}
                activeTaskId={activeTaskId}
                completedFocusPomodoros={progress.completedFocusPomodoros}
                goalPomodoros={settings.goalPomodoros}
              />

              {notificationHint ? (
                <p className="mt-3 max-w-sm text-center text-[11px] leading-relaxed text-pomodoro-caption">
                  {notificationHint}
                </p>
              ) : null}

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

