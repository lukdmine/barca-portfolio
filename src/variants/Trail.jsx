import portrait900 from '../assets/portrait-900.jpg'
import portrait1600 from '../assets/portrait-1600.jpg'
import { content } from '../content'
import { richText } from '../richText'
import { Courses } from '../Courses'
import { useReveal } from '../useReveal'
import './trail.css'

function Trail() {
  useReveal()
  const sections = [...content.sections]

  return (
    <div className="v-trail">
      <header className="bar">
        <a className="mark" href="#top">
          {content.firstName[0]}.{content.lastName[0]}.
        </a>
        <nav className="bar__nav">
          {content.nav.map((item) => (
            <a key={item.id} href={`#${item.id}`}>
              {item.label}
            </a>
          ))}
        </nav>
        <a className="btn" href={`mailto:${content.email}`}>
          Napsat
        </a>
      </header>

      <section className="hero" id="top">
        <img
          className="hero__img"
          src={portrait1600}
          srcSet={`${portrait900} 900w, ${portrait1600} 1600w`}
          sizes="100vw"
          alt={content.photoAlt}
        />
        <div className="hero__scrim" />
        <div className="hero__glow" aria-hidden="true" />
        <div className="hero__text">
          <p className="kicker">{content.eyebrow}</p>
          <h1>
            {content.firstName}
            <br />
            {content.lastName}.
          </h1>
          {content.tagline && <p className="hero__tagline">{content.tagline}</p>}
          <div className="hero__lead">
            {content.intro.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </div>
      </section>

      <main className="wrap">
        {sections.map((section) => (
          <section key={section.id} id={section.id} className="block" data-reveal>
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
          </section>
        ))}

        <section id={content.contact.id} className="block block--contact" data-reveal>
          <div className="block__head">
            <h2>{content.contact.title}</h2>
          </div>
          <div className="block__body">
            <p className="prose">{content.contact.text}</p>
            <a className="mailto" href={`mailto:${content.email}`}>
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

      <footer className="foot wrap">
        <span>
          {content.firstName} {content.lastName}
        </span>
        <span>
          {content.place} · {content.year}
        </span>
      </footer>
    </div>
  )
}

export default Trail
