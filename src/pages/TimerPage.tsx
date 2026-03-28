import { useEffect, useMemo, useRef, useState } from 'react'
import type { PomodoroModeKey, PomodoroProgress, PomodoroSettings } from '../types/pomodoro'
import { ModeTabs } from '../components/ModeTabs'
import { SettingsPanel } from '../components/SettingsPanel'
import { TaskAndProgress } from '../components/TaskAndProgress'
import { TimerControls } from '../components/TimerControls'
import { TimerDisplay } from '../components/TimerDisplay'
import { clampNumber } from '../utils/time'
import { playPomodoroEndSound } from '../utils/sound'
import { sendPomodoroNotification } from '../utils/notification'
import { useLocalStorageState } from '../hooks/useLocalStorageState'

const LS_SETTINGS_KEY = 'pomodoro.settings'
const LS_PROGRESS_KEY = 'pomodoro.progress'
const LS_TASK_KEY = 'pomodoro.task'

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

export function TimerPage() {
  const todayISO = useMemo(() => getTodayISO(), [])

  const [settings, setSettings] = useLocalStorageState<PomodoroSettings>(LS_SETTINGS_KEY, DEFAULT_SETTINGS)
  const [progress, setProgress] = useLocalStorageState<PomodoroProgress>(LS_PROGRESS_KEY, {
    completedFocusPomodoros: 0,
    lastDateISO: todayISO,
  })
  const [taskName, setTaskName] = useLocalStorageState<string>(LS_TASK_KEY, '')

  const MODES = useMemo(
    () => [
      { key: 'FOCUS' as const, tabLabel: '专注', statusText: 'FOCUSING' as const },
      { key: 'SHORT_BREAK' as const, tabLabel: '短休息', statusText: 'SHORT BREAK' as const },
      { key: 'LONG_BREAK' as const, tabLabel: '长休息', statusText: 'LONG BREAK' as const },
    ],
    [],
  )

  const [activeMode, setActiveMode] = useState<PomodoroModeKey>('FOCUS')
  const [isRunning, setIsRunning] = useState(false)
  const [remainingSeconds, setRemainingSeconds] = useState(() => getModeDurationSeconds('FOCUS', settings))

  const activeStatusText = useMemo(() => {
    return MODES.find((m) => m.key === activeMode)?.statusText ?? 'FOCUSING'
  }, [MODES, activeMode])

  // Reset today's progress when date changes.
  useEffect(() => {
    if (progress.lastDateISO === todayISO) return
    setProgress({ completedFocusPomodoros: 0, lastDateISO: todayISO })
  }, [progress.lastDateISO, setProgress, todayISO])

  const didHandleEndRef = useRef(false)

  // Timer tick.
  useEffect(() => {
    if (!isRunning) return

    const id = window.setInterval(() => {
      setRemainingSeconds((s) => Math.max(0, s - 1))
    }, 1000)

    return () => window.clearInterval(id)
  }, [isRunning])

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

    const notification = (() => {
      if (endedMode === 'FOCUS') {
        const nextLabel = nextMode === 'LONG_BREAK' ? 'Long Break' : 'Short Break'
        return {
          title: 'Focus complete',
          body: `Time for a ${nextLabel}.`,
        }
      }
      return {
        title: endedMode === 'LONG_BREAK' ? 'Long break complete' : 'Short break complete',
        body: 'Back to focus.',
      }
    })()

    void sendPomodoroNotification(notification.title, notification.body)
    playPomodoroEndSound()

    if (completedThisEnd > 0) {
      setProgress({ ...progress, completedFocusPomodoros: nextCompletedFocusPomodoros })
    }

    // This effect runs only when the countdown reaches 0, so state updates here
    // are safe and prevent double-counting via `didHandleEndRef`.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setActiveMode(nextMode)
    setRemainingSeconds(nextDurationSeconds)

    // Auto start is optional; if disabled, keep timer paused on the next mode.
    setIsRunning(settings.autoStartNext)
  }, [
    activeMode,
    isRunning,
    progress,
    remainingSeconds,
    setProgress,
    settings.autoStartNext,
    settings.longBreakEvery,
    settings,
  ])

  const handleSelectMode = (mode: PomodoroModeKey) => {
    setActiveMode(mode)
    setIsRunning(false)
    setRemainingSeconds(getModeDurationSeconds(mode, settings))
  }

  const handleToggleRunning = () => {
    if (isRunning) {
      setIsRunning(false)
      return
    }

    // When starting from pause, always sync remaining time with the latest settings.
    setRemainingSeconds(getModeDurationSeconds(activeMode, settings))

    setIsRunning(true)
  }

  const handleReset = () => {
    setIsRunning(false)
    setRemainingSeconds(getModeDurationSeconds(activeMode, settings))
  }

  const displayedRemainingSeconds = isRunning
    ? remainingSeconds
    : getModeDurationSeconds(activeMode, settings)

  const modeTotalSeconds = getModeDurationSeconds(activeMode, settings)

  return (
    <div className="min-h-full">
      <div className="mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center px-5 py-10 sm:py-14">
        <div className="w-full rounded-card bg-white p-6 shadow-card sm:p-8">
          <ModeTabs modes={MODES} activeMode={activeMode} onSelectMode={handleSelectMode} />

          <TimerDisplay
            remainingSeconds={displayedRemainingSeconds}
            totalSeconds={modeTotalSeconds}
            statusText={activeStatusText}
          />

          <TimerControls isRunning={isRunning} onToggleRunning={handleToggleRunning} onReset={handleReset} />

          <TaskAndProgress
            taskName={taskName}
            onTaskNameChange={setTaskName}
            completedFocusPomodoros={progress.completedFocusPomodoros}
            goalPomodoros={settings.goalPomodoros}
          />

          <SettingsPanel settings={settings} setSettings={setSettings} />
        </div>

        <p className="mt-5 max-w-sm text-center text-[11px] leading-relaxed text-pomodoro-caption">
          切换模式会暂停并重置当前计时
        </p>
      </div>
    </div>
  )
}

