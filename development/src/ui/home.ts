import { items, decor } from '../config/home'
import { revolutSupportUrl } from '../config/support'
import type { Sanctuary } from '../core/sanctuary'

export function get<T extends HTMLElement = HTMLElement>(id: string) {
  return document.getElementById(id) as T
}

export class HomeMenu {
  constructor(signal: AbortSignal, private home: Sanctuary, fly: () => void, land: () => void, paint: () => void) {
    document.addEventListener('pointerdown', e => {
      if (!(e.target instanceof Element) || document.body.classList.contains('reduced')) return
      const button = e.target.closest('button:not([data-steer], :disabled)')
      if (!button) return
      for (const dir of [-1, 1]) {
        const cloud = document.createElement('span')
        cloud.className = 'cloud-pop'
        cloud.style.left = e.clientX + 'px'
        cloud.style.top = e.clientY + 'px'
        const container = button.closest('dialog') ?? document.body
        container.append(cloud)
        const animation = cloud.animate([{ opacity: 0.9 }, {
          opacity: 0, transform: 'translate(' + 36 * dir + 'px, -34px) scale(1.6)',
        }], { duration: 420, easing: 'ease-out' })
        animation.onfinish = animation.oncancel = () => cloud.remove()
        if (container instanceof HTMLDialogElement) {
          container.addEventListener('close', () => cloud.remove(), { once: true, signal })
        }
      }
    }, { signal })
    const adventures = get<HTMLDialogElement>('adventures')
    get('map').addEventListener('click', () => adventures.showModal(), { signal })
    get('info').addEventListener('click', () => get<HTMLDialogElement>('credits').showModal(), { signal })
    get('support').addEventListener('click', () => get<HTMLDialogElement>('support-dialog').showModal(), { signal })
    const supportLink = get<HTMLAnchorElement>('support-link')
    try {
      const url = new URL(revolutSupportUrl)
      if (url.protocol === 'https:') {
        supportLink.href = url.href
        supportLink.hidden = false
      }
    } catch {
      // Keep the friendly placeholder visible until a valid HTTPS link is configured.
    }
    get('cotton').addEventListener('click', () => { adventures.close(); fly() }, { signal })
    get('visit').addEventListener('click', () => this.room(true), { signal })
    get('menu').addEventListener('click', () => this.room(false), { signal })
    get('fly').addEventListener('click', fly, { signal })
    for (const id of ['return', 'home-button']) get(id).addEventListener('click', land, { signal })
    get('decorate').addEventListener('click', () => get<HTMLDialogElement>('shop').showModal(), { signal })
    get('items').replaceChildren()
    for (const key of items) {
      const button = document.createElement('button')
      button.id = key
      button.addEventListener('click', () => {
        home.toggle(key)
        this.refresh()
        paint()
      }, { signal })
      get('items').append(button)
    }
  }

  private room(inside: boolean) {
    for (const id of ['menu', 'decorate', 'sanctuary-title']) get(id).hidden = !inside
    for (const id of ['info', 'brand', 'visit']) get(id).hidden = inside
    get('summary').textContent = ''
    get('sanctuary-title').textContent = 'Dream Sanctuary'
  }

  show(active: boolean, summary = '') {
    get('hud').hidden = active
    get('home').hidden = !active
    this.room(!!summary)
    if (summary) get('sanctuary-title').textContent = 'Welcome home!'
    get('summary').textContent = summary
    if (!document.body.classList.contains('reduced')) {
      get(active ? 'home' : 'hud').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 })
    }
    document.querySelector('canvas')!.ariaLabel = active ? 'Corgi resting on a floating island' : 'Corgi flying through the dream skies'
    if (active) this.refresh()
  }

  private refresh() {
    const { sheep, points, owned, placed } = this.home.data
    get('balance').textContent = sheep + ' sheep   ·   ' + this.home.sleep.name + '   ·   ' + points + ' Dream Points'
    get('offline').hidden = this.home.saved
    get('record').textContent = 'Best flight · ' + this.home.data.best + ' sheep'
    const names=['Golden','Sleepy','Adventurous']
    get('quest').textContent='Bring home all three · '+names.map((name,i)=>name+(this.home.data.found&(1<<i)?' ✓':'')).join(' · ')
    get('wallet').textContent = points + ' Dream Points'
    for (const key of items) {
      const b = get<HTMLButtonElement>(key)
      const { title, price } = decor[key]
      b.disabled = !owned.includes(key) && price > points
      b.textContent = title + '  ·  ' + (!owned.includes(key) ? price + ' DP' : placed.includes(key) ? 'Remove' : 'Place')
    }
  }
}
