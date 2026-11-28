import { useRef, useState } from 'react'

// Minimalistický přehrávač: kolečko s trojúhelníkem a vlasová linka
// postupu. Žádná lišta od prohlížeče – ta je u každého jiná a v rozkliku
// nad horami by působila jako cizí těleso. Nahrávka se stahuje až při
// prvním spuštění (preload="none").
export function AudioNote({ src, label, note }) {
  const audio = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)

  const toggle = () => {
    const el = audio.current
    if (!el) return
    if (el.paused) {
      el.play()
      setPlaying(true)
    } else {
      el.pause()
      setPlaying(false)
    }
  }

  // kliknutí do linky přeskočí na dané místo
  const seek = (event) => {
    const el = audio.current
    if (!el?.duration) return
    const box = event.currentTarget.getBoundingClientRect()
    const part = (event.clientX - box.left) / box.width
    el.currentTime = Math.min(1, Math.max(0, part)) * el.duration
  }

  return (
    <div className="audionote">
      <button
        type="button"
        className="audionote__play"
        onClick={toggle}
        aria-label={playing ? `Pozastavit: ${label}` : `Přehrát: ${label}`}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          {playing ? (
            <path d="M5.5 3.5v9M10.5 3.5v9" />
          ) : (
            <path d="M5.5 3.2 12.5 8l-7 4.8z" />
          )}
        </svg>
      </button>

      <div className="audionote__body">
        <p className="audionote__label">
          {label}
          {note && <span> – {note}</span>}
        </p>

        {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
        <div className="audionote__track" onClick={seek}>
          <span
            className="audionote__fill"
            style={{ transform: `scaleX(${progress})` }}
          />
        </div>
      </div>

      <audio
        ref={audio}
        src={src}
        preload="none"
        onTimeUpdate={(e) => {
          const el = e.currentTarget
          setProgress(el.duration ? el.currentTime / el.duration : 0)
        }}
        onEnded={() => {
          setPlaying(false)
          setProgress(0)
        }}
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
      >
        <a href={src}>Stáhnout nahrávku</a>
      </audio>
    </div>
  )
}
