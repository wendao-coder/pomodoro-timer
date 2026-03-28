export interface TimerControlsProps {
  isRunning: boolean
  onToggleRunning: () => void
  onReset: () => void
}

export function TimerControls({ isRunning, onToggleRunning, onReset }: TimerControlsProps) {
  return (
    <div className="mt-8 flex w-full max-w-sm items-center justify-center gap-3">
      <button
        type="button"
        onClick={onToggleRunning}
        className="flex-1 rounded-xl bg-purple-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-purple-500 active:bg-purple-700"
      >
        {isRunning ? 'Pause' : 'Start'}
      </button>
      <button
        type="button"
        onClick={onReset}
        className="rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm font-semibold text-zinc-800 shadow-sm transition-colors hover:bg-zinc-50 active:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800 dark:active:bg-zinc-700"
      >
        Reset
      </button>
    </div>
  )
}

