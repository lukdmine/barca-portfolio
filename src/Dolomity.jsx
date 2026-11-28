import { content, dolomity } from './content'
import { richText } from './richText'
import './dolomity.css'

// Podstránka o horách. Obsah i seznam fotek je v src/content.js
// v části `dolomity`; fotky samotné leží v public/dolomity/.
export function Dolomity() {
  const { photos } = dolomity

  return (
    <div className="v-dolomity">
      <header className="bar">
        <a className="back" href="/">
          <span aria-hidden="true">←</span> Zpět na portfolio
        </a>
        <span className="mark">
          {content.firstName} {content.lastName}
        </span>
      </header>

      <main className="wrap">
        <div className="head">
          <p className="kicker">{dolomity.eyebrow}</p>
          <h1>{dolomity.title}</h1>
          {dolomity.lead && <p className="lead">{dolomity.lead}</p>}
        </div>

        {dolomity.paragraphs.map((text) => (
          <p key={text} className="prose">
            {richText(text)}
          </p>
        ))}

        {photos.length > 0 ? (
          <div className="photos">
            {photos.map((photo) => (
              <figure
                key={photo.src}
                className={photo.wide ? 'photo photo--wide' : 'photo'}
              >
                <img src={photo.src} alt={photo.alt} loading="lazy" />
                {photo.caption && <figcaption>{photo.caption}</figcaption>}
              </figure>
            ))}
          </div>
        ) : (
          <p className="photos-empty">
            Sem přijdou fotky. Zkopíruj je do složky <code>public/dolomity/</code>{' '}
            a připiš je do <code>src/content.js</code> do části{' '}
            <code>dolomity.photos</code> – postup je i v souboru{' '}
            <code>public/dolomity/JAK-PRIDAT-FOTKY.txt</code>.
          </p>
        )}

        <div className="foot">
          <span>
            {content.place} · {content.year}
          </span>
          <a className="back" href="/">
            <span aria-hidden="true">←</span> Zpět na portfolio
          </a>
        </div>
      </main>
    </div>
  )
}
