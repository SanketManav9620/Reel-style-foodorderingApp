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

function App() {
  // Renders the route provider component containing all application paths
  // Hinglish: Saare page routes ko display karne wala routing component return karta hai
  return <AppRoutes />
}

export default App

