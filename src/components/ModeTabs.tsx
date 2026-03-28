import type { PomodoroMode, PomodoroModeKey } from '../types/pomodoro'

export interface ModeTabsProps {
  modes: PomodoroMode[]
  activeMode: PomodoroModeKey
  onSelectMode: (mode: PomodoroModeKey) => void
}

/** 与截图：浅粉槽 + 选中白 pill + 阴影；未选中同为番茄红字、无底 */
const BAR_WRAP = 'w-full rounded-full px-4 py-2.5 shadow-pill sm:px-5 sm:py-3'

const TAB_BASE =
  'min-h-[2.75rem] flex-1 rounded-full px-2 py-2 text-sm transition-all duration-200 sm:min-h-[3rem] sm:px-3'

const TAB_ACTIVE_SHADOW = 'shadow-[0_2px_10px_rgba(230,36,69,0.08)]'

const TOMATO_TEXT = 'text-[color:var(--pomodoro-tomato)]'

export function ModeTabs({ modes, activeMode, onSelectMode }: ModeTabsProps) {
  return (
    <div className={BAR_WRAP} style={{ backgroundColor: 'var(--pomodoro-soft)' }}>
      <div className="flex w-full items-stretch gap-1 sm:gap-1.5">
        {modes.map((mode) => {
          const isActive = mode.key === activeMode
          return (
            <button
              key={mode.key}
              type="button"
              onClick={() => onSelectMode(mode.key)}
              className={[
                TAB_BASE,
                TOMATO_TEXT,
                isActive ? `bg-white font-bold ${TAB_ACTIVE_SHADOW}` : 'bg-transparent font-semibold',
              ].join(' ')}
              aria-pressed={isActive}
            >
              {mode.tabLabel}
            </button>
          )
        })}
      </div>
    </div>
  )
}
