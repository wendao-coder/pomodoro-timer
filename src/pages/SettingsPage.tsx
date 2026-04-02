import { useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import type { PomodoroSettings } from '../types/pomodoro'
import { SettingsPanel } from '../components/SettingsPanel'
import { useLocalStorageState } from '../hooks/useLocalStorageState'
import { DEFAULT_SETTINGS, LS_MUSIC_ENABLED_KEY, LS_SETTINGS_KEY } from '../utils/pomodoroStorage'
import { startBackgroundMusic, stopBackgroundMusic } from '../utils/backgroundMusic'

export function SettingsPage() {
  const navigate = useNavigate()
  const [settings, setSettings] = useLocalStorageState<PomodoroSettings>(LS_SETTINGS_KEY, DEFAULT_SETTINGS)
  const [musicEnabled, setMusicEnabled] = useLocalStorageState<boolean>(LS_MUSIC_ENABLED_KEY, false)

  useEffect(() => {
    if (musicEnabled) startBackgroundMusic()
    else stopBackgroundMusic()

    return () => {
      stopBackgroundMusic()
    }
  }, [musicEnabled])

  const musicLabel = useMemo(() => (musicEnabled ? '开启' : '关闭'), [musicEnabled])

  return (
    <div className="min-h-full px-5 py-10 sm:py-14">
      <div className="mx-auto flex min-h-full w-full max-w-[420px] items-center justify-center">
        <div className="w-full rounded-[52px] bg-white/75 p-6 shadow-card ring-1 ring-white/60 backdrop-blur-sm sm:p-8">
          <div className="flex min-h-[640px] flex-col">
            <div className="flex items-center justify-between gap-3">
              <div className="text-sm font-bold text-[color:var(--pomodoro-tomato)]">设置</div>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="rounded-full bg-white/70 px-4 py-2 text-sm font-semibold text-pomodoro-primary shadow-[0_2px_10px_rgba(230,36,69,0.10)] ring-1 ring-white/60 backdrop-blur-sm"
              >
                返回
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMusicEnabled((v) => !v)}
              className="mt-5 w-full rounded-full bg-white/70 px-4 py-3 text-center text-sm font-semibold text-pomodoro-primary shadow-[0_2px_10px_rgba(230,36,69,0.10)] ring-1 ring-white/60 backdrop-blur-sm"
              aria-pressed={musicEnabled}
            >
              背景音乐：{musicLabel}
            </button>

            <SettingsPanel settings={settings} setSettings={setSettings} />

            <div className="mt-auto pt-6">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="w-full rounded-full bg-white/70 px-4 py-2 text-center text-sm font-semibold text-pomodoro-primary shadow-[0_2px_10px_rgba(230,36,69,0.10)] ring-1 ring-white/60 backdrop-blur-sm"
              >
                返回首页
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

