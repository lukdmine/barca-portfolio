import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { Dolomity } from './Dolomity.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Dolomity />
  </StrictMode>,
)
