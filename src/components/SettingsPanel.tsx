import type { Dispatch, SetStateAction } from 'react'
import { useState } from 'react'
import type { PomodoroSettings } from '../types/pomodoro'
import { clampNumber } from '../utils/time'

export interface SettingsPanelProps {
  settings: PomodoroSettings
  setSettings: Dispatch<SetStateAction<PomodoroSettings>>
}

function ChevronDownIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      className={`text-pomodoro-primary transition-transform ${open ? 'rotate-180' : ''}`}
      aria-hidden
    >
      <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export function SettingsPanel({ settings, setSettings }: SettingsPanelProps) {
  const [open, setOpen] = useState(false)

  return (
    <div className="mt-5 w-full overflow-hidden rounded-[20px] border border-pomodoro-soft bg-white/90 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-pomodoro-primary"
        aria-expanded={open}
      >
        设置
        <ChevronDownIcon open={open} />
      </button>
      {open ? (
        <div className="space-y-4 border-t border-pomodoro-soft px-4 pb-4 pt-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-pomodoro-caption">自动开始下一阶段</span>
            <input
              type="checkbox"
              checked={settings.autoStartNext}
              onChange={(e) => setSettings((s) => ({ ...s, autoStartNext: e.target.checked }))}
              className="h-4 w-4 rounded border-pomodoro-soft text-pomodoro-primary focus:ring-pomodoro-primary"
              aria-label="自动开始下一阶段"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-medium text-pomodoro-caption">专注（分钟）</span>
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
                className="mt-2 w-full rounded-2xl border border-pomodoro-soft bg-pomodoro-soft/40 px-3 py-2 text-sm text-pomodoro-primary outline-none focus:border-pomodoro-primary"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-pomodoro-caption">短休息（分钟）</span>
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
                className="mt-2 w-full rounded-2xl border border-pomodoro-soft bg-pomodoro-soft/40 px-3 py-2 text-sm text-pomodoro-primary outline-none focus:border-pomodoro-primary"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-pomodoro-caption">长休息（分钟）</span>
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
                className="mt-2 w-full rounded-2xl border border-pomodoro-soft bg-pomodoro-soft/40 px-3 py-2 text-sm text-pomodoro-primary outline-none focus:border-pomodoro-primary"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-pomodoro-caption">每日目标（个）</span>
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
                className="mt-2 w-full rounded-2xl border border-pomodoro-soft bg-pomodoro-soft/40 px-3 py-2 text-sm text-pomodoro-primary outline-none focus:border-pomodoro-primary"
              />
            </label>

            <label className="col-span-2 block sm:col-span-1">
              <span className="text-xs font-medium text-pomodoro-caption">长休息每隔（个专注）</span>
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
                className="mt-2 w-full rounded-2xl border border-pomodoro-soft bg-pomodoro-soft/40 px-3 py-2 text-sm text-pomodoro-primary outline-none focus:border-pomodoro-primary"
              />
            </label>
          </div>
        </div>
      ) : null}
    </div>
  )
}
