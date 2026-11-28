import portrait900 from '../assets/portrait-900.jpg'
import portrait1600 from '../assets/portrait-1600.jpg'
import { content } from '../content'
import { richText } from '../richText'
import { Courses } from '../Courses'
import { Squiggle } from '../Squiggle'
import { useReveal } from '../useReveal'
import './waves.css'

// barvy se střídají po sekcích, ať má každá svůj tón
const TONES = ['violet', 'pink', 'yellow', 'green']

// Dva pásy vln nad sebou: zadní růžový jde pomaleji a opačným směrem,
// takže vzniká dojem hloubky. Posun podle scrollu řeší CSS přes --sy.
function WaveBand() {
  return (
    <div className="waveband" aria-hidden="true">
      <span className="waveband__layer waveband__layer--back" />
      <span className="waveband__layer waveband__layer--front" />
    </div>
  )
}

function Waves() {
  useReveal()

  return (
    <div className="v-waves">
      <header className="bar">
        <a className="mark" href="#top">
          {content.firstName} {content.lastName}
        </a>
        <nav className="pills">
          {content.nav.map((item, i) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`pill pill--${TONES[i % TONES.length]}`}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </header>

      <section className="hero" id="top">
        <div className="hero__text">
          <p className="kicker">{content.eyebrow}</p>
          <h1>
            {content.firstName}
            <br />
            {content.lastName}
          </h1>
          {content.tagline && <p className="hero__tagline">{content.tagline}</p>}
          <div className="hero__lead">
            {content.intro.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
          <a className="cta" href={`#${content.contact.id}`}>
            Ozvi se mi
          </a>
        </div>

        <div className="hero__art">
          <span className="blob blob--yellow" aria-hidden="true" />
          <span className="blob blob--green" aria-hidden="true" />
          <span className="arc arc--pink" aria-hidden="true" />
          <figure className="arch">
            <img
              src={portrait1600}
              srcSet={`${portrait900} 900w, ${portrait1600} 1600w`}
              sizes="(max-width: 900px) 80vw, 38vw"
              alt={content.photoAlt}
            />
          </figure>
        </div>
      </section>

      <WaveBand />

      <main>
        {content.sections.map((section, i) => {
          const tone = TONES[i % TONES.length]
          return (
            <section
              key={section.id}
              id={section.id}
              className={`block block--${tone}`}
              data-reveal
            >
              <div className="wrap">
                <div className="block__head">
                  <h2>{section.title}</h2>
                  <Squiggle />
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
          )
        })}

        <section id={content.contact.id} className="contact" data-reveal>
          <div className="wrap">
            <h2>{content.contact.title}</h2>
            <p className="contact__text">{content.contact.text}</p>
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
            {content.firstName} {content.lastName}
          </span>
          <span>
            {content.place} · {content.year}
          </span>
        </div>
      </footer>
    </div>
  )
}

export default Waves
