/**
 * FILE: src/pages/partner/PartnerDashboard.jsx
 * ============================================================================
 * English:
 * Partner Administration Dashboard.
 * Authenticated control center for restaurants and chefs:
 * 1. Fetches and displays all food items / video reels uploaded by this partner (`/food/my-items`)
 * 2. Provides interactive modal for uploading new dishes with either:
 *    - Direct video file upload via `FormData` (saved directly to disk via Multer)
 *    - Existing video URL input
 * 3. Shows catalog count metrics (total items, active video reels)
 * 4. Displays video preview cards with mouse hover auto-play and mute controls
 * 5. Handles session logout and unauthorized redirect back to `/partner/login`
 *
 * Hinglish (Crux):
 * Ye food partners aur restaurants ka Dashboard hai.
 * Yahan partner apne upload kiye gaye saare dishes aur reels dekh sakta hai,
 * naya food item aur video upload kar sakta hai (file upload ya video URL dono options),
 * aur apne account se logout kar sakta hai.
 * ============================================================================
 */

import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { API_BASE_URL } from '../../config/api'

const PartnerDashboard = () => {
  // State: list of dishes/reels created by this partner
  // Hinglish: Is partner ke saare uploaded food items ki list
  const [foodItems, setFoodItems] = useState([])

  // State: modal open/close toggle for adding new food reel
  // Hinglish: "Add Food Item" popup form ko show/hide karne ka state
  const [showAddForm, setShowAddForm] = useState(false)

  // State: modal open/close toggle for logout confirmation dialog
  // Hinglish: Logout confirmation popup ko open/close karne ka state
  const [showLogoutModal, setShowLogoutModal] = useState(false)

  // State: tracks form submission processing
  // Hinglish: Naya video upload hone ke dauran loading spinner dikhata hai
  const [loading, setLoading] = useState(false)

  // State: tracks initial page data fetching
  // Hinglish: Dashboard open hote hi items load hone tak loading screen dikhata hai
  const [fetchLoading, setFetchLoading] = useState(true)

  // State: stores error message strings
  // Hinglish: Upload ya fetch me aayi error screen par dikhane ke liye
  const [error, setError] = useState('')

  // State: stores temporary success notification banner
  // Hinglish: Naya dish successfully add hone par green alert dikhane ke liye
  const [success, setSuccess] = useState('')

  // State: stores binary video file chosen from device file browser
  // Hinglish: Device se select ki gayi video file object (FormData me bhejte hain)
  const [videoFile, setVideoFile] = useState(null)

  // State: holds text inputs for dish metadata
  // Hinglish: Dish ka naam, description, price, category store karta hai
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    videoUrl: '',
    imageUrl: '',
    category: ''
  })

  // React Router hook for page navigation
  // Hinglish: Session expire hone par login page par redirect karne ke liye
  const navigate = useNavigate()

  // Totals a kitchen owner actually looks for. The dashboard used to show the
  // storage provider's name in this slot, which told them nothing.
  // Hinglish: Kitchen owner ke kaam ke numbers. Pehle yahan storage ka naam
  // likha tha (ImageKit.io) jo unke liye bekaar tha.
  const totalLikes = foodItems.reduce((sum, item) => sum + (item.likesCount || 0), 0)
  const totalSaves = foodItems.reduce((sum, item) => sum + (item.savesCount || 0), 0)

  /**
   * Initial effect: Fetches partner's food items on mount
   * Hinglish: Component load hote hi partner ke items backend se fetch karta hai
   */
  useEffect(() => {
    fetchFoodItems()
  }, [])

  /**
   * fetchFoodItems Function
   * English: Calls `/food/my-items` with session cookie; redirects to `/partner/login` if 401 unauthorized.
   * Hinglish (Crux): Logged-in restaurant ke saare items backend se lata hai. Agar session expire ho to login par bhejta hai.
   */
  const fetchFoodItems = async () => {
    setFetchLoading(true)
    try {
      const res = await fetch(`${API_BASE_URL}/food/my-items`, { credentials: 'include' })
      if (res.status === 401) {
        navigate('/partner/login')
        return
      }
      const data = await res.json()
      setFoodItems(data.foods || [])
    } catch {
      // Silently fail
    } finally {
      setFetchLoading(false)
    }
  }

  /**
   * handleChange Handler
   * English: Updates corresponding field in formData state and clears error message.
   * Hinglish (Crux): Form fields me type karne par state update karta hai.
   */
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
    if (error) setError('')
  }

  /**
   * handleFileChange Handler
   * English: Captures video file from `<input type="file">` and saves it to videoFile state.
   * Hinglish (Crux): File picker se select ki gayi video file ko state me save karta hai.
   */
  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setVideoFile(file)
      if (error) setError('')
    }
  }

  /**
   * handleSubmit Handler
   * English: Submits new dish item. If a video file was selected, constructs multipart `FormData`
   * containing the video file; otherwise sends JSON payload with the `videoUrl`.
   * Refreshes food list upon success.
   *
   * Hinglish (Crux):
   * Naya food item add karta hai. Agar file choose ki hai to `FormData` ke through video upload karta hai,
   * warna URL bhejta hai. Success hone par list refresh karta hai.
   */
  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      let res;

      // If a video file is selected, send multipart/form-data to ImageKit.io handler
      // Hinglish: Agar file select ki hai to multipart/form-data bhej rahe hain
      if (videoFile) {
        const bodyData = new FormData()
        bodyData.append('name', formData.name)
        bodyData.append('description', formData.description)
        bodyData.append('price', formData.price)
        bodyData.append('category', formData.category || 'General')
        bodyData.append('imageUrl', formData.imageUrl || '')
        bodyData.append('video', videoFile)

        res = await fetch(`${API_BASE_URL}/food/add`, {
          method: 'POST',
          credentials: 'include',
          body: bodyData
        })
      } else {
        // Otherwise send JSON with videoUrl text input
        // Hinglish: Agar direct video URL diya hai to JSON body bhej rahe hain
        if (!formData.videoUrl) {
          throw new Error('Please upload a video file or enter a video URL')
        }

        res = await fetch(`${API_BASE_URL}/food/add`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            ...formData,
            price: Number(formData.price)
          })
        })
      }

      let data;
      const contentType = res.headers.get('content-type')
      if (contentType && contentType.includes('application/json')) {
        data = await res.json()
      } else {
        const text = await res.text()
        if (res.status === 401) {
          throw new Error('Partner session expired. Please login again.')
        }
        throw new Error(`Server returned error (${res.status}): ${text.replace(/<[^>]*>?/gm, '').substring(0, 80)}`)
      }

      if (!res.ok) {
        throw new Error(data?.message || 'Failed to add food item')
      }

      setSuccess('🎉 Food item and video reel added successfully!')
      setFormData({ name: '', description: '', price: '', videoUrl: '', imageUrl: '', category: '' })
      setVideoFile(null)
      setShowAddForm(false)
      fetchFoodItems()
      setTimeout(() => setSuccess(''), 4000)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  /**
   * handleLogout Handler
   * English: Opens confirmation modal before ending partner session.
   * Hinglish (Crux): Logout modal ko screen par open karta hai.
   */
  const handleLogout = () => {
    setShowLogoutModal(true)
  }

  /**
   * confirmLogout Handler
   * English: Calls `/auth/partner/logout` to clear HTTP cookie and redirects to `/`.
   * Hinglish (Crux): Cookie clear karke user ko home page par redirect karta hai.
   */
  const confirmLogout = async () => {
    try {
      await fetch(`${API_BASE_URL}/auth/partner/logout`, { credentials: 'include' })
    } catch { /* ignore */ }
    setShowLogoutModal(false)
    navigate('/')
  }

  // Escape closes the add-dish form or the sign-out prompt. Before this the
  // only way out was the close button or a click on the backdrop.
  // Hinglish: Escape dabane par form ya sign-out prompt band ho jata hai.
  useEffect(() => {
    if (!showAddForm && !showLogoutModal) return
    const onEscape = (event) => {
      if (event.key !== 'Escape') return
      setShowAddForm(false)
      setShowLogoutModal(false)
    }
    window.addEventListener('keydown', onEscape)
    return () => window.removeEventListener('keydown', onEscape)
  }, [showAddForm, showLogoutModal])

  return (
    <div className="partner-dashboard">
      {/* Header */}

      <header className="pd-header">
        <Link to="/" className="feed-brand">
          <div className="feed-brand-icon pd-brand-icon">
            <i className="ri-store-2-line"></i>
          </div>
          <span>Your kitchen</span>
        </Link>
        <div className="pd-header-actions">
          <button type="button" className="pd-add-btn" onClick={() => setShowAddForm(true)}>
            <i className="ri-add-circle-line" aria-hidden="true"></i> Add a dish
          </button>
          <button type="button" className="feed-logout-btn" onClick={handleLogout}>
            <i className="ri-logout-box-r-line" aria-hidden="true"></i> Sign out
          </button>
        </div>
      </header>

      {/* Status Alerts */}
      {success && (
        <div className="pd-alert pd-alert-success" role="status">
          <i className="ri-checkbox-circle-line"></i> {success}
        </div>
      )}
      {error && (
        <div className="pd-alert pd-alert-error" role="alert">
          <i className="ri-error-warning-line"></i> {error}
        </div>
      )}

      {/* Stats Summary */}
      <dl className="pd-stats">
        <div className="pd-stat-card">
          <i className="ri-restaurant-line" aria-hidden="true"></i>
          <div>
            <dd className="tabular">{foodItems.length}</dd>
            <dt>Dishes on your menu</dt>
          </div>
        </div>
        <div className="pd-stat-card">
          <i className="ri-film-line" aria-hidden="true"></i>
          <div>
            <dd className="tabular">{foodItems.filter(f => f.videoUrl).length}</dd>
            <dt>Dishes with a reel</dt>
          </div>
        </div>
        <div className="pd-stat-card">
          <i className="ri-heart-3-line" aria-hidden="true"></i>
          <div>
            <dd className="tabular">{totalLikes.toLocaleString('en-IN')}</dd>
            <dt>Likes across your reels</dt>
          </div>
        </div>
        <div className="pd-stat-card">
          <i className="ri-bookmark-3-line" aria-hidden="true"></i>
          <div>
            <dd className="tabular">{totalSaves.toLocaleString('en-IN')}</dd>
            <dt>Times a diner saved a dish</dt>
          </div>
        </div>
      </dl>

      {/* Food Items Grid */}
      <section className="pd-section">
        <div className="pd-section-header">
          <h2>Your dishes</h2>
          <p className="pd-section-note">
            Point at a reel to play it. Each dish shows how it is doing.
          </p>
        </div>

        {fetchLoading ? (
          <div className="pd-loading">
            <i className="ri-loader-4-line ri-spin"></i>
            <p>Loading your dishes</p>
          </div>
        ) : foodItems.length === 0 ? (
          <div className="pd-empty">
            <i className="ri-restaurant-line" aria-hidden="true"></i>
            <h3>Your menu is empty</h3>
            <p>
              Add a dish with a short reel of it being made. Diners order what they
              have just watched.
            </p>
            <button type="button" className="pd-add-btn" onClick={() => setShowAddForm(true)}>
              <i className="ri-add-circle-line" aria-hidden="true"></i> Add your first dish
            </button>
          </div>
        ) : (
          <div className="pd-food-grid">
            {foodItems.map(item => (
              <div className="pd-food-card" key={item._id}>
                {item.videoUrl && (
                  <div className="pd-food-video-wrap">
                    <video
                      src={item.videoUrl}
                      muted
                      loop
                      playsInline
                      onMouseEnter={e => e.target.play()}
                      onMouseLeave={e => { e.target.pause(); e.target.currentTime = 0 }}
                    />
                    <div className="pd-food-video-overlay">
                      <i className="ri-play-circle-line"></i>
                    </div>
                  </div>
                )}
                <div className="pd-food-info">
                  <div className="pd-food-top">
                    <h3>{item.name}</h3>
                    <span className="pd-food-price">₹{item.price}</span>
                  </div>
                  <p className="pd-food-desc">{item.description}</p>
                  <div className="pd-food-tags">
                    {item.category && (
                      <span className="pd-food-category">{item.category}</span>
                    )}
                    <span className="pd-food-metric">
                      <i className="ri-heart-3-line" aria-hidden="true"></i>
                      <span className="tabular">{item.likesCount || 0}</span>
                      <span className="visually-hidden">likes</span>
                    </span>
                    <span className="pd-food-metric">
                      <i className="ri-bookmark-3-line" aria-hidden="true"></i>
                      <span className="tabular">{item.savesCount || 0}</span>
                      <span className="visually-hidden">saves</span>
                    </span>
                    {!item.videoUrl && (
                      <span className="pd-food-missing">No reel yet</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Add Food Item Modal Form */}
      {showAddForm && (
        <div className="feed-drawer-overlay" onClick={() => setShowAddForm(false)}>
          <div
            className="pd-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-dish-title"
            onClick={e => e.stopPropagation()}
          >
            <div className="pd-modal-header">
              <h2 id="add-dish-title">Add a dish</h2>
              <button
                type="button"
                className="feed-drawer-close"
                aria-label="Close"
                onClick={() => setShowAddForm(false)}
              >
                <i className="ri-close-line" aria-hidden="true"></i>
              </button>
            </div>

            <form className="pd-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="food-name">Dish name</label>
                <div className="input-wrapper">
                  <i className="ri-restaurant-line input-icon"></i>
                  <input
                    type="text"
                    id="food-name"
                    name="name"
                    className="input-control"
                    placeholder="Double cheese burger"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="food-desc">Description</label>
                <div className="input-wrapper">
                  <i className="ri-file-text-line input-icon" style={{ top: '1rem' }}></i>
                  <textarea
                    id="food-desc"
                    name="description"
                    className="input-control pd-textarea"
                    placeholder="What is in it, and how is it cooked?"
                    value={formData.description}
                    onChange={handleChange}
                    required
                    rows={3}
                  />
                </div>
              </div>

              <div className="pd-form-row">
                <div className="form-group">
                  <label htmlFor="food-price">Price in rupees</label>
                  <div className="input-wrapper">
                    <i className="ri-money-rupee-circle-line input-icon"></i>
                    <input
                      type="number"
                      id="food-price"
                      name="price"
                      className="input-control"
                      placeholder="349"
                      value={formData.price}
                      onChange={handleChange}
                      required
                      min="1"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="food-category">Category</label>
                  <div className="input-wrapper">
                    <i className="ri-price-tag-3-line input-icon"></i>
                    <input
                      type="text"
                      id="food-category"
                      name="category"
                      className="input-control"
                      placeholder="Burgers"
                      value={formData.category}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              {/* ImageKit Video File Upload */}
              <div className="form-group">
                <label htmlFor="food-reel">
                  <span>Reel of the dish</span>
                  <span className="form-hint">MP4, up to about 30 seconds</span>
                </label>
                <div className="input-wrapper">
                  <i className="ri-upload-cloud-2-line input-icon"></i>
                  <input
                    type="file"
                    id="food-reel"
                    accept="video/*"
                    className="input-control pd-file-input"
                    onChange={handleFileChange}
                  />
                </div>
                {videoFile && (
                  <p className="pd-file-chosen">
                    {videoFile.name} — {(videoFile.size / (1024 * 1024)).toFixed(1)} MB
                  </p>
                )}
              </div>

              {/* Fallback Video URL input */}
              <div className="form-group">
                <label htmlFor="food-video">
                  <span>Or paste a link to the reel</span>
                  <span className="form-hint">Use this if the upload fails</span>
                </label>
                <div className="input-wrapper">
                  <i className="ri-video-line input-icon"></i>
                  <input
                    type="text"
                    id="food-video"
                    name="videoUrl"
                    className="input-control"
                    placeholder="https://ik.imagekit.io/.../your-clip.mp4"
                    value={formData.videoUrl}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="food-image">Image URL (optional)</label>
                <div className="input-wrapper">
                  <i className="ri-image-line input-icon"></i>
                  <input
                    type="text"
                    id="food-image"
                    name="imageUrl"
                    className="input-control"
                    placeholder="https://... (optional)"
                    value={formData.imageUrl}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <button type="submit" className="btn-submit pd-submit" disabled={loading}>
                {loading ? (
                  <>
                    <i className="ri-loader-4-line ri-spin"></i> Uploading to ImageKit...
                  </>
                ) : (
                  <>
                    <i className="ri-upload-cloud-line"></i> Upload Reel & List Food
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="logout-modal-overlay" onClick={() => setShowLogoutModal(false)}>
          <div className="logout-modal-card" onClick={e => e.stopPropagation()}>
            <div className="logout-modal-icon-wrapper">
              <i className="ri-logout-box-r-line"></i>
            </div>
            <h3 className="logout-modal-title">Confirm Logout</h3>
            <p className="logout-modal-message">
              Are you sure you want to logout from Partner Dashboard?
            </p>
            <div className="logout-modal-actions">
              <button 
                className="logout-modal-btn cancel-btn" 
                onClick={() => setShowLogoutModal(false)}
              >
                No, Stay
              </button>
              <button 
                className="logout-modal-btn confirm-btn" 
                onClick={confirmLogout}
              >
                Yes, Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default PartnerDashboard
