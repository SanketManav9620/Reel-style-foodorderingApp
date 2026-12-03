/**
 * FILE: src/pages/user/SavedReelsPage.jsx
 * ============================================================================
 * English:
 * The reels this user saved for later. Fetching, the grid, the player and the
 * remove action are shared with the liked page in <ReelCollection />, which
 * the two differed from only by endpoint and wording.
 *
 * Hinglish (Crux):
 * User ke saved reels ka page. Saara kaam <ReelCollection /> karta hai, jo
 * Liked page ke saath share hota hai — dono me farq sirf endpoint aur wording ka tha.
 * ============================================================================
 */

import React from 'react'
import ReelCollection from '../../components/ReelCollection'

const SavedReelsPage = () => <ReelCollection kind="saved" />

export default SavedReelsPage
