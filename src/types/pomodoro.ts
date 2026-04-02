export type PomodoroModeKey = 'FOCUS' | 'SHORT_BREAK' | 'LONG_BREAK'

export type PomodoroStatusText = 'FOCUSING' | 'SHORT BREAK' | 'LONG BREAK'

export interface PomodoroMode {
  key: PomodoroModeKey
  tabLabel: string
  statusText: PomodoroStatusText
}

export interface PomodoroSettings {
  focusMinutes: number
  shortBreakMinutes: number
  longBreakMinutes: number
  goalPomodoros: number
  longBreakEvery: number
  autoStartNext: boolean
}

export interface PomodoroProgress {
  completedFocusPomodoros: number
  lastDateISO: string
}

export interface PomodoroTask {
  id: string
  name: string
  createdAtMs: number
}

