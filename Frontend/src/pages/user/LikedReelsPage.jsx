/**
 * FILE: src/pages/user/LikedReelsPage.jsx
 * ============================================================================
 * English:
 * The reels this user has liked. Fetching, the grid, the player and the
 * remove action are shared with the saved page in <ReelCollection />, which
 * the two differed from only by endpoint and wording.
 *
 * Hinglish (Crux):
 * User ke liked reels ka page. Saara kaam <ReelCollection /> karta hai, jo
 * Saved page ke saath share hota hai — dono me farq sirf endpoint aur wording ka tha.
 * ============================================================================
 */

import React from 'react'
import ReelCollection from '../../components/ReelCollection'

const LikedReelsPage = () => <ReelCollection kind="liked" />

export default LikedReelsPage
