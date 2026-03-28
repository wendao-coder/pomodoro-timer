import type { PomodoroStatusText } from '../types/pomodoro'
import { formatSeconds } from '../utils/time'

export interface TimerDisplayProps {
  remainingSeconds: number
  totalSeconds: number
  statusText: PomodoroStatusText
}

/** 轨道 / 主弧颜色与 `:root` 中变量一致（与启动按钮同色） */

const RING_SIZE = 268
const STROKE = 16
const R = (RING_SIZE - STROKE) / 2
const CIRC = 2 * Math.PI * R

export function TimerDisplay({ remainingSeconds, totalSeconds, statusText }: TimerDisplayProps) {
  const total = Math.max(1, totalSeconds)
  const remaining = Math.min(total, Math.max(0, remainingSeconds))
  const remainingRatio = remaining / total
  const pinkArcLength = remainingRatio * CIRC

  return (
    <div className="relative flex flex-col items-center justify-center py-3">
      <div
        className="relative flex items-center justify-center"
        style={{
          width: RING_SIZE,
          height: RING_SIZE,
          filter:
            'drop-shadow(0 10px 28px rgba(230, 36, 69, 0.2)) drop-shadow(0 4px 12px rgba(0, 0, 0, 0.05))',
        }}
      >
        <svg
          width={RING_SIZE}
          height={RING_SIZE}
          viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
          className="block -rotate-90"
          aria-hidden
        >
          <circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={R}
            fill="none"
            stroke="var(--pomodoro-soft)"
            strokeWidth={STROKE}
            strokeLinecap="round"
          />
          <circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={R}
            fill="none"
            stroke="var(--pomodoro-tomato)"
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={`${pinkArcLength} ${CIRC}`}
            strokeDashoffset={0}
          />
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <div
            className="text-[2.75rem] font-bold leading-none tabular-nums tracking-tight text-[color:var(--pomodoro-tomato)] sm:text-6xl"
            aria-live="polite"
          >
            {formatSeconds(remainingSeconds)}
          </div>
          <div className="mt-3 text-[0.625rem] font-semibold uppercase tracking-[0.22em] text-[color:var(--pomodoro-status)]">
            {statusText}
          </div>
        </div>
      </div>
    </div>
  )
}
