/**
 * FILE: src/main.jsx
 * ============================================================================
 * English:
 * React Application Entry Point.
 * This file boots up React 18 using `createRoot`. It mounts the root `<App />`
 * component into the DOM container with id="root" located in `index.html`.
 * `StrictMode` is enabled to detect side-effects and render lifecycle issues during development.
 *
 * Hinglish (Crux):
 * Ye frontend application ka starting point hai. Ye `index.html` ke andar `<div id="root">`
 * dhoondhta hai aur wahan poori React application (`<App />`) ko mount/render karta hai.
 * `StrictMode` development ke time bugs aur warnings pehle se detect karne ke liye use hota hai.
 * ============================================================================
 */

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Mount React Root into DOM
// Hinglish: Browser ke actual HTML DOM me React component inject kar rahe hain
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

