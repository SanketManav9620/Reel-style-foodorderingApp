/**
 * FILE: src/pages/user/UserFeed.jsx
 * ============================================================================
 * English:
 * Core Interactive Fullscreen Food Reels Feed (Instagram / TikTok Style).
 * Key Features & Technical Architecture:
 * 1. High-Performance Vertical Scroll:
 *    - Uses `IntersectionObserver` to detect when a video is 75% in view
 *    - Automatically plays active video and pauses all non-visible videos (saves CPU/memory)
 * 2. Interaction & Social Layer:
 *    - Like / Unlike with optimistic UI updating and MongoDB synchronization (`/food/:id/like`)
 *    - Save for Later / Bookmark with real-time UI state sync (`/food/:id/save`)
 *    - Comments drawer with inline commenting support
 *    - Follow / Unfollow restaurant toggle
 * 3. Navigation Controls:
 *    - Smooth Keyboard Navigation (ArrowUp, ArrowDown, PageUp, PageDown)
 *    - Mouse Wheel snap scrolling
 * 4. Popup Drawers & Modals:
 *    - Store profile popup (`<StoreProfileCard />`) displaying chef info, address, and restaurant video catalog
 *    - Liked Reels slide-over drawer
 *    - Saved for Later slide-over drawer
 *    - Mute / Unmute global audio toggle
 *    - Logout confirmation modal
 *
 * Hinglish (Crux):
 * Ye poore project ka heart/sabse main feature hai: Instagram/TikTok style Food Reels Feed.
 * Yahan videos full screen vertical scroll hoti hain.
 * `IntersectionObserver` ka use kiya gaya hai taaki jo video screen par 75% dikhe sirf wahi play ho,
 * baaki saari videos pause rahein taaki phone ya computer hang na ho.
 * Yahan like, save, comment, restaurant store card dekhna aur smooth keyboard scroll sab available hai.
 * ============================================================================
 */

import React, { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_BASE_URL } from '../../config/api'
import StoreProfileCard from '../../components/StoreProfileCard'
import { reelUrl } from '../../config/reels'
import { useSession } from '../../hooks/useSession'
import SignInPrompt from '../../components/SignInPrompt'

/**
 * REEL_WINDOW
 * English: How many reels on each side of the current one keep a live <video>
 * element. 1 means three videos are mounted at most: previous, current, next.
 * That is enough for the next swipe to be buffered and ready, without paying
 * for every reel in the feed up front. Raise it to 2 if swiping fast ever
 * shows an unbuffered frame.
 *
 * Hinglish (Crux): Current reel ke dono taraf kitne reels ka asli <video>
 * banega. 1 ka matlab zyada se zyada teen video -- pichla, current, agla.
 * Agli swipe ready rehti hai aur baaki reels ka load bachta hai.
 */
const REEL_WINDOW = 1

// Demo data fallback when no DB items exist (likes default to 0 like an actual platform)
// Hinglish: Offline ya fresh database hone par sample reels dikhane ke liye fallback data
const demoReels = [
  {
    _id: 'demo-reel-01',
    name: 'Hyderabadi Dum Biryani',
    description: 'Sealed on dum for two hours. Saffron basmati, tender chicken, burani raita and mirchi ka salan on the side.',
    price: 349,
    videoUrl: reelUrl(1),
    category: 'Biryani',
    likesCount: 0,
    commentsCount: 128,
    foodPartner: {
      _id: 'demo1',
      name: 'Royal Biryani House',
      handle: 'royalbiryani_official',
      ownerName: 'Chef Zaheer',
      phone: '+91 98765 43210',
      address: '42 Royal Palace Road, Koramangala',
      city: 'Bangalore',
      cuisineType: 'HyderabadiBiryani'
    }
  },
  {
    _id: 'demo-reel-02',
    name: 'Flame-Grilled Double Cheeseburger',
    description: 'Two smashed patties straight off the open flame, aged cheddar melted on top, pickles and house sauce.',
    price: 299,
    videoUrl: reelUrl(2),
    category: 'Burgers',
    likesCount: 0,
    commentsCount: 312,
    foodPartner: {
      _id: 'demo2',
      name: 'Burger Palace',
      handle: 'burgerpalace_official',
      ownerName: 'Chef Marco',
      phone: '+91 76543 21000',
      address: '7 Flame Lane, HSR Layout',
      city: 'Bangalore',
      cuisineType: 'AmericanGrill'
    }
  },
  {
    _id: 'demo-reel-03',
    name: 'Wood-Fired Margherita Pizza',
    description: 'Naples-style 60-hour dough, San Marzano tomato, fior di latte and basil, blistered in 90 seconds.',
    price: 449,
    videoUrl: reelUrl(3),
    category: 'Pizza',
    likesCount: 0,
    commentsCount: 204,
    foodPartner: {
      _id: 'demo3',
      name: 'Napoli Oven Co.',
      handle: 'napolioven_co',
      ownerName: 'Chef Luca',
      phone: '+91 90123 45678',
      address: '12 Stone Oven Street, Indiranagar',
      city: 'Bangalore',
      cuisineType: 'WoodFiredItalian'
    }
  },
  {
    _id: 'demo-reel-04',
    name: 'Smoky Paneer Tikka Masala',
    description: 'Charred tikka cubes finished in a tomato-cashew gravy, kasuri methi crushed in at the end.',
    price: 329,
    videoUrl: reelUrl(4),
    category: 'North Indian',
    likesCount: 0,
    commentsCount: 176,
    foodPartner: {
      _id: 'demo4',
      name: 'Tandoor Tales',
      handle: 'tandoortales_official',
      ownerName: 'Chef Harleen',
      phone: '+91 98111 22334',
      address: '5 Clay Oven Cross, Jayanagar',
      city: 'Bangalore',
      cuisineType: 'NorthIndianTandoor'
    }
  },
  {
    _id: 'demo-reel-05',
    name: 'Crispy Masala Dosa',
    description: 'Overnight fermented batter spread paper-thin on a cast-iron tawa, with potato masala and coconut chutney.',
    price: 179,
    videoUrl: reelUrl(5),
    category: 'South Indian',
    likesCount: 0,
    commentsCount: 263,
    foodPartner: {
      _id: 'demo5',
      name: 'Dosa Junction',
      handle: 'dosajunction_blr',
      ownerName: 'Chef Murugan',
      phone: '+91 97400 55667',
      address: '31 Tawa Lane, Malleshwaram',
      city: 'Bangalore',
      cuisineType: 'SouthIndian'
    }
  },
  {
    _id: 'demo-reel-06',
    name: 'Tandoori Butter Naan Basket',
    description: 'Hand-stretched naan slapped onto the clay tandoor wall, pulled out blistered and brushed with butter.',
    price: 99,
    videoUrl: reelUrl(6),
    category: 'Breads',
    likesCount: 0,
    commentsCount: 94,
    foodPartner: {
      _id: 'demo4',
      name: 'Tandoor Tales',
      handle: 'tandoortales_official',
      ownerName: 'Chef Harleen',
      phone: '+91 98111 22334',
      address: '5 Clay Oven Cross, Jayanagar',
      city: 'Bangalore',
      cuisineType: 'NorthIndianTandoor'
    }
  },
  {
    _id: 'demo-reel-07',
    name: 'Creamy Alfredo Penne',
    description: 'Penne folded through a slow-reduced cream and parmesan sauce, cracked pepper and herbs to finish.',
    price: 359,
    videoUrl: reelUrl(7),
    category: 'Pasta',
    likesCount: 0,
    commentsCount: 148,
    foodPartner: {
      _id: 'demo3',
      name: 'Napoli Oven Co.',
      handle: 'napolioven_co',
      ownerName: 'Chef Luca',
      phone: '+91 90123 45678',
      address: '12 Stone Oven Street, Indiranagar',
      city: 'Bangalore',
      cuisineType: 'WoodFiredItalian'
    }
  },
  {
    _id: 'demo-reel-08',
    name: 'Wok-Tossed Hakka Noodles',
    description: 'High-flame wok toss with julienned vegetables and a soy-chilli glaze that takes under three minutes.',
    price: 269,
    videoUrl: reelUrl(8),
    category: 'Chinese',
    likesCount: 0,
    commentsCount: 221,
    foodPartner: {
      _id: 'demo6',
      name: 'Wok and Roll',
      handle: 'wokandroll_kitchen',
      ownerName: 'Chef Lin',
      phone: '+91 88009 11223',
      address: '77 Steam Street, Whitefield',
      city: 'Bangalore',
      cuisineType: 'AsianStreetFood'
    }
  },
  {
    _id: 'demo-reel-09',
    name: 'Steamed Chicken Momos',
    description: 'Hand-pleated dumplings steamed in bamboo baskets, served with a fiery roasted tomato chutney.',
    price: 199,
    videoUrl: reelUrl(9),
    category: 'Momos',
    likesCount: 0,
    commentsCount: 189,
    foodPartner: {
      _id: 'demo6',
      name: 'Wok and Roll',
      handle: 'wokandroll_kitchen',
      ownerName: 'Chef Lin',
      phone: '+91 88009 11223',
      address: '77 Steam Street, Whitefield',
      city: 'Bangalore',
      cuisineType: 'AsianStreetFood'
    }
  },
  {
    _id: 'demo-reel-10',
    name: 'Molten Chocolate Lava Cake',
    description: 'Warm 70% dark chocolate cake with a liquid centre, finished with a ganache pour at the table.',
    price: 249,
    videoUrl: reelUrl(10),
    category: 'Desserts',
    likesCount: 0,
    commentsCount: 356,
    foodPartner: {
      _id: 'demo7',
      name: 'Sugar and Spoon',
      handle: 'sugarandspoon_bakes',
      ownerName: 'Chef Aarav',
      phone: '+91 95550 33445',
      address: '9 Cocoa Walk, Koramangala',
      city: 'Bangalore',
      cuisineType: 'DessertsAndBakes'
    }
  },
  {
    _id: 'demo-reel-11',
    name: 'Iced Caramel Cold Coffee',
    description: 'Double espresso poured over ice and milk, salted caramel swirled through, no syrup shortcuts.',
    price: 189,
    videoUrl: reelUrl(11),
    category: 'Beverages',
    likesCount: 0,
    commentsCount: 274,
    foodPartner: {
      _id: 'demo8',
      name: 'The Liquid Lounge',
      handle: 'liquidlounge_bar',
      ownerName: 'Mixologist Riya',
      phone: '+91 65432 10000',
      address: '99 Chill Drive, Indiranagar',
      city: 'Bangalore',
      cuisineType: 'BeveragesAndShakes'
    }
  },
  {
    _id: 'demo-reel-12',
    name: 'Berry Burst Mocktail',
    description: 'Muddled wild berries, lime and soda poured in slow motion over crushed ice. Zero syrup, zero alcohol.',
    price: 229,
    videoUrl: reelUrl(12),
    category: 'Beverages',
    likesCount: 0,
    commentsCount: 420,
    foodPartner: {
      _id: 'demo8',
      name: 'The Liquid Lounge',
      handle: 'liquidlounge_bar',
      ownerName: 'Mixologist Riya',
      phone: '+91 65432 10000',
      address: '99 Chill Drive, Indiranagar',
      city: 'Bangalore',
      cuisineType: 'BeveragesAndShakes'
    }
  }
]

/**
 * shuffle Helper
 * English: Returns a new array in random order (Fisher-Yates). The feed is
 * meant to surprise, so the running order is drawn fresh on every visit
 * instead of always opening on the same dish.
 * Hinglish (Crux):
 * Reels ka order har baar random kar deta hai, taaki feed roz ek hi dish se
 * shuru na ho.
 */
const shuffle = (items) => {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    const swap = out[i]
    out[i] = out[j]
    out[j] = swap
  }
  return out
}

const UserFeed = () => {
  // State: the reels in the feed, in a random running order
  // Hinglish: Screen par render hone wale reels - order random hai
  const [reels, setReels] = useState(() => shuffle(demoReels))

  // State: zero-based index of the reel currently in focus and playing
  // Hinglish: Jo video abhi screen ke saamne chal rahi hai uska index number (0, 1, 2...)
  const [currentIndex, setCurrentIndex] = useState(0)

  // State: hash map of reel IDs liked by this user { [id]: { likedAt } }
  // Hinglish: User ne kaun kaun se reels like kiye hain uska fast lookup map
  const [likedReels, setLikedReels] = useState({})

  // State: hash map of reel IDs bookmarked/saved by this user { [id]: { savedAt } }
  // Hinglish: User ne kaun se reels bookmark/save kiye hain uska fast lookup map
  const [savedReels, setSavedReels] = useState({})

  // State: follow status map for restaurants { [partnerId]: boolean }
  // Hinglish: User ne kis restaurant ko follow kiya hua hai uska record
  const [followingMap, setFollowingMap] = useState({})
  
  // State: drawer/modal visibility toggles
  // Hinglish: Popups aur sliding drawers ko show/hide karne ke boolean states
  const [showComments, setShowComments] = useState(false)
  const [showStorePopup, setShowStorePopup] = useState(false)
  const [showLogoutModal, setShowLogoutModal] = useState(false)

  // Who is watching. The feed itself is open to everyone; this only decides
  // whether the header offers "log in" or "sign out", and whether an action
  // needs the sign-in prompt first.
  // Hinglish: Kaun dekh raha hai. Feed to sabke liye khuli hai — isse sirf ye
  // tay hota hai ki header me "log in" dikhe ya "sign out", aur kisi action se
  // pehle sign-in prompt chahiye ya nahi.
  const { isDiner, checking, refresh: refreshSession } = useSession()

  // The action a visitor just tried without an account: 'order' | 'like' |
  // 'save', or null when the prompt is closed.
  // Hinglish: Bina account wale ne abhi kya try kiya — prompt band ho to null.
  const [signInFor, setSignInFor] = useState(null)

  // State: full list of saved and liked items for drawers
  // Hinglish: Sliding drawers me dikhane ke liye saved aur liked videos ka data

  // State: comment input text and stored comments dictionary { [reelId]: [ { text, time } ] }
  // Hinglish: User jo comment type kar raha hai aur pehle ke comments ka record
  const [commentText, setCommentText] = useState('')
  const [comments, setComments] = useState({})

  // State: global audio mute status (browsers require videos to start muted for autoplay)
  // Hinglish: Video sound mute hai ya unmute (browser rule: initial autoplay mute hona zaroori hai)
  const [mutedState, setMutedState] = useState(true)

  // State: short confirmation message shown after an action (saved, link copied).
  // Replaces the window.alert() that claimed to copy a link without copying one.
  // Hinglish: Action confirm karne wala chhota message. Pehle yahan jhootha alert() tha.
  const [toast, setToast] = useState('')

  // State: true until the first reel request settles, so the feed can show a
  // placeholder instead of silently swapping demo reels for real ones.
  // Hinglish: Pehli request poori hone tak true — tab tak skeleton dikhta hai.
  const [loadingReels, setLoadingReels] = useState(true)

  // Derived: is any drawer or modal open? Declared before the effects that
  // read it, so it is initialised by the time a dependency array is built.
  // Hinglish: Koi bhi drawer ya modal khula hai? Effects isi ko dekhte hain.
  const anyOverlayOpen =
    showComments || showStorePopup || showLogoutModal || Boolean(signInFor)

  // Refs: DOM element references
  // Hinglish: React me HTML DOM elements ko directly access aur manipulate karne ke liye references
  const feedContainerRef = useRef(null) // Scrollable main container
  const videoRefs = useRef([])          // Array of HTML5 <video> elements
  const slideRefs = useRef([])          // Array of slide container <div> elements
  const isScrollingRef = useRef(false)  // Flag to avoid conflicting smooth scrolls
  const navigate = useNavigate()

  // Effect 1: Fetches live reels from backend API on mount
  // Hinglish: Page load hote hi backend se naye food reels download karta hai
  useEffect(() => {
    const fetchReels = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/food/all`, { credentials: 'include' })
        const data = await res.json()
        if (data.foods && data.foods.length > 0) {
          setReels(shuffle(data.foods))
        }
      } catch {
        // Fallback to demo reels
      } finally {
        setLoadingReels(false)
      }
    }
    fetchReels()
  }, [])

  // Effect 2: Fetches user liked & saved interactions from MongoDB
  // Hinglish: Backend se user ke like aur bookmark kiye huye IDs mangwata hai taaki red heart dikh sake
  useEffect(() => {
    const fetchInteractions = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/food/user/interactions`, { credentials: 'include' })

        // A visitor who is only browsing has no interactions to load. 401 here
        // is the normal answer for them, not an error worth logging.
        // Hinglish: Bina login browse karne wale ke liye 401 normal hai —
        // koi interaction hi nahi hai, ye error nahi hai.
        if (res.status === 401 || res.status === 403) return

        const data = await res.json()
        if (data.likedMap) setLikedReels(data.likedMap)
        if (data.savedMap) setSavedReels(data.savedMap)
      } catch (err) {
        console.error("Fetch interactions error:", err)
      }
    }
    fetchInteractions()
  }, [])

  // Effect 3: IntersectionObserver — triggers active reel playback when 75% of slide is scrolled into view
  // Hinglish: Browser ka smart observer jo detect karta hai ki jab video 75% screen par aa jaye,
  // tab currentIndex update ho jaye aur wahi video play ho
  useEffect(() => {
    const container = feedContainerRef.current
    if (!container) return

    const observerOptions = {
      root: container,
      rootMargin: '0px',
      threshold: 0.75
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.75) {
          const index = Number(entry.target.getAttribute('data-index'))
          if (!isNaN(index) && index !== currentIndex) {
            setCurrentIndex(index)
          }
        }
      })
    }, observerOptions)

    slideRefs.current.forEach((slide) => {
      if (slide) observer.observe(slide)
    })

    return () => {
      observer.disconnect()
    }
  }, [reels, currentIndex])

  // Effect 4: Play/pause logic — ensure ONLY 1 video plays at a time
  // Hinglish: Ye ensure karta hai ki sirf active reel play ho, baaki saare videos pause aur reset ho jayein
  useEffect(() => {
    videoRefs.current.forEach((video, i) => {
      if (video) {
        if (i === currentIndex) {
          const playPromise = video.play()
          if (playPromise !== undefined) {
            playPromise.catch(() => {})
          }
        } else {
          video.pause()
          video.currentTime = 0
        }
      }
    })
  }, [currentIndex, reels])

  /**
   * scrollToIndex Helper
   * English: Smoothly scrolls the container to the specified reel slide index.
   * Hinglish (Crux): Given index wale slide par smoothly scroll kar deta hai.
   */
  const scrollToIndex = (index) => {
    if (index < 0 || index >= reels.length) return
    const container = feedContainerRef.current
    if (container && slideRefs.current[index]) {
      isScrollingRef.current = true
      slideRefs.current[index].scrollIntoView({ behavior: 'smooth', block: 'start' })
      setTimeout(() => {
        isScrollingRef.current = false
      }, 500)
    }
  }

  // Effect 5: Keyboard Arrow Navigation (Up, Down, PageUp, PageDown)
  // Hinglish: Keyboard ke Up/Down arrow keys se reels change karne ka logic
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (anyOverlayOpen) return
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        if (currentIndex < reels.length - 1) {
          e.preventDefault()
          scrollToIndex(currentIndex + 1)
        }
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        if (currentIndex > 0) {
          e.preventDefault()
          scrollToIndex(currentIndex - 1)
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [currentIndex, reels.length, anyOverlayOpen])

  /**
   * handleWheelScroll Handler
   * English: Detects mouse wheel movement over the feed container and smoothly snaps to next/prev reel.
   * Hinglish (Crux): Mouse wheel ghumane par agla ya pichla video reel scroll karta hai.
   */
  const handleWheelScroll = (e) => {
    if (anyOverlayOpen || isScrollingRef.current) return

    if (e.deltaY > 25) {
      if (currentIndex < reels.length - 1) {
        scrollToIndex(currentIndex + 1)
      }
    } else if (e.deltaY < -25) {
      if (currentIndex > 0) {
        scrollToIndex(currentIndex - 1)
      }
    }
  }

  /**
   * toggleLike Handler
   * English: Optimistically toggles heart state in UI, updates counter immediately,
   * and dispatches POST request to `/food/:id/like` to persist in DB.
   *
   * Hinglish (Crux):
   * Reel par like/unlike karta hai. UI ko bina delay ke turant update karta hai (Optimistic UI)
   * aur background me backend API call karke MongoDB me like save/remove karta hai.
   */
  /**
   * requiresSignIn
   * English: Like and save now need a signed-in diner — the backend no longer
   *          accepts an anonymous caller and no longer falls back to a shared
   *          demo account. When the API answers 401/403 the optimistic update
   *          has to be rolled back and the visitor told why, rather than the
   *          heart staying filled for a like that was never stored.
   *
   * Hinglish (Crux):
   * Like aur save ke liye ab login zaroori hai — backend anonymous caller ko
   * accept nahi karta. 401/403 aaye to UI ka optimistic update wapas karna
   * padta hai aur visitor ko batana padta hai, warna heart bhara dikhta rahega
   * jabki like save hi nahi hua.
   */
  const requiresSignIn = (res) => res.status === 401 || res.status === 403

  /**
   * promptSignIn
   * English: Tells the visitor what happened and sends them to the login page.
   * Hinglish: Visitor ko batata hai aur login page par bhej deta hai.
   */
  const promptSignIn = (action) => setSignInFor(action)

  const toggleLike = async (reelId) => {
    // Already known to be a visitor: ask first, rather than filling the heart
    // and taking it back a moment later.
    // Hinglish: Pata hai ki login nahi hai — to pehle hi pooch lete hain,
    // heart bhar kar wapas khali karne se behtar hai.
    if (!checking && !isDiner) return promptSignIn('like')

    const isCurrentlyLiked = !!likedReels[reelId]

    // Optimistic UI Update
    setLikedReels(prev => {
      const next = { ...prev }
      if (isCurrentlyLiked) {
        delete next[reelId]
      } else {
        next[reelId] = { likedAt: new Date() }
      }
      return next
    })

    setReels(prev => prev.map(r => {
      if (r._id === reelId) {
        const curLikes = r.likesCount || 0
        return { ...r, likesCount: isCurrentlyLiked ? Math.max(0, curLikes - 1) : curLikes + 1 }
      }
      return r
    }))

    // API Call
    try {
      const res = await fetch(`${API_BASE_URL}/food/${reelId}/like`, {
        method: 'POST',
        credentials: 'include'
      })

      if (requiresSignIn(res)) {
        // Put the heart and the count back the way they were.
        // Hinglish: Heart aur count wapas pehle jaisa kar dete hain.
        setLikedReels(prev => {
          const next = { ...prev }
          if (isCurrentlyLiked) {
            next[reelId] = { likedAt: new Date() }
          } else {
            delete next[reelId]
          }
          return next
        })
        setReels(prev => prev.map(r => {
          if (r._id !== reelId) return r
          const curLikes = r.likesCount || 0
          return { ...r, likesCount: isCurrentlyLiked ? curLikes + 1 : Math.max(0, curLikes - 1) }
        }))
        promptSignIn('like')
        return
      }

      const data = await res.json()
      if (data.likesCount !== undefined) {
        setReels(prev => prev.map(r => r._id === reelId ? { ...r, likesCount: data.likesCount } : r))
      }
    } catch (err) {
      console.error("Toggle like error:", err)
    }
  }

  /**
   * toggleSave Handler
   * English: Optimistically updates bookmark state and syncs with backend `/food/:id/save`.
   * Hinglish (Crux): Video ko save/unsave karne ka toggle (Optimistic update + Backend sync).
   */
  const toggleSave = async (reelId) => {
    if (!checking && !isDiner) return promptSignIn('save')

    const isCurrentlySaved = !!savedReels[reelId]

    // Optimistic UI Update
    setSavedReels(prev => {
      const next = { ...prev }
      if (isCurrentlySaved) {
        delete next[reelId]
      } else {
        next[reelId] = { savedAt: new Date() }
      }
      return next
    })

    // API Call
    try {
      const res = await fetch(`${API_BASE_URL}/food/${reelId}/save`, {
        method: 'POST',
        credentials: 'include'
      })

      if (requiresSignIn(res)) {
        // Put the bookmark back the way it was.
        // Hinglish: Bookmark wapas pehle jaisa kar dete hain.
        setSavedReels(prev => {
          const next = { ...prev }
          if (isCurrentlySaved) {
            next[reelId] = { savedAt: new Date() }
          } else {
            delete next[reelId]
          }
          return next
        })
        promptSignIn('save')
        return
      }
    } catch (err) {
      console.error("Toggle save error:", err)
    }
  }

  /**
   * toggleFollow Handler
   * English: Toggles following status for a food partner restaurant.
   * Hinglish (Crux): Restaurant ko follow ya unfollow karne ka switch.
   */
  const toggleFollow = (partnerId) => {
    setFollowingMap(prev => ({ ...prev, [partnerId]: !prev[partnerId] }))
  }

  /**
   * addComment Handler
   * English: Adds user comment to active reel and clears the comment text input.
   * Hinglish (Crux): Naya comment post karta hai aur input box ko clear kar deta hai.
   */
  const addComment = (reelId) => {
    if (!commentText.trim()) return
    setComments(prev => ({
      ...prev,
      [reelId]: [...(prev[reelId] || []), { text: commentText, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]
    }))
    setCommentText('')
  }

  /**
   * handleLogout & confirmLogout Handlers
   * English: Handles user logout modal display, clears backend cookie session, and routes to home.
   * Hinglish (Crux): Logout modal dikhata hai aur confirm karne par cookie clear karke home bhejta hai.
   */
  const handleLogout = () => {
    setShowLogoutModal(true)
  }

  const confirmLogout = async () => {
    try {
      await fetch(`${API_BASE_URL}/auth/user/logout`, { credentials: 'include' })
    } catch { /* ignore */ }
    setShowLogoutModal(false)
    navigate('/')
  }

  /**
   * closeEverything Helper
   * English: Dismisses whichever overlay is open. Bound to Escape below.
   * Hinglish (Crux): Jo bhi drawer ya modal khula hai use band kar deta hai (Escape key ke liye).
   */
  const closeEverything = () => {
    setShowComments(false)
    setShowStorePopup(false)
    setShowLogoutModal(false)
  }

  // Escape closes the open overlay. Previously the only way out was the
  // close button or a click on the backdrop.
  // Hinglish: Escape dabane par khula drawer/modal band ho jata hai.
  useEffect(() => {
    if (!anyOverlayOpen) return
    const onEscape = (event) => {
      if (event.key === 'Escape') closeEverything()
    }
    window.addEventListener('keydown', onEscape)
    return () => window.removeEventListener('keydown', onEscape)
  }, [anyOverlayOpen])

  // A toast clears itself. Any new message restarts the clock.
  // Hinglish: Toast message 2.4 second baad khud gayab ho jata hai.
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 2400)
    return () => clearTimeout(timer)
  }, [toast])

  /**
   * shareReel Handler
   * English: Copies a link to this reel, then confirms what actually happened.
   * Uses the Web Share sheet on phones that offer one.
   * Hinglish (Crux): Reel ka link asli me copy karta hai, phir confirm karta hai.
   */
  const shareReel = async (reel) => {
    const link = `${window.location.origin}/feed#${reel._id}`
    try {
      if (navigator.share) {
        await navigator.share({ title: reel.name, text: reel.description, url: link })
        return
      }
      await navigator.clipboard.writeText(link)
      setToast('Link copied')
    } catch {
      setToast('Could not copy the link')
    }
  }

  const currentReel = reels[currentIndex] || reels[0]
  const likedCount = Object.keys(likedReels).length
  const savedCount = Object.keys(savedReels).length

  return (
    <div className="feed-page-wrapper">
      {/* A still wash. This used to decode a second, blurred copy of the
          video purely as decoration behind the frame. */}
      {/* Hinglish: Pehle yahan ek extra blurred video chalti thi — sirf decoration ke liye.
          Ab simple gradient hai, isse CPU aur battery bachta hai. */}
      <div className="feed-ambient-bg" aria-hidden="true">
        <div className="feed-ambient-overlay"></div>
      </div>

      {/* LEFT: the queue. On a wide screen the space beside the frame held
          blurred video; it now shows what you are about to watch. */}
      {/* Hinglish: Desktop par bachi hui jagah me ab "Up next" list hai — kaam ki cheez,
          decoration nahi. */}
      {/* The two ways out of the feed, each into a page of its own. The
          "Up next" list that used to sit here is gone: the running order is
          shuffled, so there is no next dish to promise. */}
      {/* Hinglish: Yahan se liked aur saved reels ke page khulte hain.
          "Up next" list hata di gayi kyunki reels ka order random hai. */}
      <aside className="feed-queue" aria-label="Your collections">
        <nav className="feed-queue-top" aria-label="Your collections">
          <button
            type="button"
            className="feed-queue-link is-liked-link"
            onClick={() => navigate('/user/liked')}
          >
            <span className="feed-queue-chip" aria-hidden="true">
              <i className="ri-heart-3-fill"></i>
            </span>
            <span className="feed-queue-text">
              <span className="feed-queue-label">Liked reels</span>
              <span className="feed-queue-sub">
                {likedCount > 0
                  ? likedCount + (likedCount === 1 ? ' dish' : ' dishes')
                  : 'Nothing liked yet'}
              </span>
            </span>
            <i className="ri-arrow-right-s-line feed-queue-go" aria-hidden="true"></i>
          </button>

          <button
            type="button"
            className="feed-queue-link"
            onClick={() => navigate('/user/saved')}
          >
            <span className="feed-queue-chip" aria-hidden="true">
              <i className="ri-bookmark-3-fill"></i>
            </span>
            <span className="feed-queue-text">
              <span className="feed-queue-label">Saved reels</span>
              <span className="feed-queue-sub">
                {savedCount > 0
                  ? savedCount + (savedCount === 1 ? ' dish' : ' dishes')
                  : 'Nothing saved yet'}
              </span>
            </span>
            <i className="ri-arrow-right-s-line feed-queue-go" aria-hidden="true"></i>
          </button>
        </nav>
      </aside>

      {/* RIGHT: one stack beside the frame - step back, step forward. Two
          loose floating circles read as decoration; a single cluster reads as
          a control. No counter: the running order is shuffled and every reel
          is in the feed, so "3 of 12" was telling nobody anything. */}
      {/* Hinglish: Reel ke daayin taraf ek hi control stack - peeche aur aage.
          Counter hata diya: saari reels feed me hain aur order random hai. */}
      <div
        className="feed-right-floating-controls"
        role="group"
        aria-label="Move between reels"
      >
        <button
          type="button"
          className="floating-ctrl-btn"
          aria-label="Previous reel"
          disabled={currentIndex === 0}
          onClick={() => scrollToIndex(currentIndex - 1)}
        >
          <i className="ri-arrow-up-s-line" aria-hidden="true"></i>
        </button>

        <button
          type="button"
          className="floating-ctrl-btn"
          aria-label="Next reel"
          disabled={currentIndex === reels.length - 1}
          onClick={() => scrollToIndex(currentIndex + 1)}
        >
          <i className="ri-arrow-down-s-line" aria-hidden="true"></i>
        </button>
      </div>

      {/* The frame the reels play in. The fake camera notch is gone: it
          imitated hardware that is not there and covered the title. */}
      {/* Hinglish: Pehle nakli camera notch tha jo title ko dhak deta tha — hata diya. */}
      <div className="instagram-mobile-shell">
        <div className="mobile-status-bar">
          <div className="mobile-header-branding">
            <span className="insta-logo-text">Reel Food</span>
            <span className="insta-live-pill">
              <span className="live-dot"></span> Live
            </span>
          </div>

          <div className="mobile-header-actions">
            <button
              type="button"
              className="icon-hdr-btn"
              aria-label={mutedState ? 'Turn sound on' : 'Turn sound off'}
              aria-pressed={!mutedState}
              onClick={() => setMutedState(!mutedState)}
            >
              <i
                className={mutedState ? 'ri-volume-mute-fill' : 'ri-volume-up-fill'}
                aria-hidden="true"
              ></i>
            </button>

            {/* A visitor has no session to end, so offering "sign out" was
                simply wrong for them. They get a way in instead.
                Hinglish: Visitor ke paas session hai hi nahi, to usse "sign
                out" dikhana galat tha. Uske liye andar aane ka raasta. */}
            {isDiner ? (
              <button
                type="button"
                className="icon-hdr-btn"
                aria-label="Sign out"
                onClick={handleLogout}
              >
                <i className="ri-logout-box-r-line" aria-hidden="true"></i>
              </button>
            ) : (
              <button
                type="button"
                className="icon-hdr-btn"
                aria-label="Log in"
                onClick={() => navigate('/user/login', { state: { from: '/feed' } })}
              >
                <i className="ri-login-box-line" aria-hidden="true"></i>
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Reels Container */}
        <div
          className="instagram-reels-feed"
          ref={feedContainerRef}
          onWheel={handleWheelScroll}
        >
          {reels.map((reel, index) => {
            const isLiked = !!likedReels[reel._id]
            const isSaved = !!savedReels[reel._id]
            const isFollowing = followingMap[reel.foodPartner?.name || reel._id]
            
            // Likes default to 0 for actual platform behavior
            // toggleLike already adjusts likesCount optimistically, so the
            // count is read straight off the reel. It used to add another +1
            // on top, which double-counted a reel that started at zero.
            const displayLikes = reel.likesCount || 0
            const isActive = index === currentIndex

            // Only the current reel and its immediate neighbours get a real
            // <video> element. Every slide used to mount one, so opening the
            // feed built 12-14 video elements at once and each opened its own
            // connection for metadata -- most of them for reels the user would
            // never reach. The slide <div> itself always stays mounted: the
            // feed navigates by scrolling, so unmounting slides would collapse
            // the scroll height and break the IntersectionObserver that tracks
            // which reel is on screen.
            // Hinglish: Sirf current reel aur uske aage-peeche wale ka asli
            // <video> banta hai. Pehle saare 12-14 videos ek saath ban jate the
            // aur har ek apna connection kholta tha. Slide ka <div> hamesha
            // mounted rehta hai -- warna scroll height khatam ho jati aur
            // scrolling tut jati.
            const isNear = Math.abs(index - currentIndex) <= REEL_WINDOW

            return (
              <div
                key={reel._id}
                ref={el => slideRefs.current[index] = el}
                data-index={index}
                className={`instagram-reel-slide ${isActive ? 'active-slide' : ''}`}
              >
                {/* Full Reel Video -- only mounted for the reels near the
                    viewport, see isNear above. Far slides keep the warm
                    placeholder so they never flash black when scrolled into. */}
                {isNear ? (
                  <video
                    ref={el => videoRefs.current[index] = el}
                    className="reel-video-element"
                    src={reel.videoUrl}
                    aria-label={`${reel.name} from ${reel.foodPartner?.name || 'a kitchen'}. Tap to pause.`}
                    preload={isActive ? "auto" : "metadata"}
                    loop
                    muted={mutedState}
                    playsInline
                    onClick={() => {
                      const v = videoRefs.current[index]
                      if (!v) return
                      if (v.paused) {
                        const attempt = v.play()
                        if (attempt && attempt.catch) attempt.catch(() => {})
                      } else {
                        v.pause()
                      }
                    }}
                  />
                ) : (
                  <div className="reel-video-placeholder" aria-hidden="true"></div>
                )}

                {/* Dark Vignette Overlay */}
                <div className="reel-vignette"></div>

                {/* Left Bottom Instagram Caption Overlay */}
                <div className="instagram-reel-caption">
                  {/* Partner Handle & Follow Row */}
                  <div className="insta-user-row">
                    <div
                      className="insta-avatar"
                      onClick={() => { setShowStorePopup(true); setShowComments(false) }}
                    >
                      <i className="ri-store-3-line"></i>
                    </div>
                    <span className="insta-username">
                      @{reel.foodPartner?.handle || (reel.foodPartner?.name || 'food_partner').toLowerCase().replace(/\s+/g, '_')}
                    </span>
                    <button
                      className={`insta-follow-btn ${isFollowing ? 'following' : ''}`}
                      onClick={() => toggleFollow(reel.foodPartner?.name || reel._id)}
                    >
                      {isFollowing ? 'Following' : 'Follow'}
                    </button>
                  </div>

                  {/* Food Item Name & Description */}
                  <h3 className="insta-food-title">{reel.name}</h3>
                  <p className="insta-food-desc">{reel.description}</p>

                  {/* Category Pill & Price */}
                  <div className="insta-tags-row">
                    <span className="insta-price-badge">₹{reel.price}</span>
                    {reel.category && <span className="insta-cat-tag">#{reel.category}</span>}
                    <span className="insta-cuisine-tag">#{reel.foodPartner?.cuisineType || 'FoodReels'}</span>
                  </div>

                  {/* Audio Track Ticker */}
                  <div className="insta-audio-ticker">
                    <i className="ri-music-2-fill"></i>
                    <div className="ticker-text">
                      <span>{reel.foodPartner?.name || 'Chef Special'} • Original Audio Sound</span>
                    </div>
                  </div>

                  {/* Visit Store Button below Reel Caption */}
                  <button
                    className="insta-visit-store-btn"
                    onClick={() => {
                      const pId = typeof reel.foodPartner === 'object' ? reel.foodPartner?._id || reel.foodPartner?.name : reel.foodPartner || 'Sweet Cravings'
                      navigate(`/store/${encodeURIComponent(pId)}`, { state: { partner: reel.foodPartner, reel } })
                    }}
                  >
                    <i className="ri-store-2-line" aria-hidden="true"></i>
                    See the menu at {reel.foodPartner?.name || 'this kitchen'}
                    <i className="ri-arrow-right-s-line" style={{ marginLeft: 'auto' }}></i>
                  </button>
                </div>

                {/* Right Action Bar (Instagram Reels Style) */}
                <div className="instagram-reel-sidebar">
                  {/* Like Button */}
                  <div className="sidebar-action-item">
                    <button
                      type="button"
                      className={`action-icon-circle ${isLiked ? 'liked' : ''}`}
                      onClick={() => toggleLike(reel._id)}
                      aria-label={isLiked ? `Unlike ${reel.name}` : `Like ${reel.name}`}
                      aria-pressed={isLiked}
                    >
                      <i
                        className={isLiked ? 'ri-heart-3-fill' : 'ri-heart-3-line'}
                        aria-hidden="true"
                      ></i>
                    </button>
                    <span className="action-count">{displayLikes >= 1000 ? `${(displayLikes / 1000).toFixed(1)}k` : displayLikes}</span>
                  </div>

                  {/* Save Later Button */}
                  <div className="sidebar-action-item">
                    <button
                      type="button"
                      className={`action-icon-circle ${isSaved ? 'saved' : ''}`}
                      onClick={() => {
                        toggleSave(reel._id)
                        setToast(isSaved ? 'Removed from saved' : 'Saved')
                      }}
                      aria-label={isSaved ? `Remove ${reel.name} from saved` : `Save ${reel.name}`}
                      aria-pressed={isSaved}
                    >
                      <i
                        className={isSaved ? 'ri-bookmark-3-fill' : 'ri-bookmark-3-line'}
                        aria-hidden="true"
                      ></i>
                    </button>
                    <span className="action-count">{isSaved ? 'Saved' : 'Save'}</span>
                  </div>

                  {/* Comment Button */}
                  <div className="sidebar-action-item">
                    <button
                      type="button"
                      className="action-icon-circle"
                      onClick={() => { setShowComments(true); setShowStorePopup(false) }}
                      aria-label={`Comments on ${reel.name}`}
                    >
                      <i className="ri-chat-3-line" aria-hidden="true"></i>
                    </button>
                    <span className="action-count">
                      {(reel.commentsCount || 0) + (comments[reel._id] || []).length}
                    </span>
                  </div>

                  {/* Visit Store Side Button */}
                  <div className="sidebar-action-item">
                    <button
                      type="button"
                      className="action-icon-circle store-action-icon"
                      aria-label={`Open the menu for ${reel.foodPartner?.name || 'this kitchen'}`}
                      onClick={() => {
                        const pId = typeof reel.foodPartner === 'object' ? reel.foodPartner?._id || reel.foodPartner?.name : reel.foodPartner || 'Sweet Cravings'
                        navigate(`/store/${encodeURIComponent(pId)}`, { state: { partner: reel.foodPartner, reel } })
                      }}
                    >
                      <i className="ri-shopping-bag-3-line" aria-hidden="true"></i>
                    </button>
                    <span className="action-count">Store</span>
                  </div>

                  {/* Share Icon */}
                  <div className="sidebar-action-item">
                    <button
                      type="button"
                      className="action-icon-circle"
                      onClick={() => shareReel(reel)}
                      aria-label={`Share ${reel.name}`}
                    >
                      <i className="ri-send-plane-line" aria-hidden="true"></i>
                    </button>
                    <span className="action-count">Share</span>
                  </div>

                  {/* Spinning Audio Vinyl Disc */}
                  <div className="sidebar-action-item">
                    <div
                      className={`spinning-music-disc ${isActive ? 'spinning' : ''}`}
                      aria-hidden="true"
                    >
                      <div className="disc-inner">
                        <i className="ri-music-fill"></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Floating Scroll Nav Dots */}
        <div className="mobile-dots-indicator">
          {reels.map((reel, i) => (
            <button
              type="button"
              key={reel._id || i}
              className={`mobile-dot ${i === currentIndex ? 'active' : ''}`}
              onClick={() => scrollToIndex(i)}
              aria-label={`Go to reel ${i + 1} of ${reels.length}`}
              aria-current={i === currentIndex ? 'true' : undefined}
            />
          ))}
        </div>
      </div>

      {/* Instagram Style Comments Drawer */}
      {showComments && currentReel && (
        <div className="feed-drawer-overlay" onClick={() => setShowComments(false)}>
          <div
            className="feed-drawer insta-comments-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Comments"
            onClick={e => e.stopPropagation()}
          >
            <div className="feed-drawer-header">
              <div className="drawer-handle-bar"></div>
              <h3>Comments ({((currentReel.commentsCount || 0) + (comments[currentReel._id] || []).length)})</h3>
              <button
                type="button"
                className="feed-drawer-close"
                aria-label="Close"
                onClick={() => setShowComments(false)}
              >
                <i className="ri-close-line" aria-hidden="true"></i>
              </button>
            </div>

            <div className="feed-comments-list">
              {(comments[currentReel._id] || []).length === 0 ? (
                <div className="feed-no-comments">
                  <i className="ri-chat-heart-line"></i>
                  <p>No comments yet. Be the first to say something.</p>
                </div>
              ) : (
                (comments[currentReel._id] || []).map((c, i) => (
                  <div className="feed-comment-item" key={i}>
                    <div className="feed-comment-avatar">
                      <i className="ri-user-smile-line"></i>
                    </div>
                    <div className="feed-comment-body">
                      <p className="comment-user"><strong>@foodie_user</strong> {c.text}</p>
                      <span className="feed-comment-time">{c.time}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="feed-comment-input-row">
              <input
                type="text"
                placeholder={`Say something about ${currentReel.name}`}
                aria-label="Write a comment"
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addComment(currentReel._id)}
              />
              <button
                type="button"
                onClick={() => addComment(currentReel._id)}
                aria-label="Post comment"
                disabled={!commentText.trim()}
              >
                <i className="ri-send-plane-2-fill" aria-hidden="true"></i>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Visit Store Modal Popup */}
      {showStorePopup && currentReel && (
        <div className="feed-drawer-overlay" onClick={() => setShowStorePopup(false)}>
          <div style={{ width: '92%', maxWidth: '480px', margin: 'auto' }} onClick={e => e.stopPropagation()}>
            <StoreProfileCard 
              partnerId={typeof currentReel.foodPartner === 'object' ? currentReel.foodPartner?._id : currentReel.foodPartner}
              initialPartner={typeof currentReel.foodPartner === 'object' ? currentReel.foodPartner : null}
              allReels={reels}
              onClose={() => setShowStorePopup(false)}
              onSelectVideo={(food) => {
                const targetIdx = reels.findIndex(r => r._id === food._id || r.name === food.name)
                if (targetIdx !== -1) {
                  setCurrentIndex(targetIdx)
                }
                setShowStorePopup(false)
              }}
            />
          </div>
        </div>
      )}

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="logout-modal-overlay" onClick={() => setShowLogoutModal(false)}>
          <div
            className="logout-modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="signout-title"
            onClick={e => e.stopPropagation()}
          >
            <div className="logout-modal-icon-wrapper">
              <i className="ri-logout-box-r-line"></i>
            </div>
            <h3 className="logout-modal-title" id="signout-title">Sign out of Reel Food?</h3>
            <p className="logout-modal-message">
              Your liked and saved dishes stay on your account.
            </p>
            <div className="logout-modal-actions">
              <button 
                className="logout-modal-btn cancel-btn" 
                onClick={() => setShowLogoutModal(false)}
              >
                Stay signed in
              </button>
              <button
                className="logout-modal-btn confirm-btn"
                onClick={confirmLogout}
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmations. aria-live means a screen reader hears them too. */}
      {/* Hinglish: Action ka confirmation message — screen reader bhi padh leta hai. */}
      {/* Asked for only at the moment a visitor reaches for something that
          needs an account. Signing in refreshes the session in place, so they
          carry on from the same reel.
          Hinglish: Sirf tab dikhta hai jab bina account wala aisa kuch karne
          jaye jiske liye account chahiye. */}
      {signInFor && (
        <SignInPrompt
          action={signInFor}
          onClose={() => { setSignInFor(null); refreshSession() }}
        />
      )}

      <div className="feed-toast-slot" aria-live="polite" role="status">
        {toast && <p className="feed-toast">{toast}</p>}
      </div>

      {/* While the first request is in flight the feed is showing sample
          reels, so it says so rather than swapping them out silently. */}
      {/* Hinglish: Jab tak asli reels load ho rahi hain, feed sample reels dikha raha
          hai — ye chupchap badalne ki jagah saaf bata deta hai. */}
      {loadingReels && (
        <p className="feed-loading-note" role="status">
          <i className="ri-loader-4-line ri-spin" aria-hidden="true"></i>
          Loading reels from kitchens near you
        </p>
      )}
    </div>
  )
}

export default UserFeed
