import type { PomodoroTask } from '../types/pomodoro'
import { useEffect, useState } from 'react'

export interface TaskAndProgressProps {
  completedFocusPomodoros: number
  goalPomodoros: number
  todayCompleted: number
  weekCompleted: number
  tasks: PomodoroTask[]
  activeTaskId: string
  activeTaskName: string
  onSelectTask: (id: string) => void
  onActiveTaskNameChange: (name: string) => void
  onAddTask: (name: string) => void
  activeTaskTodayCompleted: number
  activeTaskWeekCompleted: number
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

export function TaskAndProgress({
  completedFocusPomodoros,
  goalPomodoros,
  todayCompleted,
  weekCompleted,
  tasks,
  activeTaskId,
  activeTaskName,
  onSelectTask,
  onActiveTaskNameChange,
  onAddTask,
  activeTaskTodayCompleted,
  activeTaskWeekCompleted,
}: TaskAndProgressProps) {
  const [draftName, setDraftName] = useState(activeTaskName)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraftName(activeTaskName)
  }, [activeTaskId, activeTaskName])

  return (
    <div
      className="mt-6 w-full rounded-[34px] px-4 py-4 shadow-pill sm:px-5"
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
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            onBlur={() => {
              if (draftName.trim() && draftName !== activeTaskName) {
                onActiveTaskNameChange(draftName)
              }
            }}
            className="w-full border-0 bg-transparent text-sm font-bold text-[color:var(--pomodoro-tomato)] placeholder:text-pomodoro-task-sub focus:outline-none focus:ring-0"
            placeholder="添加或编辑当前任务"
            autoComplete="off"
          />
          <p className="mt-1 text-xs font-medium text-pomodoro-task-sub">
            {completedFocusPomodoros} / {goalPomodoros} 番茄钟
          </p>
          <div className="mt-0.5 flex items-center justify-between gap-3">
            <p className="text-[11px] font-medium text-pomodoro-caption">
              今日 {todayCompleted} · 本周 {weekCompleted}
            </p>
            <button
              type="button"
              onClick={() => onAddTask(draftName.trim())}
              className="shrink-0 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-pomodoro-primary shadow-[0_2px_10px_rgba(230,36,69,0.10)]"
              aria-label="添加任务"
            >
              添加
            </button>
          </div>

          <p className="mt-2 text-[11px] font-medium text-pomodoro-caption">
            当前任务：今日 {activeTaskTodayCompleted} · 本周 {activeTaskWeekCompleted}
          </p>
        </div>
      </div>

      {tasks.length > 0 ? (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {tasks.map((t) => {
            const isActive = t.id === activeTaskId
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectTask(t.id)}
                className={[
                  'flex shrink-0 items-center rounded-full px-3 py-2 text-[11px] font-semibold transition-colors',
                  isActive ? 'bg-white text-pomodoro-primary shadow-[0_2px_10px_rgba(230,36,69,0.10)]' : 'bg-transparent text-[color:var(--pomodoro-tomato)]/90',
                ].join(' ')}
              >
                {t.name}
              </button>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
