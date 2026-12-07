/**
 * FILE: src/pages/user/StorePage.jsx
 * ============================================================================
 * English:
 * Dedicated Store & Restaurant Public Profile Page.
 * Displays an individual food partner's full brand identity, catalog, and dishes:
 * 1. Reads dynamic route param `partnerId` using `useParams()`
 * 2. Fetches store profile details, total meal count, and all food reel videos from `/food/partner/:id`
 * 3. Shows store banner, avatar, restaurant verified badge, contact button, and address pills
 * 4. Category filtering bar (e.g. 'All', 'Biryani', 'Burgers', 'Beverages')
 * 5. Video reel grid with mouse hover playback and click-to-open HD video player modal
 * 6. Fallback catalogs for demo stores to guarantee full visual fidelity even without internet
 *
 * Hinglish (Crux):
 * Ye kisi restaurant/food partner ka complete Store Profile page hai.
 * Yahan dukan ka naam, address, cuisine category, total dishes, aur unke saare video reels
 * dikhte hain. User categories ke hisab se filter kar sakta hai aur kisi bhi dish ka reel play kar sakta hai.
 * ============================================================================
 */

import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { API_BASE_URL } from '../../config/api'
import { reelUrl } from '../../config/reels'
import { useSession } from '../../hooks/useSession'
import SignInPrompt from '../../components/SignInPrompt'

// Dedicated store video catalog - strictly separated per store for offline/demo robustness!
// Hinglish: Demo stores ke dish catalogs taaki backend na chalne par bhi demo kaam kare
const storeCatalogMap = {
  'royal biryani house': [
    {
      _id: 'rb1',
      name: 'Hyderabadi Dum Biryani',
      description: 'Sealed on dum for two hours. Saffron basmati, tender chicken, burani raita and mirchi ka salan on the side.',
      price: 349,
      videoUrl: reelUrl(1),
      likesCount: '14.2k',
      category: 'Biryani'
    },
    {
      _id: 'rb2',
      name: 'Mutton Shahi Dum Biryani',
      description: 'Slow-cooked mutton layered with long grain basmati, fried onions and a saffron milk finish.',
      price: 449,
      videoUrl: reelUrl(1),
      likesCount: '19.3k',
      category: 'Biryani'
    }
  ],
  'burger palace': [
    {
      _id: 'bp1',
      name: 'Flame-Grilled Double Cheeseburger',
      description: 'Two smashed patties straight off the open flame, aged cheddar melted on top, pickles and house sauce.',
      price: 299,
      videoUrl: reelUrl(2),
      likesCount: '24.2k',
      category: 'Burgers'
    },
    {
      _id: 'bp2',
      name: 'Smoky Bacon Smash Burger',
      description: 'Crisp-edged smashed patties with cheddar, smoked bacon and caramelised onion.',
      price: 349,
      videoUrl: reelUrl(2),
      likesCount: '22.1k',
      category: 'Burgers'
    }
  ],
  'napoli oven co.': [
    {
      _id: 'np1',
      name: 'Wood-Fired Margherita Pizza',
      description: 'Naples-style 60-hour dough, San Marzano tomato, fior di latte and basil, blistered in 90 seconds.',
      price: 449,
      videoUrl: reelUrl(3),
      likesCount: '20.4k',
      category: 'Pizza'
    },
    {
      _id: 'np2',
      name: 'Creamy Alfredo Penne',
      description: 'Penne folded through a slow-reduced cream and parmesan sauce, cracked pepper and herbs to finish.',
      price: 359,
      videoUrl: reelUrl(7),
      likesCount: '14.8k',
      category: 'Pasta'
    }
  ],
  'tandoor tales': [
    {
      _id: 'tt1',
      name: 'Smoky Paneer Tikka Masala',
      description: 'Charred tikka cubes finished in a tomato-cashew gravy, kasuri methi crushed in at the end.',
      price: 329,
      videoUrl: reelUrl(4),
      likesCount: '17.6k',
      category: 'North Indian'
    },
    {
      _id: 'tt2',
      name: 'Tandoori Butter Naan Basket',
      description: 'Hand-stretched naan slapped onto the clay tandoor wall, pulled out blistered and brushed with butter.',
      price: 99,
      videoUrl: reelUrl(6),
      likesCount: '9.4k',
      category: 'Breads'
    }
  ],
  'dosa junction': [
    {
      _id: 'dj1',
      name: 'Crispy Masala Dosa',
      description: 'Overnight fermented batter spread paper-thin on a cast-iron tawa, with potato masala and coconut chutney.',
      price: 179,
      videoUrl: reelUrl(5),
      likesCount: '26.3k',
      category: 'South Indian'
    },
    {
      _id: 'dj2',
      name: 'Ghee Roast Podi Dosa',
      description: 'Dosa roasted in nutty ghee and dusted with hot molagapodi, folded at the counter.',
      price: 199,
      videoUrl: reelUrl(5),
      likesCount: '12.7k',
      category: 'South Indian'
    }
  ],
  'wok and roll': [
    {
      _id: 'wr1',
      name: 'Wok-Tossed Hakka Noodles',
      description: 'High-flame wok toss with julienned vegetables and a soy-chilli glaze that takes under three minutes.',
      price: 269,
      videoUrl: reelUrl(8),
      likesCount: '22.1k',
      category: 'Chinese'
    },
    {
      _id: 'wr2',
      name: 'Steamed Chicken Momos',
      description: 'Hand-pleated dumplings steamed in bamboo baskets, served with a fiery roasted tomato chutney.',
      price: 199,
      videoUrl: reelUrl(9),
      likesCount: '18.9k',
      category: 'Momos'
    }
  ],
  'sugar and spoon': [
    {
      _id: 'ss1',
      name: 'Molten Chocolate Lava Cake',
      description: 'Warm 70% dark chocolate cake with a liquid centre, finished with a ganache pour at the table.',
      price: 249,
      videoUrl: reelUrl(10),
      likesCount: '35.6k',
      category: 'Desserts'
    },
    {
      _id: 'ss2',
      name: 'Belgian Chocolate Brownie',
      description: 'Dense fudge brownie baked with Belgian couverture, served warm with a chocolate drizzle.',
      price: 189,
      videoUrl: reelUrl(10),
      likesCount: '21.2k',
      category: 'Desserts'
    }
  ],
  'the liquid lounge': [
    {
      _id: 'll1',
      name: 'Iced Caramel Cold Coffee',
      description: 'Double espresso poured over ice and milk, salted caramel swirled through, no syrup shortcuts.',
      price: 189,
      videoUrl: reelUrl(11),
      likesCount: '27.4k',
      category: 'Beverages'
    },
    {
      _id: 'll2',
      name: 'Berry Burst Mocktail',
      description: 'Muddled wild berries, lime and soda poured in slow motion over crushed ice. Zero syrup, zero alcohol.',
      price: 229,
      videoUrl: reelUrl(12),
      likesCount: '31.5k',
      category: 'Beverages'
    }
  ]
}

const demoStoresMap = {
  'demo1': {
    _id: 'demo1',
    name: 'Royal Biryani House',
    ownerName: 'Chef Zaheer',
    phone: '+91 98765 43210',
    address: '42 Royal Palace Road, Koramangala',
    city: 'Bangalore',
    cuisineType: 'Hyderabadi Biryani',
    rating: '4.9 ★',
    customerServe: '14.2K'
  },
  'demo2': {
    _id: 'demo2',
    name: 'Burger Palace',
    ownerName: 'Chef Marco',
    phone: '+91 76543 21000',
    address: '7 Flame Lane, HSR Layout',
    city: 'Bangalore',
    cuisineType: 'American Grill',
    rating: '4.9 ★',
    customerServe: '24.1K'
  },
  'demo3': {
    _id: 'demo3',
    name: 'Napoli Oven Co.',
    ownerName: 'Chef Luca',
    phone: '+91 90123 45678',
    address: '12 Stone Oven Street, Indiranagar',
    city: 'Bangalore',
    cuisineType: 'Wood-Fired Italian',
    rating: '4.8 ★',
    customerServe: '20.4K'
  },
  'demo4': {
    _id: 'demo4',
    name: 'Tandoor Tales',
    ownerName: 'Chef Harleen',
    phone: '+91 98111 22334',
    address: '5 Clay Oven Cross, Jayanagar',
    city: 'Bangalore',
    cuisineType: 'North Indian Tandoor',
    rating: '4.8 ★',
    customerServe: '17.6K'
  },
  'demo5': {
    _id: 'demo5',
    name: 'Dosa Junction',
    ownerName: 'Chef Murugan',
    phone: '+91 97400 55667',
    address: '31 Tawa Lane, Malleshwaram',
    city: 'Bangalore',
    cuisineType: 'South Indian',
    rating: '4.7 ★',
    customerServe: '26.3K'
  },
  'demo6': {
    _id: 'demo6',
    name: 'Wok and Roll',
    ownerName: 'Chef Lin',
    phone: '+91 88009 11223',
    address: '77 Steam Street, Whitefield',
    city: 'Bangalore',
    cuisineType: 'Asian Street Food',
    rating: '4.7 ★',
    customerServe: '22.1K'
  },
  'demo7': {
    _id: 'demo7',
    name: 'Sugar and Spoon',
    ownerName: 'Chef Aarav',
    phone: '+91 95550 33445',
    address: '9 Cocoa Walk, Koramangala',
    city: 'Bangalore',
    cuisineType: 'Desserts & Bakes',
    rating: '4.9 ★',
    customerServe: '35.6K'
  },
  'demo8': {
    _id: 'demo8',
    name: 'The Liquid Lounge',
    ownerName: 'Mixologist Riya',
    phone: '+91 65432 10000',
    address: '99 Chill Drive, Indiranagar',
    city: 'Bangalore',
    cuisineType: 'Beverages & Shakes',
    rating: '4.9 ★',
    customerServe: '31.5K'
  }
}

const StorePage = () => {
  const { partnerId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()

  const [partner, setPartner] = useState(location.state?.partner || null)
  const [foods, setFoods] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [activeReelModal, setActiveReelModal] = useState(null)
  const [isFollowing, setIsFollowing] = useState(false)

  // Short confirmation after an action, instead of a window.alert().
  // Hinglish: Action ke baad chhota confirmation — pehle yahan alert() tha.
  const [toast, setToast] = useState('')

  // Ordering is the one thing on this page that needs an account. Reading the
  // menu, watching the reels and seeing the prices stay open to everyone.
  // Hinglish: Is page par sirf order karne ke liye account chahiye. Menu
  // dekhna, reels dekhna aur price dekhna sabke liye khula hai.
  const { isDiner, checking } = useSession()
  const [showSignIn, setShowSignIn] = useState(false)

  /**
   * handleOrder
   * English: Lets a signed-in diner call the kitchen, and asks everyone else
   *          to sign in first, naming why.
   * Hinglish: Logged-in diner ko kitchen par call karne deta hai, baaki sabse
   *           pehle login karne ko kehta hai — wajah ke saath.
   */
  const handleOrder = (event) => {
    if (!checking && !isDiner) {
      event.preventDefault()
      setShowSignIn(true)
    }
  }

  // A toast clears itself.
  // Hinglish: Toast khud gayab ho jata hai.
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 2400)
    return () => clearTimeout(timer)
  }, [toast])

  // Escape closes the player.
  // Hinglish: Escape dabane par video player band.
  useEffect(() => {
    if (!activeReelModal) return
    const onEscape = (event) => {
      if (event.key === 'Escape') setActiveReelModal(null)
    }
    window.addEventListener('keydown', onEscape)
    return () => window.removeEventListener('keydown', onEscape)
  }, [activeReelModal])

  /**
   * shareStore Handler
   * English: Copies this kitchen's link, then confirms what actually happened.
   * The old button claimed the link was copied without copying anything.
   * Hinglish (Crux): Link asli me copy karta hai. Pehle ka button bas jhootha
   * message dikhata tha, copy kuch nahi hota tha.
   */
  const shareStore = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: document.title, url: window.location.href })
        return
      }
      await navigator.clipboard.writeText(window.location.href)
      setToast('Link copied')
    } catch {
      setToast('Could not copy the link')
    }
  }

  useEffect(() => {
    let isMounted = true
    window.scrollTo(0, 0)

    const rawParam = partnerId || ''
    const decodedId = decodeURIComponent(rawParam).trim()

    // 1. Identify Store Partner Info
    let targetPartner = location.state?.partner || null

    if (!targetPartner) {
      if (demoStoresMap[decodedId]) {
        targetPartner = demoStoresMap[decodedId]
      } else {
        const found = Object.values(demoStoresMap).find(
          s => s.name.toLowerCase() === decodedId.toLowerCase()
        )
        if (found) targetPartner = found
      }
    }

    const storeName = targetPartner?.name || decodedId || 'Sweet Cravings'
    const storeKey = storeName.toLowerCase()

    // Default store specific videos for demo stores
    const defaultStoreFoods = storeCatalogMap[storeKey] || []

    if (targetPartner) setPartner(targetPartner)

    // 2. Fetch Store Profile & Videos from Database if 24-char ObjectId
    if (decodedId && decodedId.length === 24) {
      setLoading(true)
      fetch(`${API_BASE_URL}/food/partner/${decodedId}`)
        .then(res => res.json())
        .then(data => {
          if (!isMounted) return
          if (data.partner) setPartner(data.partner)
          // Strictly show ONLY dishes belonging to this partner!
          if (data.foods && Array.isArray(data.foods) && data.foods.length > 0) {
            setFoods(data.foods)
          } else {
            setFoods(defaultStoreFoods)
          }
        })
        .catch(() => {
          if (isMounted) setFoods(defaultStoreFoods)
        })
        .finally(() => {
          if (isMounted) setLoading(false)
        })
    } else {
      // For non-objectId or demo stores, fetch system foods and strictly filter by store name/ID
      setLoading(true)
      fetch(`${API_BASE_URL}/food/all`)
        .then(res => res.json())
        .then(data => {
          if (!isMounted) return
          if (data.foods && data.foods.length > 0) {
            const matched = data.foods.filter(f => {
              if (!f.foodPartner) return false
              if (typeof f.foodPartner === 'object') {
                return f.foodPartner._id === decodedId || 
                       (f.foodPartner.name && f.foodPartner.name.toLowerCase() === storeKey)
              }
              return f.foodPartner === decodedId
            })
            // If backend has items for this store, show them. Otherwise show default store-specific catalog
            setFoods(matched.length > 0 ? matched : defaultStoreFoods)
          } else {
            setFoods(defaultStoreFoods)
          }
        })
        .catch(() => {
          if (isMounted) setFoods(defaultStoreFoods)
        })
        .finally(() => {
          if (isMounted) setLoading(false)
        })
    }

    return () => { isMounted = false }
  }, [partnerId, location.state])

  // Derive dynamic store details
  const storeName = partner?.name || decodeURIComponent(partnerId || 'Sweet Cravings')
  const storeAddress = partner?.address 
    ? (partner.city ? `${partner.address}, ${partner.city}` : partner.address)
    : '99 Dessert Drive, Whitefield, Bangalore'
  const cuisine = partner?.cuisineType || 'Multi-Cuisine & Gourmet Treats'
  const ownerName = partner?.ownerName || 'Master Chef'
  const phone = partner?.phone || '+91 98765 43210'

  // Dynamic calculations for stats
  const totalMealsCount = foods.length
  
  // The old build derived a "customers served" figure from a hash of the
  // store's name and showed it to diners as fact. These are read off the
  // menu instead, so every number on this page is true.
  // Hinglish: Pehle store ke naam ka hash lagakar "customers served" ka
  // jhootha number dikhaya ja raha tha. Ab sab numbers asli menu se aate hain.
  const prices = foods.map((f) => Number(f.price)).filter((n) => Number.isFinite(n) && n > 0)
  const lowestPrice = prices.length ? Math.min(...prices) : null
  const highestPrice = prices.length ? Math.max(...prices) : null
  const totalLikes = foods.reduce((sum, f) => sum + (f.likesCount || 0), 0)

  // Extract categories dynamically from the store's ACTUAL food items
  const availableCategories = ['All', ...Array.from(new Set(foods.map(f => f.category).filter(Boolean)))]

  // Filter video reels by selected category
  const filteredFoods = selectedCategory === 'All' 
    ? foods 
    : foods.filter(f => (f.category || '').toLowerCase().includes(selectedCategory.toLowerCase()))

  return (
    <div className="sp-page-container">
      {/* Ambient Lighting Glow Effects */}
      <div className="sp-ambient-bg">
        <div className="sp-aura-top"></div>
        <div className="sp-aura-bottom"></div>
      </div>

      {/* Floating Navigation Header Bar */}
      <nav className="sp-navbar">
        <button type="button" className="sp-back-btn" onClick={() => navigate(-1)}>
          <i className="ri-arrow-left-line" aria-hidden="true"></i> Back
        </button>

        <div className="sp-nav-title">
          <i className="ri-store-3-line sp-nav-icon" aria-hidden="true"></i>
          <span>{storeName}</span>
        </div>

        <div className="sp-nav-actions">
          <button
            type="button"
            className="sp-icon-btn"
            aria-label="Copy a link to this kitchen"
            onClick={shareStore}
          >
            <i className="ri-share-line" aria-hidden="true"></i>
          </button>
          <a className="sp-icon-btn" href={`tel:${phone}`} aria-label="Call this kitchen">
            <i className="ri-phone-line" aria-hidden="true"></i>
          </a>
        </div>
      </nav>

      {/* Main Content Area */}
      <div className="sp-content-wrapper">
        <div className="sp-hero-card">
          
          {/* Header Card Banner matching exact pill badge specs */}
          <div className="sp-hero-banner">
            <div className="sp-hero-top-row">
              {/* Profile Avatar */}
              <div className="sp-avatar-wrapper">
                <div className="sp-avatar-circle">
                  <i className="ri-restaurant-2-line"></i>
                </div>
                <div className="sp-verified-badge" title="Verified Food Partner">
                  <i className="ri-checkbox-circle-fill"></i>
                </div>
              </div>

              {/* Stacked Green Pill Badges for Business Name and Address */}
              <div className="sp-pills-col">
                <div className="sp-pill-badge" title={storeName}>
                  <i className="ri-store-2-line"></i>
                  <span className="sp-pill-text">{storeName}</span>
                </div>
                <div className="sp-pill-badge" title={storeAddress}>
                  <i className="ri-map-pin-2-line"></i>
                  <span className="sp-pill-text">{storeAddress}</span>
                </div>
              </div>
            </div>

            {/* Chef Info & Cuisine Chips */}
            <div className="sp-meta-row">
              <span className="sp-meta-chip">
                <i className="ri-user-star-fill"></i> {ownerName}
              </span>
              <span className="sp-meta-chip">
                <i className="ri-goblet-line"></i> {cuisine}
              </span>
              {partner?.city && (
                <span className="sp-meta-chip">
                  <i className="ri-map-pin-2-line" aria-hidden="true"></i> {partner.city}
                </span>
              )}
            </div>

            {/* Key Statistics Row Cards */}
            <dl className="sp-stats-grid">
              <div className="sp-stat-card">
                <dt className="sp-stat-label">On the menu</dt>
                <dd className="sp-stat-value tabular">{totalMealsCount}</dd>
                <span className="sp-stat-subtext">
                  {totalMealsCount === 1 ? 'dish' : 'dishes'}
                </span>
              </div>
              <div className="sp-stat-card">
                <dt className="sp-stat-label">Prices from</dt>
                <dd className="sp-stat-value tabular">
                  {lowestPrice === null ? '—' : `₹${lowestPrice}`}
                </dd>
                <span className="sp-stat-subtext">
                  {highestPrice === null ? 'nothing listed yet' : `up to ₹${highestPrice}`}
                </span>
              </div>
              <div className="sp-stat-card">
                <dt className="sp-stat-label">Likes</dt>
                <dd className="sp-stat-value tabular">{totalLikes.toLocaleString('en-IN')}</dd>
                <span className="sp-stat-subtext">across these reels</span>
              </div>
            </dl>

            {/* Interactive Actions */}
            <div className="sp-actions-bar">
              <button 
                className={`sp-primary-btn ${isFollowing ? 'following' : ''}`}
                onClick={() => setIsFollowing(!isFollowing)}
              >
                <i className={isFollowing ? "ri-user-check-line" : "ri-user-add-line"}></i>
                {isFollowing ? 'Following' : 'Follow this kitchen'}
              </button>
              <a className="sp-secondary-btn" href={`tel:${phone}`} onClick={handleOrder}>
                <i className="ri-phone-fill" aria-hidden="true"></i>
                {!checking && !isDiner ? ' Log in to order' : ' Call to order'}
              </a>
            </div>
          </div>

          {/* Dark Blue Video Section with 3-Column Grid */}
          <div className="sp-video-section">
            <div className="sp-section-header">
              <div className="sp-section-title">
                <i className="ri-movie-2-line" aria-hidden="true"></i>
                <span>The menu</span>
              </div>
              <span className="sp-reel-count-tag tabular">
                {filteredFoods.length} {filteredFoods.length === 1 ? 'dish' : 'dishes'}
              </span>
            </div>

            {/* Dynamic Category Filter Pills */}
            <div className="sp-tabs-row">
              {availableCategories.map((cat) => (
                <button
                  key={cat}
                  className={`sp-tab-chip ${selectedCategory === cat ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* 3-Column Video Grid */}
            <div className="sp-video-grid">
              {loading ? (
                Array.from({ length: 3 }).map((_, idx) => (
                  <div key={idx} className="sp-grid-card sp-grid-card-loading" aria-hidden="true">
                    <i className="ri-loader-4-line spin-icon"></i>
                  </div>
                ))
              ) : filteredFoods.length > 0 ? (
                filteredFoods.map((item, idx) => (
                  <div 
                    key={item._id || idx} 
                    className="sp-grid-card"
                    onClick={() => setActiveReelModal(item)}
                  >
                    {item.videoUrl ? (
                      <video 
                        src={item.videoUrl} 
                        preload="metadata"
                        muted 
                        loop 
                        playsInline 
                        onMouseOver={e => e.target.play().catch(() => {})} 
                        onMouseOut={e => e.target.pause()} 
                      />
                    ) : (
                      <div className="sp-grid-novideo">No reel</div>
                    )}

                    <div className="sp-grid-play-icon">
                      <i className="ri-play-fill"></i>
                    </div>

                    <div className="sp-grid-info-overlay">
                      <span className="sp-grid-title">{item.name || 'Special Recipe'}</span>
                      <div className="sp-grid-bottom-row">
                        <span className="sp-grid-price">₹{item.price || 299}</span>
                        <span className="sp-grid-likes">
                          <i className="ri-heart-3-line" aria-hidden="true"></i>
                          <span className="tabular">{item.likesCount || 0}</span>
                          <span className="visually-hidden">likes</span>
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="sp-grid-blank">
                  <h4>
                    {selectedCategory === 'All'
                      ? 'Nothing on the menu yet'
                      : `No ${selectedCategory.toLowerCase()} here`}
                  </h4>
                  <p>
                    {selectedCategory === 'All'
                      ? `${storeName} has not listed any dishes yet.`
                      : 'Pick another category to see the rest of the menu.'}
                  </p>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Full Interactive Video Reel Modal Player */}
      {activeReelModal && (
        <div className="sp-reel-modal-overlay" onClick={() => setActiveReelModal(null)}>
          <div
            className="sp-reel-modal-content"
            role="dialog"
            aria-modal="true"
            aria-label={activeReelModal.name || 'Reel'}
            onClick={e => e.stopPropagation()}
          >
            <button
              type="button"
              className="sp-reel-close-btn"
              aria-label="Close the player"
              onClick={() => setActiveReelModal(null)}
            >
              <i className="ri-close-line" aria-hidden="true"></i>
            </button>

            <video 
              src={activeReelModal.videoUrl} 
              autoPlay 
              controls 
              loop 
              playsInline 
              className="sp-reel-video-player"
            />

            <div className="sp-reel-overlay-caption">
              <h3 className="sp-reel-dish">{activeReelModal.name}</h3>
              <p className="sp-reel-desc">{activeReelModal.description}</p>
              <div className="sp-reel-actions">
                <span className="sp-reel-price tabular">₹{activeReelModal.price}</span>
                {/* This said "Order Now" and then told the diner "Order placed!"
                    although nothing was ordered. Calling the kitchen is the
                    action that actually works today. */}
                {/* Hinglish: Pehle "Order Now" dabane par "Order placed!" likh
                    deta tha, jabki koi order nahi jata tha. Ab seedha kitchen
                    ko call lagti hai — jo asli me kaam karta hai. */}
                <a className="sp-order-btn" href={`tel:${phone}`} onClick={handleOrder}>
                  <i className="ri-phone-fill" aria-hidden="true"></i>
                  {!checking && !isDiner ? 'Log in to order' : 'Call to order'}
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Confirmations, announced for screen readers too. */}
      {/* Hinglish: Confirmation message — screen reader bhi padh leta hai. */}
      <div className="feed-toast-slot" aria-live="polite" role="status">
        {toast && <p className="feed-toast">{toast}</p>}
      </div>

      {/* Deliberately outside .feed-toast-slot: that slot is position:fixed
          with a transform, and a transformed ancestor becomes the containing
          block for fixed children, so a full-screen backdrop nested in it
          collapses to the slot's own width instead of covering the viewport.
          Hinglish: Jaan-bujh kar toast slot ke bahar. Wo slot fixed hai aur
          uspar transform laga hai; transform wale parent ke andar fixed child
          poori screen nahi, us parent ki width leta hai — isliye backdrop
          sikud jata tha. */}
      {showSignIn && <SignInPrompt action="order" onClose={() => setShowSignIn(false)} />}
    </div>
  )
}

export default StorePage
