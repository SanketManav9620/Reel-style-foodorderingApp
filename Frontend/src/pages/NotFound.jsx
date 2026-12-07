/**
 * FILE: src/pages/NotFound.jsx
 * ============================================================================
 * English:
 * The 404 page. Until this existed the router had no catch-all route, so any
 * URL that did not match a declared path rendered an empty white document --
 * no header, no navigation, no way back. A mistyped link or a stale bookmark
 * looked exactly like a crashed app.
 *
 * It offers the two ways out that actually matter: back to the reel feed, or
 * back to the landing page.
 *
 * Hinglish (Crux):
 * Ye 404 page hai. Pehle router me koi catch-all route nahi tha, to galat URL
 * par poora page khaali safed aa jata tha -- na header, na wapas jaane ka
 * rasta. User ko lagta tha app crash ho gaya. Ab do saaf raste milte hain:
 * reel feed par wapas, ya landing page par wapas.
 * ============================================================================
 */

import React from 'react'
import { Link } from 'react-router-dom'

const NotFound = () => {
    return (
        <main className="nf-wrap">
            <div className="nf-card">
                {/* Hinglish: Bada 404 number, sirf dekhne ke liye -- screen reader isse skip karega */}
                <p className="nf-code" aria-hidden="true">404</p>

                <h1 className="nf-title">This page is off the menu</h1>

                <p className="nf-body">
                    The link you followed does not point anywhere on Reel Food.
                    It may have been moved, or the address may have a typo in it.
                </p>

                <div className="nf-actions">
                    <Link to="/feed" className="nf-btn nf-btn-primary">
                        <i className="ri-play-circle-line" aria-hidden="true"></i>
                        Back to reels
                    </Link>
                    <Link to="/" className="nf-btn nf-btn-ghost">
                        Go to home
                    </Link>
                </div>
            </div>
        </main>
    )
}

export default NotFound
