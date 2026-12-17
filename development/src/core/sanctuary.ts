import { decor, items, sleepStages, type Item } from '../config/home'

const key = 'dreamy-corgi.home.v1'
const initial = () => ({ found:0, sheep: 0, points: 0, best: 0, owned: [] as Item[], placed: [] as Item[] })
type Home = ReturnType<typeof initial>
function parse(text: string | null): Home {
  if (!text) return initial()
  const data = JSON.parse(text)
  if (!data || ![data.sheep, data.points, data.best].every(x => Number.isSafeInteger(x) && x >= 0)
    || !Array.isArray(data.owned) || !Array.isArray(data.placed)) return initial()
  const owned = items.filter(k => data.owned.includes(k))
  const found=Number.isInteger(data.found) && data.found>=0 && data.found<=7 ? data.found : 0
  return { found, sheep: data.sheep, best: data.best, points: data.points, owned,
    placed: owned.filter(k => data.placed.includes(k)) }
}

export class Sanctuary {
  data = initial()
  saved = true
  private flying = false

  constructor(private store: () => Pick<Storage, 'getItem' | 'setItem'> = () => localStorage) {
    try { this.data = parse(store().getItem(key)) } catch { this.saved = false }
  }

  get sleep() {
    return sleepStages.filter(stage => stage.count <= this.data.sheep).at(-1)!
  }

  launch() { this.flying = true }

  deliver(count: number, points: number, found=0) {
    if (!this.flying) return
    this.flying = false
    this.data.found |= found
    this.data.sheep += count
    this.data.points += points
    this.data.best = Math.max(this.data.best, count)
    this.save()
  }

  toggle(item: Item) {
    const { owned, placed } = this.data
    if (!owned.includes(item)) {
      if (decor[item].price > this.data.points) return
      this.data.points -= decor[item].price
      owned.push(item)
    }
    if (placed.includes(item)) placed.splice(placed.indexOf(item), 1)
    else placed.push(item)
    this.save()
  }

  private save() {
    try {
      this.store().setItem(key, JSON.stringify(this.data))
      this.saved = true
    } catch { this.saved = false }
  }
}
