type AudioContextCtor = typeof AudioContext

let ctx: AudioContext | null = null
let gainNode: GainNode | null = null
let oscA: OscillatorNode | null = null
let oscB: OscillatorNode | null = null
let lfo: OscillatorNode | null = null
let lfoGain: GainNode | null = null

function getAudioContextCtor(): AudioContextCtor | null {
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext
  return Ctor ?? null
}

export function startBackgroundMusic(volume = 0.07): void {
  if (typeof window === 'undefined') return
  const AudioContextCtor = getAudioContextCtor()
  if (!AudioContextCtor) return

  // If already running, just nudge volume.
  if (ctx && gainNode) {
    gainNode.gain.setTargetAtTime(volume, ctx.currentTime, 0.15)
    return
  }

  try {
    ctx = new AudioContextCtor()
    const now = ctx.currentTime

    gainNode = ctx.createGain()
    gainNode.gain.value = 0.0001

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(800, now)
    filter.Q.setValueAtTime(0.6, now)

    oscA = ctx.createOscillator()
    oscA.type = 'sine'
    oscA.frequency.setValueAtTime(220, now)

    oscB = ctx.createOscillator()
    oscB.type = 'sine'
    oscB.frequency.setValueAtTime(330, now)
    oscB.detune.setValueAtTime(-6, now)

    // Gentle tremolo via LFO (slow amplitude modulation).
    lfo = ctx.createOscillator()
    lfo.type = 'sine'
    lfo.frequency.setValueAtTime(0.12, now)

    lfoGain = ctx.createGain()
    lfoGain.gain.setValueAtTime(0.55, now)

    lfo.connect(lfoGain)
    lfoGain.connect(gainNode.gain)

    oscA.connect(filter)
    oscB.connect(filter)
    filter.connect(gainNode)
    gainNode.connect(ctx.destination)

    oscA.start(now)
    oscB.start(now)
    lfo.start(now)

    // Fade in to avoid click.
    gainNode.gain.setTargetAtTime(volume, now, 0.25)
  } catch {
    ctx = null
    gainNode = null
    oscA = null
    oscB = null
    lfo = null
    lfoGain = null
  }
}

export function stopBackgroundMusic(): void {
  if (typeof window === 'undefined') return
  if (!ctx || !gainNode) return

  const now = ctx.currentTime
  try {
    gainNode.gain.cancelScheduledValues(now)
    gainNode.gain.setTargetAtTime(0.0001, now, 0.15)
  } catch {
    // ignore
  }

  // Stop oscillators after fade.
  window.setTimeout(() => {
    try {
      oscA?.stop()
    } catch {
      // ignore
    }
    try {
      oscB?.stop()
    } catch {
      // ignore
    }
    try {
      lfo?.stop()
    } catch {
      // ignore
    }

    void ctx?.close().catch(() => {})
    ctx = null
    gainNode = null
    oscA = null
    oscB = null
    lfo = null
    lfoGain = null
  }, 550)
}

