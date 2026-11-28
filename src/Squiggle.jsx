// Krátká vlnka pod nadpisem sekce – při odkrytí se sama „nakreslí“.
// Barvu bere z --tone, takže si ji každá varianta ladí po svém.
export function Squiggle() {
  return (
    <svg className="squiggle" viewBox="0 0 120 24" fill="none" aria-hidden="true">
      <path
        d="M6 12 Q 19.5 0 33 12 T 60 12 T 87 12 T 114 12"
        stroke="currentColor"
        strokeWidth="9"
        strokeLinecap="round"
      />
    </svg>
  )
}
