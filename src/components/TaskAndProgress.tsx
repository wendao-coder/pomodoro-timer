export interface TaskAndProgressProps {
  taskName: string
  onTaskNameChange: (value: string) => void
  completedFocusPomodoros: number
  goalPomodoros: number
}

export function TaskAndProgress({
  taskName,
  onTaskNameChange,
  completedFocusPomodoros,
  goalPomodoros,
}: TaskAndProgressProps) {
  return (
    <div className="mt-6 w-full max-w-sm">
      <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
        Task
      </label>
      <input
        value={taskName}
        onChange={(e) => onTaskNameChange(e.target.value)}
        className="mt-2 w-full rounded-xl border border-zinc-200 bg-white px-3 py-3 text-sm text-zinc-900 shadow-sm outline-none transition-colors focus:border-purple-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        placeholder="e.g. Write focused lesson..."
      />

      <div className="mt-4 flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
        <div>
          {completedFocusPomodoros} / {goalPomodoros} Focus Pomodoros
        </div>
        <div className="font-medium text-zinc-800 dark:text-zinc-200">Today</div>
      </div>
    </div>
  )
}

