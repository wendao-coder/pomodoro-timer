import type { PomodoroStatusText } from '../types/pomodoro'
import { formatSeconds } from '../utils/time'

export interface TimerDisplayProps {
  remainingSeconds: number
  statusText: PomodoroStatusText
}

export function TimerDisplay({ remainingSeconds, statusText }: TimerDisplayProps) {
  return (
    <div className="flex flex-col items-center justify-center">
      <div
        className="tabular-nums text-6xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
        aria-live="polite"
      >
        {formatSeconds(remainingSeconds)}
      </div>
      <div className="mt-3 text-xs tracking-widest text-zinc-500 dark:text-zinc-400">{statusText}</div>
    </div>
  )
}

