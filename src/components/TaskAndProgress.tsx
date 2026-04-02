export interface TaskAndProgressProps {
  taskName: string
  onTaskNameChange: (value: string) => void
  completedFocusPomodoros: number
  goalPomodoros: number
  todayCompleted: number
  weekCompleted: number
}

function TaskDocIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden className="text-[color:var(--pomodoro-tomato)]">
      <path
        d="M8 4h8l4 4v12a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M8 8h8M8 12h5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function ChevronRightIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden className="text-[color:var(--pomodoro-tomato)]">
      <path d="M10 7l4 5-4 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function TaskAndProgress({
  taskName,
  onTaskNameChange,
  completedFocusPomodoros,
  goalPomodoros,
  todayCompleted,
  weekCompleted,
}: TaskAndProgressProps) {
  return (
    <div
      className="mt-6 w-full rounded-full px-4 py-3.5 shadow-pill sm:px-5"
      style={{ backgroundColor: 'var(--pomodoro-soft)' }}
    >
      <div className="flex items-center gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white shadow-[0_2px_10px_rgba(230,36,69,0.08)]">
          <TaskDocIcon />
        </div>
        <div className="min-w-0 flex-1 text-left">
          <label htmlFor="task-title-input" className="sr-only">
            当前任务
          </label>
          <input
            id="task-title-input"
            value={taskName}
            onChange={(e) => onTaskNameChange(e.target.value)}
            className="w-full border-0 bg-transparent text-sm font-bold text-[color:var(--pomodoro-tomato)] placeholder:text-pomodoro-task-sub focus:outline-none focus:ring-0"
            placeholder="编写 Vibe Coding 教程"
            autoComplete="off"
          />
          <p className="mt-1 text-xs font-medium text-pomodoro-task-sub">
            {completedFocusPomodoros} / {goalPomodoros} 番茄钟
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-pomodoro-caption">
            今日 {todayCompleted} · 本周 {weekCompleted}
          </p>
        </div>
        <div className="shrink-0 self-center opacity-90" aria-hidden>
          <ChevronRightIcon />
        </div>
      </div>
    </div>
  )
}
