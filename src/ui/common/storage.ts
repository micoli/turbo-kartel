import { randomLook, sanitizeLook, type Look } from '../../shared/core/roster'

const NAME_KEY = 'playerName'
const tokenKey = (code: string) => `playerToken:${code}`

export const savePlayerName = (name: string) => localStorage.setItem(NAME_KEY, name)

export const loadPlayerName = (): string => {
  const saved = localStorage.getItem(NAME_KEY)?.trim()
  if (saved) return saved
  const name = `Guest-${crypto.getRandomValues(new Uint16Array(1))[0] % 1000}`
  savePlayerName(name)
  return name
}

export const savePlayerToken = (code: string, token: string) => localStorage.setItem(tokenKey(code), token)

// Per game and shared by the tabs of a browser: the last tab to join takes the place.
export const loadPlayerToken = (code: string): string => {
  const saved = localStorage.getItem(tokenKey(code))
  if (saved) return saved
  const token = Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
  savePlayerToken(code, token)
  return token
}

const VOICE_KEY = 'voiceChat'

export const loadVoiceChat = (): boolean => localStorage.getItem(VOICE_KEY) === 'true'

export const saveVoiceChat = (enabled: boolean) => localStorage.setItem(VOICE_KEY, String(enabled))

const VOICE_MODE_KEY = 'voiceMode'

export type VoiceMode = 'free' | 'push'

export const loadVoiceMode = (): VoiceMode => (localStorage.getItem(VOICE_MODE_KEY) === 'push' ? 'push' : 'free')

export const saveVoiceMode = (mode: VoiceMode) => localStorage.setItem(VOICE_MODE_KEY, mode)

const LOOK_KEY = 'look'

export const saveLook = (look: Look) => localStorage.setItem(LOOK_KEY, JSON.stringify(look))

const readJson = (key: string): unknown => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

// A first visit gets a look at random, kept from then on.
export const loadLook = (): Look => {
  const saved = readJson(LOOK_KEY)
  const look = sanitizeLook(saved, randomLook())
  if (!saved) saveLook(look)
  return look
}

const AUTO_KEY = 'autoAccelerate'

export const isTouchDevice = () => matchMedia('(pointer: coarse)').matches

// On by default where there is no key to hold.
export const loadAutoAccelerate = (): boolean => {
  const saved = localStorage.getItem(AUTO_KEY)
  return saved === null ? isTouchDevice() : saved === 'true'
}

export const saveAutoAccelerate = (enabled: boolean) => localStorage.setItem(AUTO_KEY, String(enabled))
