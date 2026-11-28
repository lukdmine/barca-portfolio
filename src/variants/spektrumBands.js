// Barevná pásma pro varianty Spektrum. Schválně mimo komponentu, aby
// je mohly sdílet obě – ta s otáčením i ta s posunem – a barvy se
// nemohly rozejít.
import { makeBands } from './cortinaBands.js'

// Škála jde od papíru přes fialovou, růžovou a okrovou k olivové
// zeleni, tedy přes tu samou čtveřici, kterou mají vlnky a záložky
// v liště. Hloubka se tu nedělá světlostí, ale barvou: dálka je
// fialová, předek zelený. Okr i zeleň jsou vzorkované z portrétu.
const SPECTRUM_RAMP = [
  [243, 240, 230], // splývá s papírem
  [205, 193, 243],
  [107, 75, 232], // fialová
  [255, 133, 172], // růžová
  [192, 162, 74], // okr – teplé tóny z fotky
  [139, 146, 93], // olivová zeleň listí z fotky
  [72, 78, 38], // nejbližší hřebeny, aby předek držel
]

// Menší posun hřebene ve škále: tóny se přelévají jemně, ne po skocích.
// Pásem je víc než v Cortině (56 proti 48), aby se vrstvy rozmělnily
// a barva přecházela plynuleji. Barevné vrstevnice tu nejsou –
// barvu už nese celé pohoří.
export const SPECTRUM_BANDS = makeBands(SPECTRUM_RAMP, 0.06, 56).map(
  (band) => ({ ...band, accent: null }),
)
