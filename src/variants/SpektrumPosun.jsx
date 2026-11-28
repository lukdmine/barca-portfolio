import { SPECTRUM_BANDS } from './spektrumBands'
import { TerrainRange } from './TerrainRange'
import { MistLayout } from './Mist'
import './mist.css'
import './cortina.css'
import './spektrum.css'

// Barvy ze Spektra a pohyb z Posunu: scroll nemění směr pohledu,
// ale veze stanoviště po mapě, takže výřez krajiny ujíždí.
export default function SpektrumPosun() {
  return (
    <MistLayout
      className="v-cortina v-spektrum v-posun"
      accents
      range={<TerrainRange bands={SPECTRUM_BANDS} motion="pan" fadeTo={0.52} />}
      rangeNote="Dolomity u Cortiny d'Ampezzo, obarvené. Při scrollu se nemění směr pohledu – jede se krajinou, jako když se posouvá mapa."
    />
  )
}
