import portrait900 from '../assets/portrait-900.jpg'
import portrait1600 from '../assets/portrait-1600.jpg'
import { content } from '../content'
import { richText } from '../richText'
import { Courses } from '../Courses'
import { useReveal } from '../useReveal'
import './paper.css'

function Paper() {
  useReveal()

  return (
    <div className="v-paper">
      <div className="page">
        <header className="masthead">
          <span className="micro">{content.eyebrow}</span>
          <nav className="micro nav">
            {content.nav.map((item) => (
              <a key={item.id} className="link" href={`#${item.id}`}>
                {item.label}
              </a>
            ))}
          </nav>
        </header>

        <div className="hero">
          <figure className="portrait">
            <img
              src={portrait1600}
              srcSet={`${portrait900} 900w, ${portrait1600} 1600w`}
              sizes="(max-width: 860px) 78vw, 40vw"
              alt={content.photoAlt}
              width="1067"
              height="1600"
            />
            {content.photoCaption && (
              <figcaption>{content.photoCaption}</figcaption>
            )}
          </figure>

          <div className="intro">
            <h1>
              <span className="given">{content.firstName}</span>
              <span className="family">{content.lastName}</span>
            </h1>
            {content.tagline && <p className="tagline">{content.tagline}</p>}
            <div className="lead">
              {content.intro.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </div>
          </div>
        </div>

        <main>
          {content.sections.map((section) => (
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
                      <span className="micro entry__period">
                        {item.period}
                      </span>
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
              <p className="contact-mail">
                <a className="link" href={`mailto:${content.email}`}>
                  {content.email}
                </a>
              </p>
              <ul className="micro social">
                {content.links.map((l) => (
                  <li key={l.label}>
                    <a className="link" href={l.href}>
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </main>

        <footer className="colophon">
          <span className="micro">{content.place}</span>
          <span className="micro">{content.year}</span>
        </footer>
      </div>
    </div>
  )
}

export default Paper
