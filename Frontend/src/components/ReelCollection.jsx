/**
 * FILE: src/components/ReelCollection.jsx
 * ============================================================================
 * English:
 * One collection page, used for both "Reels you liked" and "Saved for later".
 *
 * The two pages were 658 lines of near-identical markup with 56 inline style
 * blocks between them. Only the endpoint, the timestamp field and the labels
 * ever differed, so they are configuration here rather than duplicated code.
 * Styling lives in the stylesheet under the `rc-` prefix.
 *
 * Hinglish (Crux):
 * Liked aur Saved — dono pages ke liye ek hi component.
 * Pehle dono files me ek jaisa 658 line ka code aur 56 inline style blocks the.
 * Farq sirf API endpoint, timestamp field aur labels ka tha, to woh yahan
 * config bana diye gaye hain. Saari styling stylesheet me `rc-` prefix ke saath hai.
 * ============================================================================
 */

import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_BASE_URL } from '../config/api'

/**
 * What differs between the two collections.
 * Hinglish: Dono collections me jo farq hai, sirf yahi hai.
 */
const collections = {
  liked: {
    title: 'Reels you liked',
    listEndpoint: '/food/user/liked',
    listKey: 'likedItems',
    toggleEndpoint: (id) => `/food/${id}/like`,
    timeField: 'likedAt',
    timeVerb: 'Liked',
    icon: 'ri-heart-3-fill',
    removeIcon: 'ri-heart-dislike-line',
    removeLabel: 'Remove from liked',
    accentClass: 'rc-accent-chilli',
    emptyHeading: 'Nothing liked yet',
    emptyBody: 'Tap the heart on a reel and it will show up here.',
    otherPath: '/user/saved',
    otherLabel: 'Saved',
    otherIcon: 'ri-bookmark-3-line'
  },
  saved: {
    title: 'Saved for later',
    listEndpoint: '/food/user/saved',
    listKey: 'savedItems',
    toggleEndpoint: (id) => `/food/${id}/save`,
    timeField: 'savedAt',
    timeVerb: 'Saved',
    icon: 'ri-bookmark-3-fill',
    removeIcon: 'ri-bookmark-slash-line',
    removeLabel: 'Remove from saved',
    accentClass: 'rc-accent-chalk',
    emptyHeading: 'Nothing saved yet',
    emptyBody: 'Tap the bookmark on a reel to keep it for later.',
    otherPath: '/user/liked',
    otherLabel: 'Liked',
    otherIcon: 'ri-heart-3-line'
  }
}

/**
 * formatTimeAgo Helper
 * English: Turns a timestamp into a short relative interval.
 * Hinglish (Crux): Timestamp ko chhote readable format me badalta hai.
 */
const formatTimeAgo = (dateStr) => {
  if (!dateStr) return 'recently'
  const date = new Date(dateStr)
  const diffMins = Math.floor((new Date() - date) / 60000)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffMins < 1) return 'just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })
}

const ReelCollection = ({ kind }) => {
  const config = collections[kind]
  const navigate = useNavigate()

  // The reels in this collection.
  // Hinglish: Is collection ki reels.
  const [items, setItems] = useState([])

  // True until the first request settles.
  // Hinglish: Pehli request poori hone tak true.
  const [loading, setLoading] = useState(true)

  // Set when the request fails, so the page can say so instead of looking empty.
  // Hinglish: Request fail ho to page khali dikhne ki jagah saaf bata deta hai.
  const [failed, setFailed] = useState(false)

  // The reel open in the player, or null.
  // Hinglish: Player me khuli reel, ya null.
  const [playing, setPlaying] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setFailed(false)
    try {
      const res = await fetch(`${API_BASE_URL}${config.listEndpoint}`, {
        credentials: 'include'
      })

      // These collections belong to one signed-in diner, so the backend now
      // requires a session. Without one there is nothing to show and nothing
      // to retry — send them to sign in instead of an empty grid.
      // Hinglish: Ye collections ek logged-in diner ke apne hain, isliye backend
      // ab session maangta hai. Login na ho to khali grid dikhane ka matlab
      // nahi — seedha login page par bhej dete hain.
      if (res.status === 401 || res.status === 403) {
        navigate('/user/login')
        return
      }

      const data = await res.json()
      setItems(data[config.listKey] || [])
    } catch (err) {
      console.error(`Could not load ${kind} reels:`, err)
      setItems([])
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }, [config.listEndpoint, config.listKey, kind, navigate])

  useEffect(() => {
    window.scrollTo(0, 0)
    load()
  }, [load])

  // Escape closes the player.
  // Hinglish: Escape dabane par player band.
  useEffect(() => {
    if (!playing) return
    const onEscape = (event) => {
      if (event.key === 'Escape') setPlaying(null)
    }
    window.addEventListener('keydown', onEscape)
    return () => window.removeEventListener('keydown', onEscape)
  }, [playing])

  /**
   * remove Handler
   * English: Toggles the like or save off, then drops the card from the list.
   * Hinglish (Crux): Like ya save hata deta hai, phir card list se nikal deta hai.
   */
  const remove = async (foodId, event) => {
    if (event) event.stopPropagation()
    try {
      const res = await fetch(`${API_BASE_URL}${config.toggleEndpoint(foodId)}`, {
        method: 'POST',
        credentials: 'include'
      })

      // The session expired while the page was open: keep the card, since the
      // removal did not happen on the server.
      // Hinglish: Page khula tha aur session expire ho gaya — card hataate
      // nahi, kyunki server par kuch remove hua hi nahi.
      if (res.status === 401 || res.status === 403) {
        navigate('/user/login')
        return
      }

      setItems((prev) => prev.filter((item) => (item.food?._id || item._id) !== foodId))
      if (playing && playing._id === foodId) setPlaying(null)
    } catch (err) {
      console.error(`Could not ${config.removeLabel.toLowerCase()}:`, err)
    }
  }

  return (
    <div className={`rc-page ${config.accentClass}`}>
      <nav className="rc-bar">
        <button type="button" className="rc-back" onClick={() => navigate('/feed')}>
          <i className="ri-arrow-left-line" aria-hidden="true"></i>
          Back to the feed
        </button>

        <h1 className="rc-title">
          <i className={`${config.icon} rc-title-icon`} aria-hidden="true"></i>
          {config.title}
        </h1>

        <button
          type="button"
          className="rc-switch"
          onClick={() => navigate(config.otherPath)}
        >
          <i className={config.otherIcon} aria-hidden="true"></i>
          {config.otherLabel}
        </button>
      </nav>

      <main className="rc-main">
        <p className="rc-count" role="status">
          {loading
            ? 'Loading'
            : `${items.length} ${items.length === 1 ? 'reel' : 'reels'}`}
        </p>

        {loading ? (
          <ul className="rc-grid">
            {Array.from({ length: 6 }).map((_, index) => (
              <li key={index} className="rc-card rc-card-skeleton" aria-hidden="true"></li>
            ))}
          </ul>
        ) : failed ? (
          <div className="rc-blank">
            <h2>That did not load</h2>
            <p>Check your connection and try again.</p>
            <button type="button" className="rc-blank-btn" onClick={load}>
              Try again
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="rc-blank">
            <h2>{config.emptyHeading}</h2>
            <p>{config.emptyBody}</p>
            <button
              type="button"
              className="rc-blank-btn"
              onClick={() => navigate('/feed')}
            >
              Browse reels
            </button>
          </div>
        ) : (
          <ul className="rc-grid">
            {items.map((item, index) => {
              const food = item.food || item
              return (
                <li key={food._id || index} className="rc-card">
                  <button
                    type="button"
                    className="rc-card-open"
                    onClick={() => setPlaying(food)}
                    aria-label={`Play ${food.name || 'this reel'}`}
                  >
                    {food.videoUrl ? (
                      <video
                        className="rc-card-video"
                        src={food.videoUrl}
                        preload="metadata"
                        muted
                        loop
                        playsInline
                        onMouseOver={(e) => {
                          const attempt = e.target.play()
                          if (attempt && attempt.catch) attempt.catch(() => {})
                        }}
                        onMouseOut={(e) => e.target.pause()}
                      />
                    ) : (
                      <span className="rc-card-novideo">No reel</span>
                    )}

                    <span className="rc-card-play" aria-hidden="true">
                      <i className="ri-play-fill"></i>
                    </span>

                    <span className="rc-card-meta">
                      <span className="rc-card-dish">{food.name || 'Dish'}</span>
                      <span className="rc-card-row">
                        <span className="rc-card-price tabular">₹{food.price ?? '—'}</span>
                        <span className="rc-card-leader" aria-hidden="true"></span>
                        <span className="rc-card-when">
                          {config.timeVerb} {formatTimeAgo(item[config.timeField] || item.timestamp)}
                        </span>
                      </span>
                    </span>
                  </button>

                  <button
                    type="button"
                    className="rc-card-remove"
                    onClick={(e) => remove(food._id, e)}
                    aria-label={`${config.removeLabel}: ${food.name || 'this reel'}`}
                  >
                    <i className={config.removeIcon} aria-hidden="true"></i>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </main>

      {playing && (
        <div className="rc-player" onClick={() => setPlaying(null)}>
          <div
            className="rc-player-box"
            role="dialog"
            aria-modal="true"
            aria-label={playing.name || 'Reel'}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="rc-player-close"
              onClick={() => setPlaying(null)}
              aria-label="Close the player"
            >
              <i className="ri-close-line" aria-hidden="true"></i>
            </button>

            <video
              className="rc-player-video"
              src={playing.videoUrl}
              autoPlay
              controls
              loop
              playsInline
            />

            <div className="rc-player-info">
              <h2 className="rc-player-dish">{playing.name}</h2>
              {playing.description && (
                <p className="rc-player-desc">{playing.description}</p>
              )}
              <div className="rc-player-actions">
                <span className="rc-player-price tabular">₹{playing.price}</span>
                <button
                  type="button"
                  className="rc-player-remove"
                  onClick={(e) => remove(playing._id, e)}
                >
                  <i className={config.removeIcon} aria-hidden="true"></i>
                  {config.removeLabel}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ReelCollection
