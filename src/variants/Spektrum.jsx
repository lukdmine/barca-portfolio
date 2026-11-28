import { SPECTRUM_BANDS } from './spektrumBands'
import { TerrainRange } from './TerrainRange'
import { MistLayout } from './Mist'
import './mist.css'
import './cortina.css'
import './spektrum.css'

// Stejný reliéf Dolomit jako v Cortině, jen obarvený – viz
// spektrumBands.js. Scroll otáčí pohledem stejně jako v Cortině.
export default function Spektrum() {
  return (
    <MistLayout
      className="v-cortina v-spektrum"
      accents
      range={<TerrainRange bands={SPECTRUM_BANDS} fadeTo={0.52} />}
      rangeNote="Pořád Dolomity u Cortiny d'Ampezzo – stejná výšková data jako ve variantě Cortina, jen obarvená. Barvy jsou moje, hřebeny ne."
    />
  )
}
