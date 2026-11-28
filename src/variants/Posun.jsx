import { BANDS } from './cortinaBands'
import { TerrainRange } from './TerrainRange'
import { MistLayout } from './Mist'
import './mist.css'
import './cortina.css'

// Stejné hory i vzhled jako Cortina. Liší se jen tím, co dělá scroll:
// místo otáčení pohledu veze stanoviště po mapě dopředu, takže se
// posouvá vybraný výřez krajiny a hřebeny jdou proti divákovi.
export default function Posun() {
  return (
    <MistLayout
      className="v-cortina v-posun"
      accents
      range={<TerrainRange bands={BANDS} motion="pan" />}
      rangeNote="Dolomity u Cortiny d'Ampezzo, stejná výšková data jako v Cortině. Tady se ale při scrollu nemění směr pohledu – jede se krajinou dopředu."
    />
  )
}
