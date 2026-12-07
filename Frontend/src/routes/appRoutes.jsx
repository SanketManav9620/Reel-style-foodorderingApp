/**
 * FILE: src/routes/appRoutes.jsx
 * ============================================================================
 * English:
 * Client-Side Router Configuration (React Router v6).
 * Defines all URL paths for the application and pairs each route with its corresponding
 * page component (e.g., Landing page, User Feed, Store catalog, Partner Dashboard,
 * User & Partner Login/Register, Liked & Saved Reels collections).
 *
 * Hinglish (Crux):
 * Ye file client-side routing ka master map hai. Yahan decide hota hai ki browser URL
 * change hone par kaunsa page/component screen par load hoga (bina poora page reload kiye).
 * ============================================================================
 */

import React from 'react'
import { BrowserRouter as Router, Routes, Route } from "react-router-dom"

// Page Component Imports
// Hinglish: Saare page components ko yahan import kiya gaya hai
import Home from "../pages/Home"
import UserLogin from '../pages/UserLogin'
import UserRegister from '../pages/UserRegister'
import PartnerLogin from '../pages/PartnerLogin'
import PartnerRegister from '../pages/PartnerRegister'
import UserFeed from '../pages/user/UserFeed'
import PartnerDashboard from '../pages/partner/PartnerDashboard'
import StorePage from '../pages/user/StorePage'
import LikedReelsPage from '../pages/user/LikedReelsPage'
import SavedReelsPage from '../pages/user/SavedReelsPage'
import NotFound from '../pages/NotFound'

/**
 * appRoutes Component
 * English: Configures the browser routing tree wrapping all route declarations inside BrowserRouter.
 * Hinglish (Crux): Saare page routes ko `<Router>` aur `<Routes>` ke andar configure karta hai.
 */
const appRoutes = () => {
    return (
        <Router>
            <Routes>
                {/* Landing page for viewers and partners */}
                {/* Hinglish: Home/Landing page jahan se user ya partner portal chuna jata hai */}
                <Route path="/" element={<Home />} />

                {/* User Authentication routes */}
                {/* Hinglish: Customer/Viewer ke login aur signup pages */}
                <Route path="/user/login" element={<UserLogin />} />
                <Route path="/user/register" element={<UserRegister />} />

                {/* Partner Authentication routes */}
                {/* Hinglish: Restaurant/Partner ke login aur register pages */}
                <Route path="/partner/login" element={<PartnerLogin />} />
                <Route path="/partner/register" element={<PartnerRegister />} />

                {/* Fullscreen Video Reel Feed for viewers */}
                {/* Hinglish: Instagram/TikTok style video reel feed jahan reels scroll hoti hain */}
                <Route path="/feed" element={<UserFeed />} />

                {/* Partner Dashboard for uploading video reels and managing food menu */}
                {/* Hinglish: Restaurant partner ka dashboard jahan naye video reels upload hote hain */}
                <Route path="/partner/dashboard" element={<PartnerDashboard />} />

                {/* Specific Food Partner / Store catalog page */}
                {/* Hinglish: Kisi restaurant ka store profile page (partnerId URL parameter se aata hai) */}
                <Route path="/store/:partnerId" element={<StorePage />} />

                {/* User's Liked Reels collection page */}
                {/* Hinglish: User dwara like kiye gaye video reels ka dedicated page */}
                <Route path="/user/liked" element={<LikedReelsPage />} />

                {/* User's Bookmarked / Saved for Later reels page */}
                {/* Hinglish: User dwara bookmark/save kiye gaye video reels ka dedicated page */}
                <Route path="/user/saved" element={<SavedReelsPage />} />

                {/* Catch-all. Must stay LAST -- React Router picks the best match,
                    but keeping it last also keeps the intent obvious to readers.
                    Without it an unmatched URL rendered a blank white page. */}
                {/* Hinglish: Jo bhi URL upar match nahi hua, wo 404 page par jayega.
                    Isko sabse last me hi rakhna hai. */}
                <Route path="*" element={<NotFound />} />
            </Routes>
        </Router>
    )
}

export default appRoutes
