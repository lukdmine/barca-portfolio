import Spektrum from './variants/Spektrum'

// Web má jediný vzhled – Spektrum. Přepínač vzhledů je pryč; ostatní
// varianty zůstaly v src/variants/, jen se nenačítají. Barvu pozadí
// stránky určuje data-variant="spektrum" na <html> v index.html.
//
// Spektrum si pohyb za kurzorem a scrollem obsluhuje samo (hory na plátně
// v TerrainRange), takže se tu nevolá useMotionVars.
function App() {
  return (
    <div className="variant">
      <Spektrum />
    </div>
  )
}

export default App
