import { RIDGE_MARKS, VIEW_H, VIEW_W } from './ridgeMarks'

// Hřeben pod nadpisem sekce – úsek skutečné vrstevnice z téže mapy,
// ze které se kreslí hory nahoře. `tone` (1–4) vybírá výřez, takže
// každá sekce má svůj kopec. Barvu bere z --tone, stejně jako vlnka.
export function RidgeMark({ tone = 1 }) {
  const d = RIDGE_MARKS[(tone - 1) % RIDGE_MARKS.length]

  return (
    <svg
      className="squiggle squiggle--ridge"
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      fill="none"
      aria-hidden="true"
    >
      <path d={d} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
