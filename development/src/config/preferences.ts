export const ranges = {
  speed: [75, 120], sensitivity: [70, 135], master: [0, 100], music: [0, 100], ambience: [0,100], effects: [0, 100],
}
export const presets = {
  ad: ['KeyA', 'KeyD'], jl: ['KeyJ', 'KeyL'], zx: ['KeyZ', 'KeyX'],
}
export const defaults = {
  speed: 100, sensitivity: 100, master: 100, music: 82, ambience: 36, effects: 100,
  reduced: false, quality: 'auto', keys: 'ad' as keyof typeof presets,
}
export const pixelRatio = { low: 0.8, high: 1.8 }
export type Preferences = typeof defaults
export const storageKey = 'dreamy-corgi.settings.v1'

export function restore(raw: string | null, reduced: boolean) {
  const values = { ...defaults, reduced }
  if (!raw) return values
  const data = JSON.parse(raw)
  if (!data || typeof data !== 'object') return values
  for (const id of Object.keys(ranges) as (keyof typeof ranges)[]) {
    const [min, max] = ranges[id]
    if (Number.isFinite(data[id]) && data[id] >= min && data[id] <= max) values[id] = data[id]
  }
  if (!('ambience' in data) && data.music===48) values.music=defaults.music
  if (typeof data.reduced === 'boolean') values.reduced = data.reduced
  if (['low', 'high', 'auto'].includes(data.quality)) values.quality = data.quality
  if (typeof data.keys === 'string' && Object.hasOwn(presets, data.keys)) values.keys = data.keys
  return values
}
