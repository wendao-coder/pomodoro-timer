export interface TimerControlsProps {
  isRunning: boolean
  onToggleRunning: () => void
  onReset: () => void
}

function PauseIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="white" aria-hidden>
      <rect x="6" y="5" width="5" height="14" rx="1" />
      <rect x="13" y="5" width="5" height="14" rx="1" />
    </svg>
  )
}

function PlayIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="white" aria-hidden>
      <path d="M9 6.5v11l9-5.5L9 6.5z" />
    </svg>
  )
}

export function TimerControls({ isRunning, onToggleRunning, onReset }: TimerControlsProps) {
  return (
    <div className="mt-2 flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={onToggleRunning}
        className={[
          'flex h-[4.5rem] w-[4.5rem] shrink-0 items-center justify-center rounded-full border-0 text-white',
          'bg-[color:var(--pomodoro-tomato)] hover:bg-[color:var(--pomodoro-tomato-hover)]',
          'shadow-fab',
          'transition-[transform,background-color] active:scale-[0.98]',
        ].join(' ')}
        aria-label={isRunning ? '暂停' : '开始'}
      >
        {isRunning ? <PauseIcon /> : <PlayIcon />}
      </button>
      <button
        type="button"
        onClick={onReset}
        className="text-xs font-medium text-pomodoro-caption underline-offset-2 hover:text-pomodoro-primary hover:underline"
      >
        重置计时
      </button>
    </div>
  )
}
