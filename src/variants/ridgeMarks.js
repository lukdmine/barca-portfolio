// Značka pod nadpisem sekce: skutečný úsek hřebene, vyřezaný ze stejných
// výškových dat jako animace nahoře. Každá sekce dostane jiný výřez, aby
// to nebyly čtyři kopie téhož kopce.
import { BANDS, bandPath } from './cortinaBands.js'

const VIEW_W = 120
const VIEW_H = 24
const TOP = 3 // kam sahá nejvyšší vrchol
const BOTTOM = 21 // kam klesne nejhlubší sedlo

// Pásmo zhruba v polovině hloubky: dost členité, ale ne rozeklané.
const BAND = BANDS[Math.floor(BANDS.length * 0.7)]

// body siluety bez dvou koncových, kterými se cesta uzavírá pod obraz
function ridgePoints(azimuth) {
  const n = bandPath(BAND, azimuth).match(/-?\d+(?:\.\d+)?/g).map(Number)
  const pts = []
  for (let i = 0; i < n.length - 4; i += 2) pts.push([n[i], n[i + 1]])
  return pts
}

function markPath(azimuth, from, count) {
  const all = ridgePoints(azimuth)
  const cut = all.slice(from, from + count).filter((_, i) => i % 2 === 0)

  const xs = cut.map((p) => p[0])
  const ys = cut.map((p) => p[1])
  const x0 = Math.min(...xs)
  const xSpan = Math.max(...xs) - x0 || 1
  const y0 = Math.min(...ys)
  const ySpan = Math.max(...ys) - y0 || 1

  return cut
    .map(([x, y], i) => {
      const sx = ((x - x0) / xSpan) * VIEW_W
      const sy = TOP + ((y - y0) / ySpan) * (BOTTOM - TOP)
      return `${i === 0 ? 'M' : 'L'}${sx.toFixed(1)} ${sy.toFixed(1)}`
    })
    .join(' ')
}

// čtyři výřezy – jiný směr pohledu i jiné místo na hřebeni
export const RIDGE_MARKS = [
  markPath(0, 20, 64),
  markPath(90, 70, 64),
  markPath(200, 40, 64),
  markPath(300, 100, 64),
]

export { VIEW_W, VIEW_H }
