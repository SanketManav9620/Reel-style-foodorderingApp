/**
 * FILE: src/App.jsx
 * ============================================================================
 * English:
 * Root Parent Component of the React application.
 * It renders `<AppRoutes />`
 * which sets up the client-side routing hierarchy for all pages.
 *
 * Hinglish (Crux):
 * Ye application ka root component hai. Yahan
 * `<AppRoutes />` render hota hai jo poore app ke pages ke routes ko manage karta hai.
 * ============================================================================
 */

import React from 'react'
import AppRoutes from './routes/appRoutes'
import ErrorBoundary from './components/ErrorBoundary'

function App() {
  // Renders the route provider component containing all application paths,
  // behind an error boundary so a render crash in any page shows a recovery
  // screen instead of blanking the whole app to white.
  // Hinglish: Saare routes ko ErrorBoundary ke andar render karte hain, taaki
  // kisi bhi page me render error aaye to poora app safed na ho jaye.
  return (
    <ErrorBoundary>
      <AppRoutes />
    </ErrorBoundary>
  )
}

export default App

