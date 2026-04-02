import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { PomodoroTask } from '../types/pomodoro'
import { FeatureNavIcons } from '../components/HomeNavIcons'
import { useLocalStorageState } from '../hooks/useLocalStorageState'
import {
  LS_ACTIVE_TASK_ID_KEY,
  LS_TASKS_KEY,
  LS_TASK_HISTORY_KEY,
  LS_TASK_LEGACY_KEY,
  addDaysISO,
  generateId,
  getTodayISO,
  type PomodoroTaskHistory,
} from '../utils/pomodoroStorage'

const STAT_RANGE_DAYS = 7

export function TasksPage() {
  const navigate = useNavigate()
  const todayISO = useMemo(() => getTodayISO(), [])
  const [tasks, setTasks] = useLocalStorageState<PomodoroTask[]>(LS_TASKS_KEY, [])
  const [activeTaskId, setActiveTaskId] = useLocalStorageState<string>(LS_ACTIVE_TASK_ID_KEY, '')
  const [taskHistory, setTaskHistory] = useLocalStorageState<PomodoroTaskHistory>(LS_TASK_HISTORY_KEY, {})
  const [newName, setNewName] = useState('')

  // One-time migration from legacy single-task name into task list (in case user lands here first).
  const didMigrateRef = useRef(false)
  useEffect(() => {
    if (didMigrateRef.current) return
    didMigrateRef.current = true
    if (tasks.length > 0) return
    const legacy = (window.localStorage.getItem(LS_TASK_LEGACY_KEY) ?? '').trim()
    const nameToUse = legacy || '编写 Vibe Coding 教程'
    const id = generateId()
    setTasks([{ id, name: nameToUse, createdAtMs: Date.now() }])
    setActiveTaskId(id)
  }, [setActiveTaskId, setTasks, tasks.length])

  useEffect(() => {
    if (tasks.length === 0) return
    if (!activeTaskId || !tasks.some((t) => t.id === activeTaskId)) setActiveTaskId(tasks[0]?.id ?? '')
  }, [activeTaskId, setActiveTaskId, tasks])

  const rangeStartISO = useMemo(() => addDaysISO(todayISO, -(STAT_RANGE_DAYS - 1)), [todayISO])
  const rangeSumForTask = (taskId: string): number => {
    let sum = 0
    let cursor = rangeStartISO
    for (let i = 0; i < STAT_RANGE_DAYS; i += 1) {
      sum += taskHistory[taskId]?.[cursor] ?? 0
      cursor = addDaysISO(cursor, 1)
    }
    return sum
  }

  const handleAdd = () => {
    const trimmed = newName.trim()
    if (!trimmed) return
    const id = generateId()
    const next: PomodoroTask = { id, name: trimmed, createdAtMs: Date.now() }
    setTasks((ts) => [...ts, next])
    setActiveTaskId(id)
    setNewName('')
  }

  const handleRename = (id: string, name: string) => {
    setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, name } : t)))
  }

  const handleDelete = (id: string) => {
    setTasks((ts) => ts.filter((t) => t.id !== id))
    setTaskHistory((th) => {
      const rest: PomodoroTaskHistory = {}
      for (const key of Object.keys(th)) {
        if (key === id) continue
        rest[key] = th[key] ?? {}
      }
      return rest
    })
    if (activeTaskId === id) setActiveTaskId('')
  }

  return (
    <div className="min-h-full px-5 py-10 sm:py-14">
      <div className="mx-auto flex min-h-full w-full max-w-[420px] items-center justify-center">
        <div className="w-full rounded-[52px] bg-white/75 p-6 shadow-card ring-1 ring-white/60 backdrop-blur-sm sm:p-8">
          <div className="flex min-h-[640px] flex-col">
            <div className="flex items-center justify-between gap-3">
              <div className="text-sm font-bold text-[color:var(--pomodoro-tomato)]">Todo list</div>
              <FeatureNavIcons />
            </div>

            <div className="mt-4 flex gap-2">
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="新增任务名称"
                className="w-full rounded-full border border-pomodoro-soft bg-white/70 px-4 py-2 text-sm font-semibold text-pomodoro-primary outline-none focus:border-pomodoro-primary"
              />
              <button
                type="button"
                onClick={handleAdd}
                className="shrink-0 rounded-full bg-[color:var(--pomodoro-tomato)] px-4 py-2 text-sm font-semibold text-white shadow-fab"
              >
                添加
              </button>
            </div>

            <div className="mt-5 flex-1 space-y-3 overflow-auto pr-1">
              {tasks.map((t) => {
                const isActive = t.id === activeTaskId
                const todayCount = taskHistory[t.id]?.[todayISO] ?? 0
                const rangeCount = rangeSumForTask(t.id)
                return (
                  <div
                    key={t.id}
                    className={[
                      'rounded-[20px] border p-4',
                      isActive ? 'border-pomodoro-primary bg-white/80' : 'border-pomodoro-soft bg-white/60',
                    ].join(' ')}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <input
                          value={t.name}
                          onChange={(e) => handleRename(t.id, e.target.value)}
                          className="w-full truncate border-0 bg-transparent text-sm font-bold text-[color:var(--pomodoro-tomato)] outline-none"
                        />
                        <div className="mt-1 text-[11px] font-medium text-pomodoro-caption">
                          今日 {todayCount} · 最近 {STAT_RANGE_DAYS} 天 {rangeCount}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveTaskId(t.id)}
                          className={[
                            'rounded-full px-3 py-1 text-[11px] font-semibold',
                            isActive ? 'bg-[color:var(--pomodoro-tomato)] text-white' : 'bg-white/70 text-pomodoro-primary',
                          ].join(' ')}
                        >
                          {isActive ? '当前' : '设为当前'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(t.id)}
                          className="rounded-full bg-white/70 px-3 py-1 text-[11px] font-semibold text-pomodoro-caption"
                        >
                          删除
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}

              {tasks.length === 0 ? <div className="text-sm font-medium text-pomodoro-caption">暂无任务</div> : null}
            </div>

            <button
              type="button"
              onClick={() => navigate('/')}
              className="mt-5 w-full rounded-full bg-white/70 px-4 py-2 text-center text-sm font-semibold text-pomodoro-primary shadow-[0_2px_10px_rgba(230,36,69,0.10)] ring-1 ring-white/60 backdrop-blur-sm"
            >
              返回首页
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

