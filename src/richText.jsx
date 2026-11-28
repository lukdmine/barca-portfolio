// Odkazy uvnitř odstavce. V src/content.js se píšou takhle:
//
//   'Tvořím obsah na účet [@udalostibrno](https://instagram.com/udalostibrno/).'
//
// Tedy text odkazu do hranatých závorek a adresu hned za něj do
// kulatých. Všechno ostatní zůstane obyčejným textem. Odkazy mimo web
// se otevírají v nové záložce.
const LINK = /\[([^\]]+)\]\(([^)]+)\)/g

export function richText(text) {
  if (typeof text !== 'string' || !text.includes('](')) return text

  const parts = []
  let last = 0

  for (const match of text.matchAll(LINK)) {
    const [whole, label, href] = match
    if (match.index > last) parts.push(text.slice(last, match.index))

    const external = /^https?:\/\//.test(href)
    parts.push(
      <a
        key={`${href}-${match.index}`}
        href={href}
        {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      >
        {label}
      </a>,
    )
    last = match.index + whole.length
  }

  if (last < text.length) parts.push(text.slice(last))
  return parts
}
