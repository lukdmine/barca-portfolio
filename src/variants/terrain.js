// Sdílený reliéf okolí Cortiny d'Ampezzo a paleta hřebenů. Rastr se
// dekóduje jednou pro všechny varianty, které z něj řežou pásy hor.
import terrain from '../data/cortina.json' with { type: 'json' }

const { w: GW, h: GH, kmPerPx, cx, cy } = terrain
const grid = Uint8Array.from(atob(terrain.data), (c) => c.charCodeAt(0))

// výška 0–1 v bodě (e, n) v km od Cortiny; mimo mapu je rovina
export function sample(e, n) {
  const x = cx + e / kmPerPx
  const y = cy - n / kmPerPx
  if (x < 0 || y < 0 || x >= GW - 1 || y >= GH - 1) return 0
  const x0 = x | 0
  const y0 = y | 0
  const fx = x - x0
  const fy = y - y0
  const i = y0 * GW + x0
  const top = grid[i] * (1 - fx) + grid[i + 1] * fx
  const bottom = grid[i + GW] * (1 - fx) + grid[i + GW + 1] * fx
  return (top * (1 - fy) + bottom * fy) / 255
}

// Škála vytažená z fotky: tmavá olivovo-zlatá, na světlém konci
// prodloužená, aby nejvzdálenější hřebeny splynuly s papírem.
const RAMP = [
  [238, 233, 219],
  [208, 200, 172],
  [156, 149, 96],
  [107, 104, 57],
  [75, 78, 47],
  [61, 56, 39],
  [28, 24, 13],
  [10, 9, 4],
]

// Druhý parametr dovolí variantě dodat vlastní škálu (viz Cortina,
// která jede v černo-zelené); bez něj se použije ta olivová z fotky.
export function tone(t, ramp = RAMP) {
  const x = Math.min(0.9999, t ** 0.9) * (ramp.length - 1)
  const i = Math.floor(x)
  const f = x - i
  const [r, g, b] = ramp[i].map((from, k) =>
    Math.round(from + (ramp[i + 1][k] - from) * f),
  )
  return `rgb(${r} ${g} ${b})`
}
