// Všechen text webu na jednom místě. Uprav jen tady – všechny varianty
// vzhledu berou obsah odsud, takže se změna propíše do všech najednou.

export const content = {
  eyebrow: 'Portfolio',

  // Jméno – ve většině variant se zobrazí na dva řádky
  firstName: 'Barbora',
  lastName: 'Pokorná',

  // Jedna řádka pod jménem (může být prázdná: '')
  tagline: '',

  // Úvodní odstavce na titulní obrazovce
  intro: [
    'Studuji design informačních služeb, management v kultuře a cimbál na hudební konzervatoři. Baví mě natáčet a stříhat videa, tvořit obsah pro sociální sítě, běhání a chození po horách.',
  ],

  // Odkazy v horní navigaci (vedou na sekce níže)
  nav: [
    { id: 'o-mne', label: 'O mně' },
    { id: 'zkusenosti', label: 'Zkušenosti' },
    { id: 'predmety', label: 'Univerzitní předměty' },
    { id: 'kontakt', label: 'Kontakt' },
  ],

  // Sekce stránky. Sekce má buď `paragraphs` (souvislý text),
  // nebo `items` (položky s obdobím) – klidně obojí.
  sections: [
    {
      id: 'o-mne',
      title: 'O mně',
      paragraphs: [
        'Studuji Design informačních služeb a Management v kultuře, při kterém kombinuji poznatky z ekonomiky a kultury zároveň. Komplexnější kulturní background ale získávám na konzervatoři, kde už čtvrtým rokem studuji hru na cimbál se všemi hudebně-teoretickými předměty, které mě většinou hodně baví.',
        'Ve svém aktuálním studiu bych se chtěla blíže přiblížit k marketingu, UX designu a hlavně získat konkrétní tvrdé i měkké zkušenosti z praktických předmětů a z reálné praxe v nějaké firmě. I proto jsem si hned v prvním semestru zapsala předmět Produktové myšlení a Základy Figmy.',
        'Na novou profilaci ve svém magisterském studiu jsem se vydala ze studia žurnalistiky a mezinárodních vztahů. Příběhy (občas i s tím mezinárodním kontextem) teď tvořím v týmu sociálních sítí na účet [@udalostibrno](https://www.instagram.com/udalostibrno/) patřící zpravodajské redakci České televize. Být redaktorkou a tvořit vizuálně i obsahově zajímavý a věcný obsah mě velmi naplňuje, ale v budoucnu bych chtěla věci dokončovat, ne jen o nich letmo informovat.',
        'Mým cílem je zůstat nějakým způsobem u audiovizuálních formátů (jako svou bakalářku jsem taky vytvořila televizní dokument o multižánrovém cimbalistovi S vervou), ale zároveň získat dovednosti využitelné v komunikačně-marketingově zaměřeném týmu nějaké firmy nebo instituce, která dělá svět lepším.',
        'Můj život je v neustálém pohybu. Nenudím se téměř nikdy, protože ráda vyhledávám kromě hudebních a studijních výzev i sportovní a outdoorové výzvy. Miluju trénování na půlmaratony, lezení, lyžování a celý rok se těším na dálkový přechod hor. Mým vysněným cílem je jednou získat i osvědčení horského průvodce.',
      ],
      // studium – položky jdou pod odstavce ve stejné sekci
      items: [
        {
          period: '2023 — dosud',
          title: 'Doplň obor',
          place: 'Doplň fakultu a univerzitu',
          text: 'Pár vět o tom, na co ses ve studiu zaměřila, jaké předměty nebo témata tě chytly a co z toho umíš.',
        },
        {
          period: '2019 — 2023',
          title: 'Doplň školu',
          place: 'Doplň město',
          text: 'Krátká poznámka o předchozím studiu – zaměření, maturita, co sis odtud odnesla.',
        },
      ],
    },
    {
      id: 'zkusenosti',
      title: 'Zkušenosti',
      lead: 'Praxe, brigády, projekty a dobrovolnictví.',
      items: [
        {
          period: '2025',
          title: 'Doplň pozici',
          place: 'Doplň organizaci',
          text: 'Co jsi tam dělala, za co jsi zodpovídala a co ses díky tomu naučila.',
        },
        {
          period: '2024',
          title: 'Doplň projekt',
          place: 'Doplň, kde vznikl',
          text: 'Krátký popis projektu – zadání, tvoje role, výsledek.',
        },
        {
          period: '2023',
          title: 'Doplň zkušenost',
          place: 'Doplň místo',
          text: 'Další řádek do životopisu. Klidně přidej nebo uber položky v src/content.js.',
        },
      ],
    },
    {
      id: 'predmety',
      title: 'Univerzitní předměty',
      lead: 'Předměty, které mám zapsané.',
      // Dva sloupce podle studia. tone: 'dark' = tmavě zelený, 'light' = světle
      // zelený. optional: true = volitelný předmět, dostane značku hory.
      courseGroups: [
        {
          title: 'Design informačních služeb',
          tone: 'dark',
          courses: [
            { title: 'Design informačních služeb, rozhraní a interakcí' },
            { title: 'Informační vědy' },
            { title: 'Literatura, knihovní procesy a trh' },
            { title: 'Seminář k diplomové práci I: Východiska a metodologie' },
            { title: 'Produktové myšlení', optional: true },
            { title: 'Figma: Od návrhu po prototyp', optional: true },
          ],
        },
        {
          title: 'Management v kultuře',
          tone: 'light',
          courses: [
            { title: 'Ekonomika kultury' },
            { title: 'Umění v současné společnosti' },
          ],
        },
      ],
    },
  ],

  contact: {
    id: 'kontakt',
    title: 'Kontakt',
    text: 'Napiš mi, ráda se ozvu.',
  },

  // Doplň svoje údaje
  email: 'barpok@post.cz',
  links: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/barbora-pokorn%C3%A1-0886a533b/' },
    { label: 'Instagram', href: 'https://www.instagram.com/barca_pok/' },
  ],

  photoAlt: 'Portrét Barbory Pokorné',
  photoCaption: '',

  place: 'Brno',
  year: '2026',
}

// --- Podstránka o Dolomitech (dolomity.html) ---------------------------
// Fotky: soubory zkopíruj do public/dolomity/ a dopiš je do `photos`
// níž. Postup je i v public/dolomity/JAK-PRIDAT-FOTKY.txt.
export const dolomity = {
  eyebrow: 'Koníčky',
  title: 'Dolomity',

  // odkaz z tlačítka „Jak toto pohoří souvisí se mnou?“ na titulní straně
  href: '/dolomity.html',
  linkLabel: 'Dolomity a moje hory',

  // nahrávka v tom samém rozkliku. Soubor leží v public/hudba/,
  // takže se vymění prostým přepsáním souboru nebo názvu tady.
  audio: {
    src: '/hudba/preludia-a-improvizace.m4a',
    label: 'Preludia a improvizace',
    note: 'moje nahrávka na cimbál',
  },

  lead: 'Doplň jednu dvě věty o tom, čím pro tebe Dolomity jsou.',

  paragraphs: [
    'Doplň první odstavec – třeba jak jsi se do Dolomit dostala a co tě tam táhne zpátky.',
    'Doplň druhý odstavec – lezení, lyžování, dálkový přechod hor, trénink na půlmaraton nebo plán na osvědčení horského průvodce. Odstavců může být kolik chceš.',
  ],

  // { src: '/dolomity/nazev.jpg', alt: 'popis pro čtečky', caption: 'popisek pod fotkou', wide: true }
  // wide: true roztáhne fotku přes dva sloupce; caption i wide jsou nepovinné
  photos: [],
}
