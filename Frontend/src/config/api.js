/**
 * FILE: src/config/api.js
 * ============================================================================
 * English:
 * Centralized API Base URL Configuration.
 *
 * The URL is decided at runtime, by where the page is being served from:
 *   - opened on localhost  -> talk to the backend on this machine, which is
 *                             the database holding all the seeded reels
 *   - opened anywhere else -> talk to the deployed cloud backend
 *
 * `VITE_API_URL` still overrides both when it is set, which is how a hosting
 * provider points the site at a different backend.
 *
 * This replaced a build-time-only setting. With that, running the dev server
 * sent every request to the cloud backend, whose database is a different one,
 * so a locally seeded reel library never showed up in the feed. Choosing by
 * hostname instead cannot leak a localhost URL into a production build.
 *
 * Hinglish (Crux):
 * Ye file backend API ka base URL decide karti hai — localhost par kholo to
 * aapke apne computer ka backend, warna deployed cloud backend.
 * Pehle ye sirf build ke waqt set hota tha, isliye local dev bhi cloud
 * database se baat karta tha aur locally seed ki hui reels dikhti hi nahi thi.
 * ============================================================================
 */

// The backend running on your own machine (see Backend/package.json, port 5000).
const LOCAL_API_URL = 'http://localhost:5000'

// The deployed backend, used by the live site.
const CLOUD_API_URL = 'https://reel-style-foodorderingapp-3.onrender.com'

/**
 * isLocalHost
 * English: True when the page itself is being served from this machine.
 * Hinglish: Page khud is computer se serve ho raha hai ya nahi.
 */
const isLocalHost = () => {
  if (typeof window === 'undefined') return false
  const host = window.location.hostname
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || host === '::1'
}

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || (isLocalHost() ? LOCAL_API_URL : CLOUD_API_URL)
