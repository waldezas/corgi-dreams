export class Pad {
  x = 0
  connected = false
  private held = 0
  poll(action: (button:number)=>void) {
    const pad = navigator.getGamepads?.().find(p => p?.mapping === 'standard' && p.connected !== false)
    this.connected = !!pad
    const axis = pad?.axes[0] ?? 0
    this.x = Math.sign(axis)*Math.max(0, Math.abs(axis)-0.17)/0.83
    let next = 0
    for (const i of [0,1,9]) {
      if (!pad?.buttons[i]?.pressed) continue
      next |= 1 << i
      if (!(this.held & (1 << i))) action(i)
    }
    this.held = next
  }
}
