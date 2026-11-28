import { useEffect, useState } from 'react'
import Paper from './variants/Paper'
import Trail from './variants/Trail'
import Waves from './variants/Waves'
import Ridge from './variants/Ridge'
import Mist from './variants/Mist'
import Cortina from './variants/Cortina'
import Cortina2 from './variants/Cortina2'
import Spektrum from './variants/Spektrum'
import Posun from './variants/Posun'
import SpektrumPosun from './variants/SpektrumPosun'
import { useMotionVars } from './useMotionVars'
import './switcher.css'

// ownMotion: varianta si pohyb za kurzorem a scrollem obsluhuje sama
// (hory na plátně v TerrainRange), takže nepotřebuje proměnné --mx,
// --my a --sy na <html> – viz useMotionVars.
const VARIANTS = [
  { id: 'paper', label: 'Papír', Component: Paper },
  { id: 'trail', label: 'Trail', Component: Trail },
  { id: 'waves', label: 'Vlny', Component: Waves },
  { id: 'ridge', label: 'Hory', Component: Ridge },
  { id: 'mist', label: 'Mlha', Component: Mist },
  { id: 'cortina', label: 'Cortina', Component: Cortina, ownMotion: true },
  { id: 'cortina2', label: 'Cortina 2', Component: Cortina2 },
  { id: 'spektrum', label: 'Spektrum', Component: Spektrum, ownMotion: true },
  { id: 'posun', label: 'Posun', Component: Posun, ownMotion: true },
  {
    id: 'spektrum-posun',
    label: 'Spektrum posun',
    Component: SpektrumPosun,
    ownMotion: true,
  },
]

const STORAGE_KEY = 'portfolio-variant'

function App() {
  const [variant, setVariant] = useState(() => {
    // ?v=trail v adrese má přednost – hodí se na posílání odkazu
    const fromUrl = new URLSearchParams(window.location.search).get('v')
    if (VARIANTS.some((v) => v.id === fromUrl)) return fromUrl
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (VARIANTS.some((v) => v.id === saved)) return saved
    } catch {
      /* soukromé okno – jen použijeme výchozí */
    }
    return 'paper'
  })

  useEffect(() => {
    document.documentElement.dataset.variant = variant
    try {
      localStorage.setItem(STORAGE_KEY, variant)
    } catch {
      /* nevadí */
    }
  }, [variant])

  const active = VARIANTS.find((v) => v.id === variant)
  const Active = active.Component

  useMotionVars(!active.ownMotion)

  return (
    <>
      <div key={variant} className="variant">
        <Active />
      </div>

      <nav className="switcher" aria-label="Varianta vzhledu">
        <span className="switcher__label">Vzhled</span>
        {VARIANTS.map((v) => (
          <button
            key={v.id}
            type="button"
            className="switcher__btn"
            aria-pressed={v.id === variant}
            onClick={() => setVariant(v.id)}
          >
            {v.label}
          </button>
        ))}
      </nav>
    </>
  )
}

export default App
