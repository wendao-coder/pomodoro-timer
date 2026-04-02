export function playPomodoroEndSound(): void {
  if (typeof window === 'undefined') return

  // Prefer a real audio asset from `/public`, fallback to WebAudio beeps.
  try {
    const audio = new Audio('/sounds/pomodoro-end.wav')
    audio.volume = 0.9
    void audio.play()
    return
  } catch {
    // Fallback below.
  }

  const AudioContextCtor =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof window.AudioContext }).webkitAudioContext
  if (!AudioContextCtor) return

  try {
    const ctx = new AudioContextCtor()
    const now = ctx.currentTime

    // Simple dual-tone beep (short, lightweight, no external assets).
    const osc1 = ctx.createOscillator()
    osc1.type = 'sine'
    osc1.frequency.setValueAtTime(880, now)
    osc1.connect(ctx.destination)
    osc1.start(now)
    osc1.stop(now + 0.12)

    const osc2 = ctx.createOscillator()
    osc2.type = 'sine'
    osc2.frequency.setValueAtTime(660, now + 0.14)
    osc2.connect(ctx.destination)
    osc2.start(now + 0.14)
    osc2.stop(now + 0.26)

    // Close to free resources.
    void ctx.close()
  } catch {
    // Ignore audio errors (autoplay restrictions, etc.)
  }
}

