import { get } from './home'
import { ranges, restore, storageKey, type Preferences } from '../config/preferences'

export function settings(signal: AbortSignal, apply: (values: Preferences) => void) {
  const system = matchMedia('(prefers-reduced-motion: reduce)').matches
  let values: Preferences
  try { values = restore(localStorage.getItem(storageKey), system) }
  catch { values = restore(null, system) }
  const panel = get<HTMLDialogElement>('settings')
  const message = get('settings-status')
  function change() {
    try { localStorage.setItem(storageKey, JSON.stringify(values)) }
    catch { message.textContent = 'Changes apply to this tab only.' }
    apply(values)
  }
  for (const id of Object.keys(ranges) as (keyof typeof ranges)[]) {
    const slider = get<HTMLInputElement>(id)
    const [min, max] = ranges[id]
    slider.min = String(min)
    slider.max = String(max)
    slider.value = String(values[id])
    const label = get(id + '-value')
    label.textContent = values[id] + '%'
    slider.addEventListener('input', () => {
      values[id] = slider.valueAsNumber
      label.textContent = values[id] + '%'
      change()
    }, { signal })
  }
  for (const id of ['keys', 'quality'] as const) {
    const select = get<HTMLSelectElement>(id)
    select.value = values[id]
    select.addEventListener('change', () => {
      if (id === 'quality') values.quality = select.value
      else values.keys = select.value as Preferences['keys']
      change()
    }, { signal })
  }
  const reduced = get<HTMLInputElement>('reduced')
  const infinite = get<HTMLInputElement>('infinite')
  infinite.checked = values.infinite
  infinite.addEventListener('change', () => {
    values.infinite = infinite.checked
    change()
  }, { signal })
  reduced.checked = values.reduced
  reduced.addEventListener('change', () => {
    values.reduced = reduced.checked
    change()
  }, { signal })
  const full = get('fullscreen')
  full.hidden = !document.fullscreenEnabled
  full.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch { message.textContent = 'Fullscreen is unavailable in this browser.' }
  }, { signal })
  document.addEventListener('fullscreenchange', () => {
    full.textContent = document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen'
  }, { signal })
  for (const id of ['options', 'pause-settings']) {
    get(id).addEventListener('click', () => panel.showModal(), { signal })
  }
  apply(values)
}
