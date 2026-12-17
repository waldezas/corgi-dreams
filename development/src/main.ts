import './ui/style.css'
import './ui/home.css'
import { Game } from './core/game'

const game = new Game()
if (import.meta.hot) import.meta.hot.dispose(() => game.dispose())
window.addEventListener('pagehide', e => { if (!e.persisted) game.dispose() }, { once: true })
