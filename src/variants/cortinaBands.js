// Geometrie pásem hor pro variantu Cortina. Schválně v samostatném
// souboru bez JSX: počítá se z něj i statický vývoz do Figmy
// (tools/figma-export.mjs), který běží mimo prohlížeč.
import { sample, tone } from './terrain.js'

export const LAYERS = 48
export const COLS = 120 // vzorků siluety na pás; obraz se stejně roztahuje do šířky
const DEPTH_SAMPLES = 3 // vzorků do hloubky v jednom pásu
const RADIUS_KM = 13 // dosah pohledu od Cortiny dopředu i dozadu
const UNITS_PER_KM = 1200 / 24 // vidět je 24 km
export const TURN_DEG = 270

// Čtyři vrstevnice se obtáhnou barvou, takže hory mluví stejnou
// čtveřicí jako nadpisy sekcí a lišta. Pásma jsou vybraná ručně:
// nejvzdálenější se ztrácejí v mlze, tak na ně barva nepatří.
// Barvy samotné jsou v cortina.css, tady se jen říká, která kde.
export const ACCENT_BANDS = { 11: 1, 21: 2, 32: 3, 42: 4 }

// Škála hor: převážně šedá, která se u nejbližších hřebenů přelévá
// do tmavě zelené. Vzdálená pásma splývají s papírem, odstíny šedi
// drží střed a zeleň přijde až dopředu, kde je hmota hory nejtmavší.
const RIDGE_RAMP = [
  [238, 238, 234],
  [212, 213, 210],
  [182, 183, 181],
  [150, 151, 149],
  [118, 120, 118],
  [86, 94, 88],
  [56, 64, 38],
  [37, 44, 23],
]

// Pásma nad zadanou barevnou škálou. crestShift říká, o kolik je
// vrchol hřebene posunutý ve škále proti patě – díky tomu zůstává
// na hřebenech opar (a v barevné variantě se tóny přelévají).
export function makeBands(ramp, crestShift = 0.1, layers = LAYERS) {
  return Array.from({ length: layers }, (_, i) => {
    const t = i / (layers - 1) // 0 = nejdál, 1 = nejblíž
    const peak = 26 + 330 * t ** 1.35
    const amp = 60 + 130 * t
    return {
      t,
      peak,
      amp,
      // perspektiva: vzdálené pásy se stahují ke středu
      squeeze: 0.75 + 0.25 * t,
      // půl šířky záběru v km – tolik, aby pás i po stažení pokryl celou
      // šířku obrazu a ještě kousek přes okraj pro posun za kurzorem
      halfWidth: 600 / (UNITS_PER_KM * (0.75 + 0.25 * t)) + 0.8,
      // hloubka pásu v km: kladná dopředu (dál od diváka)
      dFar: RADIUS_KM - (2 * RADIUS_KM * i) / layers,
      dNear: RADIUS_KM - (2 * RADIUS_KM * (i + 1)) / layers,
      drift: 2 + 26 * t ** 2,
      crest: tone(Math.max(0, t - crestShift), ramp),
      base: tone(t, ramp),
      accent: ACCENT_BANDS[i] ? `var(--acc-${ACCENT_BANDS[i]})` : null,
    }
  })
}

// pásma varianty Cortina: šedá přecházející do tmavě zelené
export const BANDS = makeBands(RIDGE_RAMP)

// Vodorovné polohy sloupců pásu v soustavě obrázku. Na směru pohledu
// nezávisí, takže si je kreslení spočítá jen jednou.
export function bandColumns(band, out = new Float32Array(COLS + 1)) {
  for (let c = 0; c <= COLS; c += 1) {
    const s = -band.halfWidth + (2 * band.halfWidth * c) / COLS
    out[c] = Math.round(600 + s * UNITS_PER_KM * band.squeeze)
  }
  return out
}

// Výšky hřebene pásu (y v soustavě obrázku) při pohledu ve směru
// azimutu (0 = na sever, 90 = na východ). offE/offN posouvají
// stanoviště po mapě (v km od Cortiny), aniž by se měnil směr pohledu –
// na tom stojí varianta Posun, kde scroll místo otáčení veze výřez
// krajinou. Zapisuje do `out`, aby se při scrollu nic nealokovalo.
export function bandRidge(band, azimuth, offE = 0, offN = 0, out = new Float32Array(COLS + 1)) {
  const a = (azimuth * Math.PI) / 180
  const fe = Math.sin(a)
  const fn = Math.cos(a) // dopředu
  const re = Math.cos(a)
  const rn = -Math.sin(a) // doprava

  for (let c = 0; c <= COLS; c += 1) {
    const s = -band.halfWidth + (2 * band.halfWidth * c) / COLS
    let h = 0
    for (let k = 0; k < DEPTH_SAMPLES; k += 1) {
      const d = band.dNear + ((band.dFar - band.dNear) * (k + 0.5)) / DEPTH_SAMPLES
      const v = sample(offE + s * re + d * fe, offN + s * rn + d * fn)
      if (v > h) h = v
    }
    out[c] = Math.round(band.peak + band.amp - band.amp * h)
  }
  return out
}

// Silueta pásu jako hotový atribut d (pro SVG – značky pod nadpisy
// a vývoz do Figmy). Hory v záhlaví kreslí TerrainRange na plátno
// přímo z bandColumns a bandRidge.
export function bandPath(band, azimuth, offE = 0, offN = 0) {
  const xs = bandColumns(band)
  const ys = bandRidge(band, azimuth, offE, offN)
  const parts = []
  for (let c = 0; c <= COLS; c += 1) parts.push(`${xs[c]} ${ys[c]}`)

  return `M${parts.join(' L')} L${xs[COLS]} 700 L${xs[0]} 700 Z`
}
