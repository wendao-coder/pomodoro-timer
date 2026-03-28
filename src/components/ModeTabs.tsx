import type { PomodoroMode, PomodoroModeKey } from '../types/pomodoro'

export interface ModeTabsProps {
  modes: PomodoroMode[]
  activeMode: PomodoroModeKey
  onSelectMode: (mode: PomodoroModeKey) => void
}

export function ModeTabs({ modes, activeMode, onSelectMode }: ModeTabsProps) {
  return (
    <div className="flex w-full items-center justify-center gap-2 px-2 sm:gap-3">
      {modes.map((mode) => {
        const isActive = mode.key === activeMode
        return (
          <button
            key={mode.key}
            type="button"
            onClick={() => onSelectMode(mode.key)}
            className={[
              'rounded-full px-3 py-2 text-sm font-medium transition-colors',
              'sm:px-4 sm:py-2.5',
              isActive ? 'bg-purple-600 text-white' : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200',
            ].join(' ')}
            aria-pressed={isActive}
          >
            {mode.tabLabel}
          </button>
        )
      })}
    </div>
  )
}

