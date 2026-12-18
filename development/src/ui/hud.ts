import { flight } from '../config/game'
import { length } from '../config/course'
import type { GameEvent } from '../core/session'

function element<T extends HTMLElement = HTMLElement>(selector: string) {
  return document.querySelector<T>(selector)!
}

export class Hud {
  private dialog = element<HTMLDialogElement>('#pause-panel')
  private counter = element('#count')
  private points = element('#points')
  private reward = element('#reward')
  private track = element('.track')
  private breeze = element('#breeze')
  private boost = element('#boost')
  private usingController = false
  reduced = false
  readonly stats = element('#stats')

  controller(connected: boolean) {
    if (connected === this.usingController) return
    this.usingController = connected
    document.body.classList.toggle('xbox-controls', connected)
    const trick = element('#trick')
    trick.setAttribute('aria-label', connected ? 'Random trick (Xbox A)' : 'Random trick (M)')
    trick.title = connected ? 'Random trick · Xbox A' : 'Random trick · M'
    element('#trick-badge').textContent = connected ? 'A' : '✦'
    element('#trick-key').textContent = connected ? 'A' : 'M'
    const steer = element('#steer-key')
    steer.replaceChildren()
    for (const text of connected ? ['LS ↔'] : ['←', '→']) {
      const key = document.createElement('kbd')
      key.textContent = text
      steer.append(key)
    }
    element('#steer-label').textContent = connected ? 'Left stick · Steer' : 'Steer'
  }

  constructor(signal: AbortSignal, toggle: () => void, restart: () => void, toggleSound: () => boolean) {
    const sound = element('#sound')
    sound.addEventListener('click', () => {
      const muted = toggleSound()
      sound.textContent = muted ? 'Rescue sounds off' : 'Rescue sounds on'
      sound.setAttribute('aria-pressed', String(!muted))
    }, { signal })
    element('#pause').addEventListener('click', toggle, { signal })
    element('#resume').addEventListener('click', toggle, { signal })
    element('#restart').addEventListener('click', restart, { signal })
    this.dialog.addEventListener('cancel', e => { e.preventDefault(); toggle() }, { signal })
  }

  event(event: GameEvent) {
    switch (event.type) {
      case 'pickup':
        this.counter.textContent = String(event.count)
        this.points.textContent = String(event.points)
        this.reward.textContent = '+' + event.award + ' Dream Points'
        this.reward.animate(this.reduced ? [{ opacity: 1 }, { opacity: 1 }] : [
          { opacity: 0, transform: 'translateY(-8px)' },
          { opacity: 1, transform: 'translateY(3px)', offset: 0.14 },
          { opacity: 1, transform: 'translateY(0)', offset: 0.76 },
          { opacity: 0, transform: 'translateY(-6px)' },
        ], { duration: 1450 })
        if (!this.reduced) this.counter.animate([{ transform: 'scale(1.55)' }, { transform: 'scale(1)' }], { duration: 330 })
        break
      case 'pause':
        for (const animation of this.reward.getAnimations()) {
          if (event.paused) animation.pause()
          else animation.play()
        }
        if (event.paused) this.dialog.showModal()
        else this.dialog.close()
        break
      case 'wind':
        this.breeze.hidden = !event.active
        if (event.active) {
          this.breeze.dataset.direction = event.dx > 0 ? '↗' : '↖'
        }
        break
      case 'restart':
        this.dialog.close()
        this.breeze.hidden = true
        this.counter.textContent = this.points.textContent = '0'
        this.reward.getAnimations().forEach(a => a.cancel())
        this.reward.textContent = ''
        this.counter.getAnimations().forEach(a => a.cancel())
    }
  }

  update(distance: number, boost: number, speed: number) {
    if (!this.breeze.hidden) {
      this.breeze.textContent = 'Tailwind ' + this.breeze.dataset.direction + ' ' + (speed / flight.cruise).toFixed(1) + '×'
    }
    this.boost.hidden = boost <= 0
    this.track.style.setProperty('--at', (100 * distance / length).toFixed(2) + '%')
  }
}
