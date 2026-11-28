import { useEffect } from 'react'

// Na prvek nastaví proměnnou --p podle toho, kde je zrovna v okně:
//   0 = právě přijíždí zespodu, 1 = vyjíždí horem.
// Na rozdíl od absolutního scrollu tak efekt probíhá přesně po dobu,
// kdy je prvek vidět. Při „omezit pohyb“ se nespustí.
//
// S { fromTop: true } je --p místo toho podíl odscrollované výšky okna
// (0 na začátku stránky, 1 po jednom okně). Hodí se pro prvek nahoře,
// který má být při načtení v klidové, zarovnané poloze.
export function useViewProgress(ref, { fromTop = false } = {}) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0

    const update = () => {
      frame = 0
      let p
      if (fromTop) {
        p = window.scrollY / window.innerHeight
      } else {
        const rect = el.getBoundingClientRect()
        const span = window.innerHeight + rect.height
        p = span > 0 ? 1 - (rect.top + rect.height) / span : 0
      }
      el.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(4))
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })

    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
    }
  }, [ref, fromTop])
}
