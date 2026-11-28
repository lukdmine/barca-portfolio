# Portfolio – Barbora Pokorná

Osobní web postavený na Vite + Reactu.

## Spuštění

```bash
npm install     # jen poprvé
npm run dev     # vývojový server na http://localhost:5173
npm run build   # produkční build do dist/
```

## Varianty vzhledu

Vpravo dole na stránce je přepínač se čtyřmi vzhledy. Volba se pamatuje
a dá se poslat i odkazem: `?v=paper`, `?v=trail`, `?v=waves`, `?v=ridge`.

| Přepínač | Soubory | Popis |
|---|---|---|
| Papír | `src/variants/Paper.jsx`, `paper.css` | bílá, tisková, patkové písmo |
| Trail | `src/variants/Trail.jsx`, `trail.css` | tmavá, fotka přes celou obrazovku, okrový akcent |
| Vlny | `src/variants/Waves.jsx`, `waves.css` | barevná, vlnovky a půlkruhy, černé písmo |
| Hory | `src/variants/Ridge.jsx`, `ridge.css` | zelená, přírodní, horské hřebeny |

Až si jednu vybereš, stačí z `src/App.jsx` smazat přepínač i nepoužité
varianty (a k nim `src/switcher.css`).

## Kde měnit obsah

Všechen text je v `src/content.js` – jméno, podtitul, úvod, sekce
(O mně, Studium, Zkušenosti), kontakt, odkazy, město a rok. Obsah je
společný všem variantám, takže se změna propíše do všech najednou.

## Struktura

- `src/content.js` – texty
- `src/App.jsx` – přepínač variant
- `src/index.css` – společný základ (písma, reset)
- `src/variants/` – jednotlivé vzhledy, každý ve vlastním souboru
- `src/assets/` – fotka ve dvou velikostech (900 px a 1600 px)
- `media/` – originály fotek mimo web (do buildu se nedostanou)
