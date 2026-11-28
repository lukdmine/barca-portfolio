# Portfolio – Barbora Pokorná

Osobní web postavený na Vite + Reactu.

## Spuštění

```bash
npm install     # jen poprvé
npm run dev     # vývojový server na http://localhost:5173
npm run build   # produkční build do dist/
```

## Vzhled

Web má jediný vzhled – Spektrum (`src/variants/Spektrum.jsx`, k tomu
`mist.css`, `cortina.css` a `spektrum.css`). Načítá ho `src/App.jsx`.

Ostatní zkoušené vzhledy zůstaly v `src/variants/`, jen se nenačítají
a do hotového webu se nedostanou. Přepínač vzhledů (`src/switcher.css`)
se taky nepoužívá. Kdyby se měl vzhled vyměnit, stačí v `src/App.jsx`
naimportovat jinou variantu a v `index.html` přepsat `data-variant`.

## Nasazení

Web běží na https://barcapokorna.cz přes GitHub Pages. Každý push do
větve `main` ho sám sestaví a nasadí (`.github/workflows/deploy.yml`).

## Kde měnit obsah

Všechen text je v `src/content.js` – jméno, podtitul, úvod, sekce
(O mně, Studium, Zkušenosti), kontakt, odkazy, město a rok. Obsah je
společný všem variantám.

## Struktura

- `src/content.js` – texty
- `src/App.jsx` – načte vzhled Spektrum
- `src/index.css` – společný základ (písma, reset)
- `src/variants/` – jednotlivé vzhledy, každý ve vlastním souboru
- `src/assets/` – fotka ve dvou velikostech (900 px a 1600 px)
- `media/` – originály fotek mimo web (do buildu se nedostanou)
