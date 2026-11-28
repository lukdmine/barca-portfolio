import { useLayoutEffect, useRef } from 'react'
import { followPointer } from '../useMotionVars'
import { COLS, TURN_DEG, bandColumns, bandRidge } from './cortinaBands'

// Kreslí pásma hor a při scrollu jimi otáčí. Barvy si nese každé pásmo
// samo (viz makeBands v cortinaBands.js), takže stejná komponenta
// obslouží šedozelenou Cortinu i barevné Spektrum.
//
// Kreslí se na plátno (canvas), ne do SVG. Vzhled je stejný – tytéž
// siluety, přechody i mlha nahoře – jen to prohlížeč stojí zlomek práce:
//   · Z pásma se vybarví jen proužek, který je opravdu vidět. V SVG se
//     každé z padesáti pásem malovalo celé až po spodní okraj, takže se
//     skoro každý pixel přemaloval mnohokrát a zbytečně.
//   · Posun za kurzorem se počítá tady, ne v CSS přes proměnné na <html>,
//     které při každém pohybu myši nutily přepočítat styly celé stránky.
//   · Když hory nejsou vidět, nekreslí se vůbec.

// Vzdálenost, kterou výřez urazí po mapě za jedno odscrollované okno.
// Jedenáct kilometrů je tak akorát, aby se za jednu obrazovku scrollu
// vyměnila skoro celá krajina – rychlost pak odpovídá scrollování
// stránkou. Mapa (53 × 53 km kolem Cortiny) má od středu 29 km na
// sever a 24 km na jih, záběr sahá 13 km do hloubky, takže při
// jedenácti se kraj ještě nedotkne okraje dat.
const PAN_KM = 11

// Soustava, ve které jsou pásma spočítaná (dřív viewBox 0 0 1200 600).
// Plátno se do ní roztahuje nezávisle na šířku i na výšku; jen na
// telefonu se šířka dál nezužuje a ukáže se výřez – viz fit().
const VIEW_W = 1200
const VIEW_H = 600
const FLOOR = 700 // kam se pásma uzavírají – bezpečně pod spodní hranou
const POINTS = COLS + 1 // bodů siluety na pásmo

// Zakrývání se počítá po svislých sloupcích obrázku: kde bližší pásma
// zakryjí všechno pod určitou výškou, vzdálenější pásmo tam končí.
const CELLS = 120
const CELL_W = VIEW_W / CELLS
// O tolik pixelů zajede proužek pod pásma před sebou, aby se vyhlazené
// hrany nikde nerozešly a neprosvítl mezi nimi papír.
const OVERLAP_PX = 3

// Barvy zapsané jako var(--něco) si plátno neumí přečíst samo.
function cssColor(style, value) {
  const name = /^var\((--[^,)\s]+)\)$/.exec(value)
  return name ? style.getPropertyValue(name[1]).trim() : value
}

// Průhledná verze barvy pro přechod, kterým se hory vytrácejí do papíru.
function fadeStops(ctx, color) {
  ctx.fillStyle = '#000'
  ctx.fillStyle = color || '#000'
  const hex = ctx.fillStyle // plátno vrací neprůhlednou barvu jako #rrggbb
  const rgb = hex.startsWith('#')
    ? [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16))
    : hex.match(/[\d.]+/g).slice(0, 3)
  return [`rgb(${rgb.join(' ')})`, `rgb(${rgb.join(' ')} / 0)`]
}

function createRange(canvas, bands, { panning, baseAzimuth, fadeTo }) {
  const ctx = canvas.getContext('2d')
  const count = bands.length
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // siluety: x se nemění, y se přepočítá s každou změnou pohledu
  const xs = new Float32Array(count * POINTS)
  const ys = new Float32Array(count * POINTS)
  const ridges = bands.map((band, i) => {
    bandColumns(band, xs.subarray(i * POINTS, (i + 1) * POINTS))
    return ys.subarray(i * POINTS, (i + 1) * POINTS)
  })
  // o kolik pásmo uhne za kurzorem; bližší víc, tím vzniká hloubka
  const drifts = bands.map((band) => Number(band.drift.toFixed(1)))

  // zakrývání – pracovní pole, ať se při kreslení nic nealokuje
  const edge = new Float32Array(CELLS + 1) // výška hřebene na hranách sloupců
  const lo = new Float32Array(CELLS) // nejvyšší bod hřebene ve sloupci
  const hi = new Float32Array(CELLS) // nejnižší bod hřebene ve sloupci
  const cover = new Float32Array(CELLS) // odkud dolů kryjí bližší pásma
  const floors = new Float32Array(count * (CELLS + 1)) // spodní hrany proužků
  const shown = new Uint8Array(count)

  let fills = []
  let lines = []
  let fade = null
  let ratio = 1 // pixelů obrazovky na jeden pixel stránky
  // převod ze soustavy obrázku na pixely plátna: měřítko a posun
  let sx = 1
  let sy = 1
  let ox = 0
  let oy = 0

  let viewKey = null
  let mx = 0
  let seen = true
  let dirty = true
  let frame = 0

  // --- geometrie -------------------------------------------------------

  // směr pohledu (nebo poloha na mapě) podle toho, kolik je odscrollováno
  const look = () => {
    const p = still ? 0 : Math.min(1, Math.max(0, window.scrollY / window.innerHeight))
    // zaokrouhlení, ať se při drobném scrollu nepřekresluje zbytečně:
    // stupeň při otáčení, 50 m při posunu
    const azimuth = panning ? baseAzimuth : Math.round(baseAzimuth + p * TURN_DEG)
    // při posunu se začíná vepředu a scrollem se couvá dozadu –
    // krajina pod divákem ujíždí, jako když se posouvá mapa
    const offN = panning ? Math.round((PAN_KM - 2 * PAN_KM * p) * 20) / 20 : 0
    const key = panning ? offN : azimuth
    if (key === viewKey) return
    viewKey = key
    for (let i = 0; i < count; i += 1) bandRidge(bands[i], azimuth, 0, offN, ridges[i])
    dirty = true
  }

  // výška hřebene pásma v bodě x; k je úsek siluety, do kterého x padne
  const ridgeAt = (o, k, dx, x) => {
    if (k >= COLS) return ys[o + COLS]
    const x0 = xs[o + k] + dx
    const t = (x - x0) / (xs[o + k + 1] + dx - x0)
    const y0 = ys[o + k]
    return y0 + (ys[o + k + 1] - y0) * (t < 0 ? 0 : t > 1 ? 1 : t)
  }

  // Projde pásma odpředu dozadu a každému určí, kam až je ho potřeba
  // vybarvit. `cover` drží pro každý sloupec výšku, od které dolů už
  // všechno zakrývá některé bližší pásmo – a to jedno pásmo samo, i přes
  // sousední sloupce, aby pixel na hraně proužku ležel vždy celý pod ním.
  const occlude = (pad) => {
    cover.fill(Infinity)

    for (let i = count - 1; i >= 0; i -= 1) {
      const o = i * POINTS
      const dx = -mx * drifts[i]

      // rozsah výšek hřebene v každém sloupci
      let k = 0
      while (k < COLS && xs[o + k + 1] + dx <= 0) k += 1
      edge[0] = ridgeAt(o, k, dx, 0)
      for (let g = 0; g < CELLS; g += 1) {
        const right = (g + 1) * CELL_W
        let min = edge[g]
        let max = min
        while (k < COLS && xs[o + k + 1] + dx < right) {
          k += 1
          const y = ys[o + k]
          if (y < min) min = y
          else if (y > max) max = y
        }
        const y = ridgeAt(o, k, dx, right)
        edge[g + 1] = y
        lo[g] = y < min ? y : min
        hi[g] = y > max ? y : max
      }

      // vykukuje pásmo někde nad ta před sebou?
      let visible = false
      for (let g = 0; g < CELLS; g += 1) {
        if (lo[g] < cover[g] + pad) {
          visible = true
          break
        }
      }
      shown[i] = visible ? 1 : 0

      if (visible) {
        const f = i * (CELLS + 1)
        for (let b = 0; b <= CELLS; b += 1) {
          const left = cover[b > 0 ? b - 1 : 0]
          const right = cover[b < CELLS ? b : CELLS - 1]
          let y = (left > right ? left : right) + pad
          if (y > FLOOR) y = FLOOR
          // kde je pásmo schované celé, proužek se stáhne do nuly
          floors[f + b] = y < edge[b] ? edge[b] : y
        }
      }

      // a teď samo kryje pásma za sebou
      for (let g = 0; g < CELLS; g += 1) {
        let y = hi[g]
        if (g > 0 && hi[g - 1] > y) y = hi[g - 1]
        if (g < CELLS - 1 && hi[g + 1] > y) y = hi[g + 1]
        if (y < cover[g]) cover[g] = y
      }
    }
  }

  // --- kreslení --------------------------------------------------------

  const ridgeLine = (o, dx) => {
    ctx.moveTo(xs[o] + dx, ys[o])
    for (let c = 1; c <= COLS; c += 1) ctx.lineTo(xs[o + c] + dx, ys[o + c])
  }

  const paint = () => {
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.setTransform(sx, 0, 0, sy, ox, oy)

    for (let i = 0; i < count; i += 1) {
      if (!shown[i]) continue
      const o = i * POINTS
      const f = i * (CELLS + 1)
      const dx = -mx * drifts[i]

      // nahoře hřeben, dole hrana, pod kterou už kryjí bližší pásma
      ctx.beginPath()
      ridgeLine(o, dx)
      ctx.lineTo(xs[o + COLS] + dx, floors[f + CELLS])
      for (let b = CELLS; b >= 0; b -= 1) ctx.lineTo(b * CELL_W, floors[f + b])
      ctx.lineTo(xs[o] + dx, floors[f])
      ctx.closePath()
      ctx.fillStyle = fills[i]
      ctx.fill()

      // Barevná vrstevnice jen obtahuje hřeben. Šířku má stálou
      // v pixelech stránky, i když se obrázek roztahuje – proto se
      // cesta složí v soustavě obrázku a obtáhne až po návratu z ní.
      const line = lines[i]
      if (line) {
        ctx.beginPath()
        ridgeLine(o, dx)
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
        ctx.globalAlpha = line.opacity
        ctx.strokeStyle = line.color
        ctx.stroke()
        ctx.globalAlpha = 1
        ctx.setTransform(sx, 0, 0, sy, ox, oy)
      }
    }

    // Horní okraj se vytrácí do papíru: přes hory se položí papírová
    // barva, která směrem dolů průhlední.
    ctx.fillStyle = fade
    ctx.fillRect(0, 0, VIEW_W, VIEW_H * fadeTo)
  }

  const render = () => {
    if (!dirty || !seen) return
    dirty = false
    occlude((OVERLAP_PX * ratio) / sy)
    paint()
  }

  // Plátno má přesně tolik pixelů, kolik jich zabírá na obrazovce, takže
  // je stejně ostré jako vektor. Rozměr prvku ale nemusí vyjít na celé
  // pixely (70 % výšky okna) – prohlížeč pak plátno usadí na nejbližší
  // celé a kresba se o ten zlomek pixelu posune a natáhne, aby hřebeny
  // seděly tam, kde by je nakreslilo SVG. Po změně velikosti je plátno
  // prázdné a jeho nastavení ve výchozím stavu – obojí se tu obnoví.
  const fit = () => {
    const box = canvas.getBoundingClientRect()
    ratio = window.devicePixelRatio || 1
    const left = (box.left + window.scrollX) * ratio
    const top = (box.top + window.scrollY) * ratio
    const x0 = Math.round(left)
    const y0 = Math.round(top)
    const width = Math.max(1, Math.round(left + box.width * ratio) - x0)
    const height = Math.max(1, Math.round(top + box.height * ratio) - y0)
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    const span = box.width * ratio || width
    sx = span / VIEW_W
    sy = (box.height * ratio || height) / VIEW_H
    ox = left - x0
    oy = top - y0
    dirty = true

    const style = getComputedStyle(canvas)

    // Na úzkém a vysokém okně (telefon) by se celá šířka krajiny smáčkla
    // do pár centimetrů a z hor by zbyly jehly. CSS proto může přes
    // --range-stretch říct, kolikrát nejmíň má být vodorovné měřítko
    // proti svislému; když by vyšlo menší, krajina se nezužuje dál a ukáže
    // se z ní jen prostřední výřez, kraje zůstanou za okrajem plátna.
    const least = sy * (Number.parseFloat(style.getPropertyValue('--range-stretch')) || 0)
    if (least > sx) {
      sx = least
      ox += (span - VIEW_W * sx) / 2
    }
    fills = bands.map((band) => {
      const fill = ctx.createLinearGradient(0, band.peak, 0, band.peak + band.amp * 0.32)
      fill.addColorStop(0, band.crest)
      fill.addColorStop(1, band.base)
      return fill
    })
    lines = bands.map(
      (band) =>
        band.accent && {
          color: cssColor(style, band.accent),
          opacity: Number((0.4 + 0.45 * band.t).toFixed(2)),
        },
    )
    const [solid, clear] = fadeStops(ctx, style.getPropertyValue('--paper').trim())
    fade = ctx.createLinearGradient(0, 0, 0, VIEW_H)
    fade.addColorStop(0, solid)
    fade.addColorStop(fadeTo, clear)
    ctx.lineWidth = 1.5
    ctx.lineJoin = 'round'
  }

  // --- kdy překreslit --------------------------------------------------

  const draw = () => {
    frame = 0
    look()
    render()
  }
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  const resized = () => {
    fit()
    look()
    render()
  }

  fit()
  look()

  // posun za kurzorem; první zavolání přijde hned a hory rovnou nakreslí
  const unfollow = followPointer((x) => {
    const next = Math.round(x * 1e4) / 1e4
    if (next !== mx) dirty = true
    mx = next
    render()
  })

  const sizes = new ResizeObserver(resized)
  sizes.observe(canvas)

  // mimo obrazovku se nekreslí; dožene se to, jakmile se hory blíží zpět
  const sight = new IntersectionObserver(
    ([entry]) => {
      seen = entry.isIntersecting
      render()
    },
    { rootMargin: '25% 0px' },
  )
  sight.observe(canvas)

  window.addEventListener('resize', resized, { passive: true })
  if (!still) window.addEventListener('scroll', schedule, { passive: true })

  return () => {
    unfollow()
    sizes.disconnect()
    sight.disconnect()
    window.removeEventListener('resize', resized)
    window.removeEventListener('scroll', schedule)
    cancelAnimationFrame(frame)
  }
}

// motion='rotate' otáčí směr pohledu (Cortina, Spektrum),
// motion='pan' nechá směr být a veze stanoviště po mapě dozadu,
// takže výřez krajiny ujíždí jako při posouvání mapy (varianta Posun).
// fadeTo říká, v jaké části výšky obrázku končí přechod do papíru.
export function TerrainRange({ bands, motion = 'rotate', fadeTo = 0.35 }) {
  const canvas = useRef(null)
  const initial = new URLSearchParams(window.location.search).get('az')
  const baseAzimuth = Number.parseFloat(initial) || 0
  const panning = motion === 'pan'

  // před prvním vykreslením stránky, ať hory neproblikne prázdné plátno
  useLayoutEffect(
    () => createRange(canvas.current, bands, { panning, baseAzimuth, fadeTo }),
    [bands, panning, baseAzimuth, fadeTo],
  )

  return <canvas ref={canvas} className="range range--terrain" aria-hidden="true" />
}
