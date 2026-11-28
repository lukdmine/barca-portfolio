import { useEffect, useRef } from 'react'
import { sample, tone } from './terrain'
import { MistLayout } from './Mist'
import './mist.css'
import './cortina2.css'

// Cortina podruhé, klidněji: místo osmačtyřiceti pásem jen sedm a celý
// masiv drží v dolní třetině obrazu – hřeben nejvzdálenější vrstvy končí
// ve dvou třetinách výšky úvodní obrazovky, nad ním zůstane jen jméno
// a papír. Vrstvy nejsou souvislé řezy jako v první variantě, ale sedm
// samostatných pohledů do různé vzdálenosti (13 až 1,5 km od Cortiny),
// takže každá hřebenovka je čitelná sama o sobě.
const LAYERS = 7
const COLS = 220 // vzorků siluety na pás
const DEPTH_SAMPLES = 7 // vzorků do hloubky v jednom pásu
const UNITS_PER_KM = 1200 / 24 // vidět je 24 km na šířku
const TURN_DEG = 270 // za jedno odscrollované okno se pohled otočí

// Prázdný prostor nad nejvyšším hřebenem ve vlastní soustavě obrázku;
// obrázek sám sedí v dolní třetině (viz .v-cortina2 .range).
const VIEW_H = 340
const FLOOR = 470 // kam se silueta uzavírá, ať pás spolehlivě sedí na dně

const BANDS = Array.from({ length: LAYERS }, (_, i) => {
  const t = i / (LAYERS - 1) // 0 = nejdál, 1 = nejblíž
  // temeno nejvzdálenější vrstvy je u horní hrany, nejbližší nízko dole
  const peak = 12 + 250 * t ** 1.1
  const amp = 86 + 96 * t
  // perspektiva: vzdálené pásy se stahují ke středu
  const squeeze = 0.72 + 0.28 * t
  // střed a tloušťka řezu v km – vzdálené pohledy shrnou víc hloubky
  const center = 1.5 + 11.5 * (1 - t) ** 1.3
  const half = (0.9 + 1.7 * (1 - t)) / 2

  return {
    t,
    peak,
    amp,
    squeeze,
    // půl šířky záběru v km – tolik, aby pás i po stažení pokryl celou
    // šířku obrazu a ještě kousek přes okraj pro posun za kurzorem
    halfWidth: 620 / (UNITS_PER_KM * squeeze) + 0.8,
    dFar: center + half,
    dNear: center - half,
    drift: 2 + 22 * t ** 2,
    crest: tone(Math.max(0, t - 0.09)),
    base: tone(t),
  }
})

// Silueta pásu při pohledu ve směru azimutu (0 = na sever, 90 = na východ):
// pro každý sloupec záběru vezme nejvyšší bod z několika vzorků v hloubce
// pásu. Vrací hotový atribut d.
function bandPath(band, azimuth) {
  const a = (azimuth * Math.PI) / 180
  const fe = Math.sin(a)
  const fn = Math.cos(a) // dopředu
  const re = Math.cos(a)
  const rn = -Math.sin(a) // doprava
  const parts = []
  let xl = 0
  let xr = 0

  for (let c = 0; c <= COLS; c += 1) {
    const s = -band.halfWidth + (2 * band.halfWidth * c) / COLS
    let h = 0
    for (let k = 0; k < DEPTH_SAMPLES; k += 1) {
      const d = band.dNear + ((band.dFar - band.dNear) * (k + 0.5)) / DEPTH_SAMPLES
      const v = sample(s * re + d * fe, s * rn + d * fn)
      if (v > h) h = v
    }
    // údolní dna (pod ~1400 m) se srovnají, ať má hřebenovka švih
    const e = Math.max(0, (h - 0.14) / 0.86)
    const x = Math.round(600 + s * UNITS_PER_KM * band.squeeze)
    if (c === 0) xl = x
    xr = x
    parts.push(`${x} ${Math.round(band.peak + band.amp - band.amp * e)}`)
  }

  return `M${parts.join(' L')} L${xr} ${FLOOR} L${xl} ${FLOOR} Z`
}

function Cortina2Range() {
  const paths = useRef([])
  const initial = new URLSearchParams(window.location.search).get('az')
  const baseAzimuth = Number.parseFloat(initial) || 0

  useEffect(() => {
    let frame = 0
    let last = null

    const draw = () => {
      frame = 0
      const p = Math.min(1, Math.max(0, window.scrollY / window.innerHeight))
      // krok 0,5°, ať se při drobném scrollu nepřepočítává zbytečně
      const azimuth = Math.round((baseAzimuth + p * TURN_DEG) * 2) / 2
      if (azimuth === last) return
      last = azimuth
      paths.current.forEach((el, i) => {
        if (el) el.setAttribute('d', bandPath(BANDS[i], azimuth))
      })
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(draw)
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
    }
  }, [baseAzimuth])

  return (
    <svg
      className="range"
      viewBox={`0 0 1200 ${VIEW_H}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        {BANDS.map((band, i) => (
          <linearGradient
            key={band.t}
            id={`cortina2-band-${i}`}
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1={band.peak}
            x2="0"
            y2={band.peak + band.amp * 0.5}
          >
            <stop offset="0" stopColor={band.crest} />
            <stop offset="1" stopColor={band.base} />
          </linearGradient>
        ))}
      </defs>

      {BANDS.map((band, i) => (
        <path
          key={band.t}
          ref={(el) => {
            paths.current[i] = el
          }}
          className="range__band"
          d={bandPath(band, baseAzimuth)}
          fill={`url(#cortina2-band-${i})`}
          style={{
            '--speed': '0vw',
            '--drift': `${band.drift.toFixed(1)}px`,
            '--delay': `${0.25 + (LAYERS - 1 - i) * 0.08}s`,
          }}
        />
      ))}
    </svg>
  )
}

export default function Cortina2() {
  return <MistLayout className="v-cortina2" range={<Cortina2Range />} rangeNote="Dolomity, přesněji hřebeny okolo Cortiny d'Ampezzo (46,54° N, 12,14° E). Reliéf není vymyšlený – je vyřezaný z výškových dat té oblasti." />
}
