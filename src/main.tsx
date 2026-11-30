import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import '@fontsource-variable/space-grotesk'
import '@fontsource/jetbrains-mono/400.css'
import './index.css'
import App from './App.tsx'

if (sessionStorage.getItem('sw-intro-seen') === '1') document.documentElement.classList.add('no-intro')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
