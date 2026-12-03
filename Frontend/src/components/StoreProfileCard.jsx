/**
 * FILE: src/components/StoreProfileCard.jsx
 * ============================================================================
 * English:
 * Reusable Store / Restaurant Profile Card Component.
 * Can be rendered either as an inline modal drawer or an embedded widget.
 * Features:
 * 1. Maroon/Reddish themed header card with store avatar and stacked pill badges
 * 2. Key stats: Total meals and estimated customer served metrics
 * 3. 3x3 video grid showcasing all reels belonging to this food partner
 * 4. Interactive video previews: plays automatically on hover, pauses on leave
 * 5. Click handler allowing users to jump directly to any selected video reel
 *
 * Hinglish (Crux):
 * Ye restaurant ka popup profile card component hai.
 * Isme restaurant ka naam, address, total meals, aur us restaurant ke saare food
 * videos ka 3x3 grid dikhta hai. Kisi video par mouse le jaane se wo auto-play hota hai
 * aur click karne par wo reel play ho jati hai.
 * ============================================================================
 */

import React, { useEffect, useState } from 'react'
import { API_BASE_URL } from '../config/api'

/**
 * StoreProfileCard Component
 * English: Fetches and displays store details, meals list, and interactive video thumbnail grid.
 * Hinglish (Crux): Props ke through partnerId leta hai aur restaurant ka profile card banata hai.
 *
 * @param {string} partnerId - MongoDB ObjectId of the Food Partner
 * @param {object} initialPartner - Pre-loaded partner object (optional)
 * @param {array} initialFoods - Pre-loaded dishes array (optional)
 * @param {array} allReels - Global list of reels to cross-reference and filter
 * @param {function} onSelectVideo - Callback when a video thumbnail is clicked
 * @param {function} onClose - Callback when close 'X' button is clicked
 */
const StoreProfileCard = ({ partnerId, initialPartner, initialFoods, allReels = [], onSelectVideo, onClose }) => {
  // State: holds current partner store details
  // Hinglish: Restaurant ki details (naam, address, etc.) store karta hai
  const [partner, setPartner] = useState(initialPartner || null)

  // State: holds the array of food items & video reels for this partner
  // Hinglish: Is restaurant ke saare dishes aur videos ki list
  const [foods, setFoods] = useState(initialFoods || [])

  // State: loading spinner indicator while fetching from API
  // Hinglish: API se data aane tak loading spinner dikhata hai
  const [loading, setLoading] = useState(!initialPartner && !!partnerId)

  // Effect: Fetches partner data from API and merges with existing reels
  // Hinglish: PartnerId change hone par backend se restaurant ki details aur reels load karta hai
  useEffect(() => {
    let isMounted = true;
    const targetName = initialPartner?.name || partner?.name;
    const targetId = partnerId || initialPartner?._id || partner?._id;

    // Filter system reels for this store
    // Hinglish: Global reels me se is restaurant ke matching reels nikal rahe hain
    const matchedFromSystem = allReels.filter(r => {
      if (!r.foodPartner) return false;
      if (targetId && (r.foodPartner._id === targetId || r.foodPartner === targetId)) return true;
      if (targetName && r.foodPartner.name && r.foodPartner.name.toLowerCase() === targetName.toLowerCase()) return true;
      return false;
    });

    if (partnerId && typeof partnerId === 'string' && partnerId.length === 24) {
      setLoading(true)
      fetch(`${API_BASE_URL}/food/partner/${partnerId}`)
        .then(res => res.json())
        .then(data => {
          if (!isMounted) return;
          if (data.partner || data.name) {
            const fetchedPartner = data.partner || data;
            const fetchedFoods = data.foods || [];
            
            // Combine backend foods and system reels
            // Hinglish: Backend se aayi dishes aur frontend system reels ko merge kar rahe hain
            const combined = [...fetchedFoods];
            matchedFromSystem.forEach(sysFood => {
              if (!combined.some(f => f._id === sysFood._id || f.name === sysFood.name)) {
                combined.push(sysFood);
              }
            });

            setPartner(fetchedPartner);
            setFoods(combined);
          } else if (matchedFromSystem.length > 0) {
            setFoods(matchedFromSystem);
          }
        })
        .catch(() => {
          if (matchedFromSystem.length > 0 && isMounted) {
            setFoods(matchedFromSystem);
          }
        })
        .finally(() => {
          if (isMounted) setLoading(false);
        })
    } else {
      if (matchedFromSystem.length > 0) {
        setFoods(prev => {
          const combined = [...(initialFoods || prev)];
          matchedFromSystem.forEach(sf => {
            if (!combined.some(c => c._id === sf._id || c.name === sf.name)) {
              combined.push(sf);
            }
          });
          return combined;
        });
      }
    }

    return () => { isMounted = false; };
  }, [partnerId, initialPartner, allReels])

  // Render loading placeholder if data is fetching
  // Hinglish: Data load hone tak loading screen return karta hai
  if (loading) {
    return (
      <div className="store-profile-card spc-loading" role="status">
        <i className="ri-loader-4-line spin-icon" aria-hidden="true"></i>
        <p>Loading this kitchen</p>
      </div>
    )
  }

  const currentPartner = partner || initialPartner || {}
  // These used to fall back to a different kitchen's name and street address.
  // Hinglish: Pehle yahan kisi doosri dukaan ka naam aur address fallback me aata tha.
  const businessName = currentPartner.name || 'This kitchen'
  const addressText = currentPartner.address
    ? (currentPartner.city ? `${currentPartner.address}, ${currentPartner.city}` : currentPartner.address)
    : currentPartner.city || 'Address not listed'

  // Both figures below used to be invented: the dish count fell back to a
  // literal 43, and "customers served" was a hash of the store's name shown
  // to diners as fact. These are counted off the menu instead.
  // Hinglish: Pehle dono numbers jhoothe the — dish count fallback 43 tha aur
  // "customer serve" store ke naam ka hash tha. Ab asli menu se ginte hain.
  const totalMeals = foods.length
  const totalLikes = foods.reduce((sum, f) => sum + (f.likesCount || 0), 0)

  return (
    <div className="store-profile-card">
      {/* Reddish/Maroon Header Card matching exact user screenshot */}
      <div className="store-profile-header">
        {onClose && (
          <button
            type="button"
            className="spc-close"
            onClick={onClose}
            aria-label="Close"
          >
            <i className="ri-close-line" aria-hidden="true"></i>
          </button>
        )}

        <div className="store-profile-top-row">
          {/* Circular green Profile Picture */}
          <div className="store-avatar-circle">
            <i className="ri-store-3-line"></i>
          </div>

          {/* Stacked Green Pill Badges for Business Name and Address */}
          <div className="store-pills-container">
            <div className="store-pill-badge" title={businessName}>
              <span className="pill-text">{businessName}</span>
            </div>
            <div className="store-pill-badge" title={addressText}>
              <span className="pill-text">{addressText}</span>
            </div>
          </div>
        </div>

        {/* Stats Row */}
        <dl className="store-stats-row">
          <div className="store-stat-box">
            <dt className="store-stat-label">On the menu</dt>
            <dd className="store-stat-value tabular">{totalMeals}</dd>
          </div>
          <div className="store-stat-box">
            <dt className="store-stat-label">Likes</dt>
            <dd className="store-stat-value tabular">
              {totalLikes.toLocaleString('en-IN')}
            </dd>
          </div>
        </dl>

        {/* Divider line separating Header from Video Section */}
        <div className="store-header-divider"></div>
      </div>

      {/* Dark Blue Video Section (3x3 Grid matching screenshot) */}
      <div className="store-video-grid-container">
        <div className="store-video-grid">
          {foods.length > 0 ? (
            foods.map((food, index) => (
              <button
                type="button"
                key={food._id || index}
                className="store-video-card"
                onClick={() => onSelectVideo && onSelectVideo(food)}
                aria-label={`Play ${food.name || 'this reel'}`}
              >
                {food.videoUrl ? (
                  <video 
                    src={food.videoUrl} 
                    muted 
                    loop 
                    playsInline 
                    onMouseOver={e => e.target.play().catch(() => {})} 
                    onMouseOut={e => e.target.pause()} 
                  />
                ) : (
                  <span className="store-video-label-placeholder">No reel</span>
                )}
                
                <div className="store-video-overlay-info">
                  <span className="store-video-title">{food.name || 'Dish'}</span>
                  {food.price && (
                    <span className="store-video-price tabular">₹{food.price}</span>
                  )}
                </div>
              </button>
            ))
          ) : (
            <div className="spc-blank">
              <p>This kitchen has not posted any reels yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default StoreProfileCard

