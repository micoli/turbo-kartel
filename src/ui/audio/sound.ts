const MUTE_KEY = 'muted'
const VOLUME = 0.12
const ENGINE_VOLUME = 0.025

export type Cue = 'beep' | 'go' | 'pickup' | 'launch' | 'hit' | 'lap' | 'win' | 'defeat'

// Each note: frequency in Hz, start and duration in seconds.
const TUNES: Record<Cue, { wave: OscillatorType; notes: [number, number, number][] }> = {
  beep: { wave: 'square', notes: [[440, 0, 0.18]] },
  go: { wave: 'square', notes: [[880, 0, 0.45]] },
  pickup: { wave: 'sine', notes: [[659, 0, 0.08], [988, 0.08, 0.16]] },
  launch: { wave: 'triangle', notes: [[330, 0, 0.08], [660, 0.08, 0.14]] },
  hit: { wave: 'sawtooth', notes: [[220, 0, 0.15], [110, 0.15, 0.35]] },
  lap: { wave: 'triangle', notes: [[523, 0, 0.12], [784, 0.12, 0.22]] },
  win: { wave: 'triangle', notes: [[523, 0, 0.15], [659, 0.15, 0.15], [784, 0.3, 0.5]] },
  defeat: { wave: 'triangle', notes: [[392, 0, 0.25], [330, 0.25, 0.25], [262, 0.5, 0.6]] },
}

// A short bass line looped during races; 0 is a rest.
const BASS = [110, 0, 110, 131, 147, 0, 131, 0, 98, 0, 98, 117, 131, 0, 165, 147]
const BEAT_SECONDS = 0.18

let context: AudioContext | null = null
let engine: { oscillator: OscillatorNode; gain: GainNode } | null = null
let music: ReturnType<typeof setInterval> | null = null

export const isMuted = () => localStorage.getItem(MUTE_KEY) === 'true'

export const setMuted = (muted: boolean) => localStorage.setItem(MUTE_KEY, String(muted))

// Browsers only let audio start from a user gesture.
const unlock = () => {
  context ??= new AudioContext()
  void context.resume()
}

if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', unlock)
  window.addEventListener('keydown', unlock)
}

const tone = (audio: AudioContext, wave: OscillatorType, frequency: number, start: number, duration: number, volume = VOLUME) => {
  const at = audio.currentTime + start
  const oscillator = audio.createOscillator()
  const gain = audio.createGain()
  oscillator.type = wave
  oscillator.frequency.value = frequency
  gain.gain.setValueAtTime(volume, at)
  gain.gain.exponentialRampToValueAtTime(0.001, at + duration)
  oscillator.connect(gain).connect(audio.destination)
  oscillator.start(at)
  oscillator.stop(at + duration)
}

export const play = (cue: Cue) => {
  if (!context || isMuted()) return
  const { wave, notes } = TUNES[cue]
  for (const [frequency, start, duration] of notes) tone(context, wave, frequency, start, duration)
}

// The engine note rises with the speed.
export const rev = (speed: number) => {
  if (!context) return
  if (!engine) {
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    const filter = context.createBiquadFilter()
    oscillator.type = 'sawtooth'
    filter.type = 'lowpass'
    filter.frequency.value = 500
    gain.gain.value = 0
    oscillator.connect(filter).connect(gain).connect(context.destination)
    oscillator.start()
    engine = { oscillator, gain }
  }
  engine.oscillator.frequency.setTargetAtTime(45 + Math.abs(speed) * 3.2, context.currentTime, 0.05)
  engine.gain.gain.setTargetAtTime(isMuted() ? 0 : ENGINE_VOLUME, context.currentTime, 0.1)
}

export const startMusic = () => {
  if (music) return
  let beat = 0
  music = setInterval(() => {
    const note = BASS[beat++ % BASS.length]
    if (context && note && !isMuted()) tone(context, 'triangle', note, 0, BEAT_SECONDS * 0.9, VOLUME * 0.5)
  }, BEAT_SECONDS * 1000)
}

export const stopRaceSounds = () => {
  if (music) clearInterval(music)
  music = null
  engine?.oscillator.stop()
  engine = null
}
