import type { PomodoroSettings } from '../types/pomodoro'

export const LS_SETTINGS_KEY = 'pomodoro.settings'
export const LS_PROGRESS_KEY = 'pomodoro.progress'
export const LS_TIMER_KEY = 'pomodoro.timer'
export const LS_HISTORY_KEY = 'pomodoro.history'
export const LS_TASKS_KEY = 'pomodoro.tasks'
export const LS_ACTIVE_TASK_ID_KEY = 'pomodoro.activeTaskId'
export const LS_TASK_HISTORY_KEY = 'pomodoro.taskHistory'
export const LS_MUSIC_ENABLED_KEY = 'pomodoro.music.enabled'

// Legacy key from earlier versions (single string task name).
export const LS_TASK_LEGACY_KEY = 'pomodoro.task'

export const DEFAULT_SETTINGS: PomodoroSettings = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  goalPomodoros: 4,
  longBreakEvery: 4,
  autoStartNext: true,
}

export type PomodoroHistory = Record<string, number>
export type PomodoroTaskHistory = Record<string, PomodoroHistory>

export function getTodayISO(): string {
  return new Date().toISOString().slice(0, 10)
}

export function isoToUTCDate(iso: string): Date {
  // `YYYY-MM-DD` → UTC midnight, stable across timezones for our ISO-based keys.
  return new Date(`${iso}T00:00:00.000Z`)
}

export function addDaysISO(iso: string, days: number): string {
  const d = isoToUTCDate(iso)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

export function generateId(): string {
  // Prefer native UUID when available.
  try {
    const anyCrypto = (globalThis as unknown as { crypto?: { randomUUID?: () => string } }).crypto
    if (anyCrypto?.randomUUID) return anyCrypto.randomUUID()
  } catch {
    // ignore
  }
  return `t_${Date.now()}_${Math.random().toString(16).slice(2)}`
}

