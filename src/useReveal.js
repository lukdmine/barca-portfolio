import { useEffect } from 'react'

// Sekce označené data-reveal se při doscrollování jednou jemně objeví.
// Vzhled je v index.css; tady jen přidáváme třídu, když prvek vjede do okna.
export function useReveal() {
  useEffect(() => {
    const items = document.querySelectorAll('[data-reveal]')
    if (!items.length) return

    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-in'))
      return
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in')
            io.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    )

    items.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}
