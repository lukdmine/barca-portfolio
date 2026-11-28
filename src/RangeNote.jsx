import { useState } from 'react'
import { dolomity } from './content'
import { AudioNote } from './AudioNote'

// Tlačítko v pravém dolním rohu grafiky hor. Po kliknutí ukáže odpověď
// nad sebou; text si dodává každá varianta sama, protože ne všude jsou
// hory podle skutečné mapy. Styly jsou v index.css.
export function RangeNote({ children }) {
  const [open, setOpen] = useState(false)

  if (!children) return null

  return (
    <div className="rangenote">
      {open && (
        <div className="rangenote__answer">
          <p>{children}</p>

          {dolomity.audio && (
            <AudioNote
              src={dolomity.audio.src}
              label={dolomity.audio.label}
              note={dolomity.audio.note}
            />
          )}

          <a className="rangenote__link" href={dolomity.href}>
            {dolomity.linkLabel} <span aria-hidden="true">→</span>
          </a>
        </div>
      )}

      <button
        type="button"
        className="rangenote__btn"
        aria-expanded={open}
        onClick={() => setOpen((wasOpen) => !wasOpen)}
      >
        Jak toto pohoří souvisí se mnou?
      </button>
    </div>
  )
}
