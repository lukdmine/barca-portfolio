import { useEffect } from 'react'

// Tlumená poloha kurzoru v rozsahu -1 až 1, sdílená celou stránkou.
// Kurzor se sleduje jen jednou; kdo polohu potřebuje, přihlásí se přes
// followPointer a dostane ji při každém kroku dojezdu.
const target = { x: 0, y: 0 }
const eased = { x: 0, y: 0 }
const followers = new Set()
let frame = 0

function tick() {
  eased.x += (target.x - eased.x) * 0.07
  eased.y += (target.y - eased.y) * 0.07
  followers.forEach((follow) => follow(eased.x, eased.y))

  const settled =
    Math.abs(target.x - eased.x) < 0.0015 && Math.abs(target.y - eased.y) < 0.0015
  frame = settled ? 0 : requestAnimationFrame(tick)
}

function onMove(event) {
  target.x = (event.clientX / window.innerWidth) * 2 - 1
  target.y = (event.clientY / window.innerHeight) * 2 - 1
  if (!frame) frame = requestAnimationFrame(tick)
}

// Zavolá `follow(x, y)` hned a pak při každé změně tlumené polohy.
// Vrací funkci, která odběr zruší. Při „omezit pohyb“ zůstane u nuly.
export function followPointer(follow) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    follow(0, 0)
    return () => {}
  }

  if (!followers.size) {
    window.addEventListener('pointermove', onMove, { passive: true })
  }
  followers.add(follow)
  follow(eased.x, eased.y)

  return () => {
    followers.delete(follow)
    if (followers.size) return
    window.removeEventListener('pointermove', onMove)
    cancelAnimationFrame(frame)
    frame = 0
  }
}

// Polohu kurzoru a scrollu přepisuje do CSS proměnných na <html>:
//   --mx, --my  poloha kurzoru v rozsahu -1 až 1 (tlumeně dojíždí)
//   --sy        odscrollovaná výška v pixelech (bez jednotky)
// Varianty si z nich v CSS počítají posuny. Při „omezit pohyb“ se nespustí.
//
// Změna proměnné na <html> ale nutí prohlížeč přepočítat styly celé
// stránky, a to při každém pohybu myši i kroku scrollu. Varianty, které
// si pohyb obsluhují samy (hory z výškových dat), proto předají
// `enabled = false` a na <html> se pak nesahá vůbec.
export function useMotionVars(enabled = true) {
  useEffect(() => {
    if (!enabled) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const root = document.documentElement

    const unfollow = followPointer((x, y) => {
      root.style.setProperty('--mx', x.toFixed(4))
      root.style.setProperty('--my', y.toFixed(4))
    })

    const onScroll = () => {
      root.style.setProperty('--sy', String(Math.round(window.scrollY)))
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      unfollow()
      window.removeEventListener('scroll', onScroll)
      root.style.removeProperty('--mx')
      root.style.removeProperty('--my')
      root.style.removeProperty('--sy')
    }
  }, [enabled])
}
