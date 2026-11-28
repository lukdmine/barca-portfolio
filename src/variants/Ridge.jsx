import { useRef } from 'react'
import portrait900 from '../assets/portrait-900.jpg'
import portrait1600 from '../assets/portrait-1600.jpg'
import { content } from '../content'
import { richText } from '../richText'
import { RangeNote } from '../RangeNote'
import { Courses } from '../Courses'
import { useReveal } from '../useReveal'
import { useViewProgress } from '../useViewProgress'
import './ridge.css'

// Sedm pásem hor za sebou. Vrcholy jsou schválně lomené, ostré – plynule
// na sebe navazují jen jejich VÝŠKY: nejvzdálenější pásmo vrcholí v 44,
// další v 58, 74, 92, 114, 138 a nejbližší v 166. Špičky se tak mezi
// pásmy vždycky o kousek minou a dohromady tvoří jeden masiv ustupující
// do dálky, ne sedm oddělených pruhů.
//
// Čím bližší pásmo, tím rychleji jede při scrollu do strany – nejbližší
// ujede 90 vw, tedy skoro celou šířku okna, zatímco nejvzdálenější sotva
// 3 vw. Přední hřebeny se tak přeženou přes skoro stojící obzor.
// step je vodorovná vzdálenost mezi vrcholem a sedlem – poměr k výšce
// pásma drží sklon svahů kolem 0,4, aby to byly hory a ne zvlněná pláň.
const RIDGES = [
  { peak: 44, valley: 80, step: 120, offset: 0, speed: 3, drift: 4 },
  { peak: 58, valley: 112, step: 150, offset: 5, speed: 7, drift: 7 },
  { peak: 74, valley: 142, step: 170, offset: 9, speed: 13, drift: 11 },
  { peak: 92, valley: 172, step: 190, offset: 2, speed: 22, drift: 17 },
  { peak: 114, valley: 204, step: 205, offset: 12, speed: 38, drift: 26 },
  { peak: 138, valley: 238, step: 225, offset: 7, speed: 60, drift: 38 },
  { peak: 166, valley: 274, step: 245, offset: 14, speed: 90, drift: 55 },
]

// Nepravidelnost hřebenů. Každé pásmo čte řadu od svého offsetu, takže
// žádná dvě nemají stejný rytmus.
const JITTER = [
  0.08, 0.62, 0.21, 0.85, 0.37, 0.94, 0.12, 0.7,
  0.45, 0.28, 0.79, 0.53, 0.9, 0.16, 0.66, 0.34,
]

// Silueta sahá od -400 do 3200, i když vidět je jen 0–1200. Přesah je
// zásoba, ze které se při scrollu nasouvají další vrcholy – nejbližší
// pásmo jí za celý průjezd spotřebuje skoro 1100 jednotek.
function ridgePath({ peak, valley, step, offset }) {
  const amp = valley - peak
  const points = []
  let x = -400
  let i = 0

  while (x < 3200) {
    const j = JITTER[(i + offset) % JITTER.length]
    const high = i % 2 === 0
    const y = high ? peak + amp * 0.3 * j : valley - amp * 0.22 * j

    points.push(`${Math.round(x)} ${Math.round(y)}`)
    x += step * (0.72 + 0.56 * j)
    i += 1
  }

  return `M${points.join(' L')} L3200 280 L-400 280 Z`
}

function Ridgeline() {
  const ref = useRef(null)
  useViewProgress(ref)

  return (
    <svg
      ref={ref}
      className="ridgeline"
      viewBox="0 0 1200 280"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {RIDGES.map((ridge, i) => (
        <path
          key={ridge.speed}
          className="ridgeline__band"
          d={ridgePath(ridge)}
          style={{
            '--tone': `var(--ridge-${i + 1})`,
            '--speed': `${ridge.speed}vw`,
            '--drift': `${ridge.drift}px`,
            '--delay': `${0.3 + (RIDGES.length - 1 - i) * 0.06}s`,
          }}
        />
      ))}
    </svg>
  )
}

function Ridge() {
  useReveal()

  return (
    <div className="v-ridge">
      <header className="bar">
        <a className="mark" href="#top">
          {content.firstName} {content.lastName}
        </a>
        <nav className="bar__nav">
          {content.nav.map((item) => (
            <a key={item.id} href={`#${item.id}`}>
              {item.label}
            </a>
          ))}
        </nav>
      </header>

      <section className="hero" id="top">
        <div className="hero__inner wrap">
          <div className="hero__text">
            <p className="kicker">{content.eyebrow}</p>
            <h1>
              <span>{content.firstName}</span>
              <span>{content.lastName}</span>
            </h1>
            {content.tagline && <p className="hero__tagline">{content.tagline}</p>}
            <div className="hero__lead">
              {content.intro.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </div>
          </div>

          <figure className="portrait">
            <img
              src={portrait1600}
              srcSet={`${portrait900} 900w, ${portrait1600} 1600w`}
              sizes="(max-width: 900px) 78vw, 36vw"
              alt={content.photoAlt}
            />
            {content.photoCaption && <figcaption>{content.photoCaption}</figcaption>}
          </figure>
        </div>

        <Ridgeline />

        <RangeNote>Žádné konkrétní. Tyhle hřebeny jsou vygenerované, ne obkreslené podle mapy.</RangeNote>
      </section>

      <main>
        {content.sections.map((section) => (
          <section key={section.id} id={section.id} className="block" data-reveal>
            <div className="wrap">
              <div className="block__head">
                <h2>{section.title}</h2>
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
          <span>
            {content.place} · {content.year}
          </span>
          <span>
            {content.firstName} {content.lastName}
          </span>
        </div>
      </footer>
    </div>
  )
}

export default Ridge
