import type { Dispatch, SetStateAction } from 'react'
import type { PomodoroSettings } from '../types/pomodoro'
import { clampNumber } from '../utils/time'

export interface SettingsPanelProps {
  settings: PomodoroSettings
  setSettings: Dispatch<SetStateAction<PomodoroSettings>>
}

export function SettingsPanel({ settings, setSettings }: SettingsPanelProps) {
  return (
    <div className="mt-6 w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Settings</h2>
        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Auto start next</label>
          <input
            type="checkbox"
            checked={settings.autoStartNext}
            onChange={(e) => setSettings((s) => ({ ...s, autoStartNext: e.target.checked }))}
            className="h-4 w-4 accent-purple-600"
            aria-label="Auto start next"
          />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <label className="block">
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Focus (min)</span>
          <input
            type="number"
            inputMode="numeric"
            min={5}
            max={60}
            value={settings.focusMinutes}
            onChange={(e) => {
              const next = clampNumber(parseInt(e.target.value, 10), 5, 60)
              setSettings((s) => ({ ...s, focusMinutes: next }))
            }}
            className="mt-2 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm outline-none transition-colors focus:border-purple-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </label>

        <label className="block">
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Short Break (min)</span>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={30}
            value={settings.shortBreakMinutes}
            onChange={(e) => {
              const next = clampNumber(parseInt(e.target.value, 10), 1, 30)
              setSettings((s) => ({ ...s, shortBreakMinutes: next }))
            }}
            className="mt-2 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm outline-none transition-colors focus:border-purple-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </label>

        <label className="block">
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Long Break (min)</span>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={60}
            value={settings.longBreakMinutes}
            onChange={(e) => {
              const next = clampNumber(parseInt(e.target.value, 10), 1, 60)
              setSettings((s) => ({ ...s, longBreakMinutes: next }))
            }}
            className="mt-2 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm outline-none transition-colors focus:border-purple-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </label>

        <label className="block">
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Goal (Pomodoros)</span>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={12}
            value={settings.goalPomodoros}
            onChange={(e) => {
              const next = clampNumber(parseInt(e.target.value, 10), 1, 12)
              setSettings((s) => ({ ...s, goalPomodoros: next }))
            }}
            className="mt-2 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm outline-none transition-colors focus:border-purple-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </label>

        <label className="block">
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Long break every</span>
          <input
            type="number"
            inputMode="numeric"
            min={2}
            max={10}
            value={settings.longBreakEvery}
            onChange={(e) => {
              const next = clampNumber(parseInt(e.target.value, 10), 2, 10)
              setSettings((s) => ({ ...s, longBreakEvery: next }))
            }}
            className="mt-2 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm outline-none transition-colors focus:border-purple-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </label>
      </div>
    </div>
  )
}

