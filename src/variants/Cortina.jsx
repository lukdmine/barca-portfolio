import { BANDS } from './cortinaBands'
import { TerrainRange } from './TerrainRange'
import { MistLayout } from './Mist'
import './mist.css'
import './cortina.css'

// Skutečný reliéf: okolí Cortiny d'Ampezzo z výškových dlaždic Terrarium
// (z12), zmenšené na rastr 320 × 200 po ~170 m. Rastr se do prohlížeče
// posílá celý a pásy hor se z něj řežou až za běhu – díky tomu se dá
// při scrollu otáčet směr pohledu. Hory samotné kreslí TerrainRange,
// barvy a geometrii pásem dodává cortinaBands.js.
export default function Cortina() {
  return (
    <MistLayout
      className="v-cortina"
      accents
      range={<TerrainRange bands={BANDS} />}
      rangeNote="Dolomity, přesněji hřebeny okolo Cortiny d'Ampezzo (46,54° N, 12,14° E). Reliéf není vymyšlený – je vyřezaný z výškových dat té oblasti."
    />
  )
}
