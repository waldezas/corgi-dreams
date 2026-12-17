import { keys } from '../config/game'

export class Controls {
  enabled = false
  letters = [keys.left[0], keys.right[0]]
  readonly axes = { x: 0, speed: 1, sensitivity: 1 }
  private touches = new Map<number, number>()
  private arrows = [...document.querySelectorAll<HTMLButtonElement>('[data-steer]')]
  private held = new Set<string>()

  constructor(signal: AbortSignal, command: (name: 'pause' | 'reset' | 'stats') => void) {
    const mapped = new Set([...keys.reset, ...keys.stats, ...keys.pause, keys.left[1], keys.right[1]])
    const handle = (event: KeyboardEvent) => {
      if (!this.enabled || document.querySelector('#settings[open]')) return
      const code = event.code
      if (!mapped.has(code) && !this.letters.includes(code)) return
      if (event.type === 'keydown' && (event.altKey || event.metaKey || event.ctrlKey)) return
      if (code === 'F3' && !import.meta.env.DEV) return
      event.preventDefault()
      if (event.repeat) return
      if (event.type === 'keydown') {
        if (keys.pause.includes(code)) return command('pause')
        if (keys.reset.includes(code)) return command('reset')
        if (keys.stats.includes(code)) return command('stats')
        this.held.add(code)
      } else this.held.delete(code)
      this.sync()
    }
    window.addEventListener('keydown', handle, { signal })
    window.addEventListener('keyup', handle, { signal })

    const side = (e: PointerEvent) => e.clientX < innerWidth / 2 ? -1 : 1
    const surfaces: HTMLElement[] = [document.querySelector('canvas')!, ...this.arrows]
    for (const target of surfaces) {
      target.addEventListener('pointerdown', e => {
        if (!this.enabled || e.button !== 0 || (target.tagName === 'CANVAS' && e.pointerType === 'mouse')) return
        target.setPointerCapture(e.pointerId)
        this.touches.set(e.pointerId, side(e))
        this.sync()
      }, { signal })
      target.addEventListener('pointermove', e => {
        if (!this.touches.has(e.pointerId)) return
        this.touches.set(e.pointerId, side(e))
        this.sync()
      }, { signal })
      const release = (e: PointerEvent) => {
        this.touches.delete(e.pointerId)
        this.sync()
      }
      target.addEventListener('pointerup', release, { signal })
      target.addEventListener('pointercancel', release, { signal })
      target.addEventListener('lostpointercapture', release, { signal })
    }
  }

  private analog = 0
  stick(x:number) {
    if(x===this.analog)return
    this.analog=x
    this.sync()
  }

  private sync() {
    let left = this.held.has(keys.left[1]) || this.held.has(this.letters[0])
    let right = this.held.has(keys.right[1]) || this.held.has(this.letters[1])
    for (const x of this.touches.values()) {
      if (x < 0) left = true
      else right = true
    }
    this.axes.x = Number(right) - Number(left) || this.analog
    for (const button of this.arrows) {
      button.classList.toggle('held', this.axes.x === Number(button.dataset.steer))
    }
  }

  clear() {
    this.analog=0
    this.held.clear()
    this.touches.clear()
    this.sync()
  }
}
