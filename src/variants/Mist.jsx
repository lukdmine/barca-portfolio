import { useEffect, useRef, useState } from 'react'
import portrait900 from '../assets/portrait-900.jpg'
import portrait1600 from '../assets/portrait-1600.jpg'
import { content } from '../content'
import { richText } from '../richText'
import { RangeNote } from '../RangeNote'
import { Courses } from '../Courses'
import { RidgeMark } from './RidgeMark'
import { useReveal } from '../useReveal'
import { useViewProgress } from '../useViewProgress'
import { followPointer } from '../useMotionVars'
import './mist.css'

// Třicet pásem hor mizejících do mlhy. Všechno se odvozuje z jediné
// hodnoty t (0 = nejvzdálenější, 1 = nejbližší): výška vrcholu, hloubka
// sedla, rozteč, odstín i rychlost posunu. Sousední pásma tak na sebe
// výškou navazují a dohromady tvoří jeden masiv ustupující do dálky.
const LAYERS = 30

// Škála vytažená přímo z fotky: tmavá olivovo-zlatá (odstín kolem 50°,
// nejsvětlejší tón #82793c, střed #3d3827, stíny skoro černé). Na světlém
// konci je prodloužená, aby nejvzdálenější hřebeny splynuly s papírem.
const RAMP = [
  [238, 233, 219],
  [208, 200, 172],
  [156, 149, 96],
  [107, 104, 57],
  [75, 78, 47],
  [61, 56, 39],
  [28, 24, 13],
  [10, 9, 4],
]

function tone(t) {
  const x = Math.min(0.9999, t ** 0.9) * (RAMP.length - 1)
  const i = Math.floor(x)
  const f = x - i
  const [r, g, b] = RAMP[i].map((from, k) =>
    Math.round(from + (RAMP[i + 1][k] - from) * f),
  )

  return `rgb(${r} ${g} ${b})`
}

function lcg(seed) {
  let state = seed
  return () => {
    state = (state * 16807) % 2147483647
    return state / 2147483647
  }
}

const bandNoise = lcg(7)

const RANGE = Array.from({ length: LAYERS }, (_, i) => {
  const t = i / (LAYERS - 1)
  // pásma nejsou rozestoupená pravidelně – základna i rozpětí kolísají
  const peak = 26 + 330 * t ** 1.35 + (bandNoise() - 0.5) * 14
  const amp = (60 + 130 * t) * (0.85 + bandNoise() * 0.3)
  // nejbližší pásmo ujede 200 vw, nejvzdálenější sotva půl
  const speed = 0.5 + 199.5 * t ** 2.4

  return {
    t,
    peak,
    valley: peak + amp,
    speed,
    drift: 2 + 70 * t ** 2,
    // silueta sahá až za místo, kam pásmo při scrollu dojede (1 vw = 12
    // jednotek), takže se nikdy neukáže její konec
    right: 1300 + speed * 12 + 220,
    // Sousední pásma se v třicetistupňové škále liší jen o pár procent
    // jasu, takže hrana mezi nimi sama o sobě zanikne. Každé pásmo proto
    // dostane úzké světlé temeno – pruh o čtyři stupně škály světlejší,
    // který hned pod hřebenem přejde do vlastního tónu pásma. Hřebenovka
    // je díky tomu jasně čitelná a celkový přechod do dálky zůstane.
    crest: tone(Math.max(0, t - 0.1)),
    base: tone(t),
  }
})

// Krajina je jeden reliéf a každé pásmo je jeho řez v jiné hloubce t
// (0 = nejdál, 1 = nejblíž). Hřebeny jsou „páteře“, které reliéfem
// procházejí napříč hloubkou: v každém řezu vytvoří štít, jehož svahy
// navazují na svahy téhož hřebene v sousedních řezech. Oko je pak čte
// jako jednu linii ubíhající od nás dozadu.
//
// Páteř má polohu vpředu (x0), odklon do strany směrem do dálky (drift),
// úsek hloubky, na kterém existuje (far–near, s náběhem a doběhem),
// sílu a dva různé sklony svahů. Podloží tvoří nízké, široké páteře přes
// celou hloubku, aby mezi hřebeny nezůstala rovná pláň.
const SPINES = (() => {
  const rnd = lcg(29)
  const spines = []

  // Hlavní hřebeny mají různou délku: každý třetí je páteř přes celou
  // hloubku, ostatní v ní vznikají a zase zanikají. Řezy se tak liší –
  // v každém pásmu vystupují jiné štíty, ale sousední řezy sdílejí většinu.
  // Hřebeny jsou nahuštěné a hodně různé: každý čtvrtý je dlouhá páteř,
  // ostatní krátké až středně dlouhé; odklon do strany je velký a část
  // hřebenů se navíc v hloubce zatáčí (bend). Síla, sklony i tvar
  // náběhu (shape) se liší kus od kusu, aby žádné dva nevypadaly stejně.
  let n = 0
  for (let x = -500; x < 4400; x += 125 + rnd() * 70) {
    const long = n % 4 === 0
    const near = long ? 1.05 + rnd() * 0.25 : 0.3 + rnd() * 0.9
    const far = long ? -0.25 : Math.max(-0.3, near - (0.18 + rnd() * 0.6))
    spines.push({
      x0: x + rnd() * 100,
      drift: (rnd() - 0.5) * 1300,
      bend: (rnd() - 0.5) * 700,
      near,
      far,
      strength: (long ? 0.6 : 0.35) + rnd() * 0.55,
      shape: 0.4 + rnd() * 0.8,
      wl: 100 + rnd() * 320,
      wr: 100 + rnd() * 320,
    })
    n += 1
  }

  for (let x = -550; x < 4500; x += 260 + rnd() * 140) {
    spines.push({
      x0: x,
      drift: (rnd() - 0.5) * 500,
      bend: (rnd() - 0.5) * 300,
      near: 1.3,
      far: -0.3,
      strength: 0.08 + rnd() * 0.22,
      shape: 0.6,
      wl: 280 + rnd() * 300,
      wr: 280 + rnd() * 300,
    })
  }

  return spines
})()

// výška páteře v hloubce t: nula mimo její úsek, uvnitř plochý oblouk
function spineHeight(sp, t) {
  const u = (t - sp.far) / (sp.near - sp.far)
  if (u <= 0 || u >= 1) return 0
  return sp.strength * Math.sin(Math.PI * u) ** sp.shape
}

// Obrys řezu = horní obálka trojúhelníků všech páteří. Je po částech
// přímý, zlomy má jen ve vrcholech, v průsečících sousedních svahů
// a tam, kde svah dosedne na podloží – právě v těch bodech ho vzorkujeme,
// takže polyčára je přesná a bez zbytečných bodů.
function ridgePath({ t, valley, peak, right }) {
  const amp = valley - peak
  const edge = Math.round(right)
  const left = -300

  const active = SPINES.map((sp) => ({
    // poloha v hloubce: odklon plus zatáčka
    p: sp.x0 + sp.drift * (1 - t) + sp.bend * (1 - t) ** 2,
    h: spineHeight(sp, t),
    wl: sp.wl,
    wr: sp.wr,
  })).filter((sp) => sp.h > 0)

  const relief = (x) => {
    let best = 0
    for (const sp of active) {
      const d = x - sp.p
      const h = sp.h - (d < 0 ? -d / sp.wl : d / sp.wr)
      if (h > best) best = h
    }
    return best
  }

  const xs = [left, edge]
  for (const a of active) {
    xs.push(a.p, a.p - a.h * a.wl, a.p + a.h * a.wr)
    for (const b of active) {
      if (b.p <= a.p) continue
      const x = (a.h - b.h + a.p / a.wr + b.p / b.wl) / (1 / a.wr + 1 / b.wl)
      if (x > a.p && x < b.p) xs.push(x)
    }
  }

  xs.sort((a, b) => a - b)

  const points = []
  let lastX = -Infinity
  for (const x of xs) {
    if (x < left || x > edge || x - lastX < 2) continue
    lastX = x
    points.push(`${Math.round(x)} ${Math.round(valley - amp * relief(x))}`)
  }

  return `M${points.join(' L')} L${edge} 700 L${left} 700 Z`
}

function Range() {
  const ref = useRef(null)
  useViewProgress(ref, { fromTop: true })

  return (
    <svg
      ref={ref}
      className="range"
      viewBox="0 0 1200 600"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        {RANGE.map((band, i) => (
          <linearGradient
            key={band.speed}
            id={`mist-band-${i}`}
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1={band.peak}
            x2="0"
            y2={band.peak + (band.valley - band.peak) * 0.32}
          >
            <stop offset="0" stopColor={band.crest} />
            <stop offset="1" stopColor={band.base} />
          </linearGradient>
        ))}
      </defs>

      {RANGE.map((band, i) => (
        <path
          key={band.speed}
          className="range__band"
          d={ridgePath(band)}
          fill={`url(#mist-band-${i})`}
          style={{
            '--speed': `${band.speed.toFixed(1)}vw`,
            '--drift': `${band.drift.toFixed(1)}px`,
            '--delay': `${0.25 + (LAYERS - 1 - i) * 0.035}s`,
          }}
        />
      ))}
    </svg>
  )
}

// Kostra stránky; hory se dodávají zvenku, takže ji sdílí i varianty
// Cortina s reálným reliéfem. Přidaná třída jim dovolí přeladit detaily
// (výšku pásma hor, písmo) bez druhé kopie rozvržení.
// čtyři tóny se střídají po sekcích; konkrétní barvy si určuje
// varianta ve svém CSS (viz cortina.css)
const TONES = [1, 2, 3, 4]

// accents: true přidá pod nadpisy sekcí barevné vlnky (využívá Cortina)
export function MistLayout({ range, rangeNote, className, accents }) {
  useReveal()

  // --p na fotce: 0 když zespodu přijíždí, 1 když vyjíždí horem.
  // Cortina si tím při scrollu nepatrně přibližuje portrét.
  const portraitRef = useRef(null)
  useViewProgress(portraitRef)

  // Fotka nepatrně uhýbá za kurzorem. Polohu si bere přímo sem, na svůj
  // rámeček: varianty s horami z výškových dat ji na <html> nezapisují
  // (viz useMotionVars) a jinak by se k fotce nedostala.
  useEffect(() => {
    const el = portraitRef.current
    return followPointer((x, y) => {
      el.style.setProperty('--mx', x.toFixed(4))
      el.style.setProperty('--my', y.toFixed(4))
    })
  }, [])

  // Jméno v liště je vidět, až když velké jméno nad horami odjede pod
  // lištu – do té doby by tam bylo dvakrát. Hlídá to IntersectionObserver
  // (nic se nepočítá při každém kroku scrollu); horní okraj sledované
  // oblasti je posunutý o výšku lišty, a protože se lišta na úzkém okně
  // zalamuje, při změně její výšky se hlídání nastaví znovu.
  const barRef = useRef(null)
  const nameRef = useRef(null)
  useEffect(() => {
    const bar = barRef.current
    const name = nameRef.current
    let watcher

    const watch = () => {
      watcher?.disconnect()
      const edge = bar.offsetHeight
      watcher = new IntersectionObserver(
        ([entry]) => {
          const gone = !entry.isIntersecting && entry.boundingClientRect.bottom <= edge + 1
          bar.classList.toggle('bar--named', gone)
        },
        { rootMargin: `-${edge}px 0px 0px 0px` },
      )
      watcher.observe(name)
    }

    // ResizeObserver se ozve hned po připojení, takže hlídání rovnou spustí
    const sizes = new ResizeObserver(watch)
    sizes.observe(bar)

    return () => {
      sizes.disconnect()
      watcher?.disconnect()
    }
  }, [])

  // Na telefonu se záložky do lišty nevejdou, takže jsou schované pod
  // tlačítkem „Menu“ a rozbalí se pod lištu (styly v mist.css, na širším
  // okně se tlačítko nezobrazuje a stav nic nedělá). Nabídku zavře výběr
  // záložky, klávesa Esc i dotyk kamkoli mimo lištu.
  const [menuOpen, setMenuOpen] = useState(false)
  useEffect(() => {
    if (!menuOpen) return
    const close = () => setMenuOpen(false)
    const onKey = (event) => {
      if (event.key === 'Escape') close()
    }
    const onPointer = (event) => {
      if (!barRef.current.contains(event.target)) close()
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onPointer)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onPointer)
    }
  }, [menuOpen])

  return (
    <div className={className ? `v-mist ${className}` : 'v-mist'}>
      {/* data-open: třídu lišty si přepíná hlídání jména výš, tak ať se
          stav nabídky nepere o stejný atribut */}
      <header className="bar" ref={barRef} data-open={menuOpen ? '' : undefined}>
        {/* slova jsou zvlášť, aby mohla vyjet těsně po sobě – viz mist.css */}
        <a className="mark" href="#top">
          <span className="mark__clip">
            <span className="mark__word">{content.firstName}</span>{' '}
            <span className="mark__word">{content.lastName}</span>
          </span>
        </a>
        <button
          type="button"
          className="bar__toggle"
          aria-expanded={menuOpen}
          aria-controls="bar-nav"
          onClick={() => setMenuOpen((wasOpen) => !wasOpen)}
        >
          {menuOpen ? 'Zavřít' : 'Menu'}
        </button>
        <nav className="bar__nav" id="bar-nav">
          {content.nav.map((item, i) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={accents ? `tone--${TONES[i % TONES.length]}` : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </header>

      <section className="hero" id="top">
        <div className="hero__text">
          <p className="kicker">{content.eyebrow}</p>
          <h1 ref={nameRef}>
            <span>{content.firstName}</span>
            <span>{content.lastName}</span>
          </h1>
          {content.tagline && <p className="hero__tagline">{content.tagline}</p>}
        </div>

        {range}

        <RangeNote>{rangeNote}</RangeNote>
      </section>

      <main>
        <section className="block block--open" data-reveal>
          <div className="wrap">
            <figure className="portrait" ref={portraitRef}>
              <img
                src={portrait1600}
                srcSet={`${portrait900} 900w, ${portrait1600} 1600w`}
                sizes="(max-width: 900px) 78vw, 34vw"
                alt={content.photoAlt}
              />
              {content.photoCaption && (
                <figcaption>{content.photoCaption}</figcaption>
              )}
            </figure>

            <div className="lead">
              {content.intro.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </div>
          </div>
        </section>

        {content.sections.map((section, i) => (
          <section
            key={section.id}
            id={section.id}
            className={accents ? `block tone--${TONES[i % TONES.length]}` : 'block'}
            data-reveal
          >
            <div className="wrap">
              <div className="block__head">
                <h2>{section.title}</h2>
                {accents && <RidgeMark tone={TONES[i % TONES.length]} />}
              </div>

              <div className="block__body">
                {section.lead && <p className="block__lead">{section.lead}</p>}
                {section.paragraphs?.map((text) => (
                  <p key={text} className="prose">
                    {richText(text)}
                  </p>
                ))}
              </div>

              {section.items && (
                <ul className="entries">
                  {section.items.map((item) => (
                    <li key={item.title + item.period} className="entry">
                      <span className="entry__period">{item.period}</span>
                      <div>
                        <h3>{item.title}</h3>
                        {item.place && <p className="entry__place">{item.place}</p>}
                        <p className="prose">{item.text}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              <Courses groups={section.courseGroups} />
            </div>
          </section>
        ))}

        <section id={content.contact.id} className="contact" data-reveal>
          <div className="wrap">
            <h2>{content.contact.title}</h2>
            <p className="prose">{content.contact.text}</p>
            <a className="contact__mail" href={`mailto:${content.email}`}>
              {content.email}
            </a>
            <ul className="social">
              {content.links.map((l) => (
                <li key={l.label}>
                  <a href={l.href}>{l.label}</a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap">
          <span>{content.place}</span>
          <span>{content.year}</span>
        </div>
      </footer>
    </div>
  )
}

export default function Mist() {
  return <MistLayout range={<Range />} rangeNote="Žádné konkrétní. Tyhle hřebeny jsou vygenerované, ne obkreslené podle mapy." />
}
