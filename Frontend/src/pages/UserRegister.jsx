/**
 * FILE: src/pages/UserRegister.jsx
 * ============================================================================
 * English:
 * Customer / Viewer Registration Page.
 * Collects `username`, `email`, and `password`. Sends registration request to
 * `/auth/user/register` with credentials, receives HTTP-only authentication cookie,
 * provides loading and error feedback, and redirects to `/feed` upon success.
 *
 * Hinglish (Crux):
 * Ye customer/viewer ka Signup/Registration page hai.
 * Yahan username, email aur password input liye jaate hain aur backend ke register API
 * par bhej kar naya user account banaya jata hai aur automatic feed par redirect hota hai.
 * ============================================================================
 */

import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { API_BASE_URL } from '../config/api'

const UserRegister = () => {
  // State: stores registration form fields (username, email, password)
  // Hinglish: Registration form ke input data ko store karta hai
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: ''
  })

  // State: controls password visibility toggle (show / hide password text)
  // Hinglish: Password ko text ya masked bullet me dekhne ke liye toggle
  const [showPassword, setShowPassword] = useState(false)

  // State: tracks whether network submission is currently processing
  // Hinglish: API call ke dauran loading spinner dikhane aur button disable karne ke liye
  const [loading, setLoading] = useState(false)

  // State: stores error message if registration fails (e.g. email already exists)
  // Hinglish: Registration fail hone par screen par red error alert dikhata hai
  const [error, setError] = useState('')

  // State: stores success confirmation message before redirection
  // Hinglish: Account create hone par green success message dikhata hai
  const [success, setSuccess] = useState('')

  // React Router hook for programmatic page navigation
  // Hinglish: Account banne ke baad automatic feed page par bhejne ke liye
  const navigate = useNavigate()

  /**
   * handleChange Handler
   * English: Updates form state and resets visible error text on typing.
   * Hinglish (Crux): Input me likhte hi state update karta hai aur error hata deta hai.
   */
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
    if (error) setError('')
  }

  /**
   * handleSubmit Handler
   * English: Validates input, posts account details to `/auth/user/register`,
   * handles cookie reception, and triggers automatic redirect to `/feed`.
   *
   * Hinglish (Crux):
   * Form submit par backend ko call karke user create karta hai aur 1.5 seconds me `/feed` par redirect karta hai.
   */
  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(`${API_BASE_URL}/auth/user/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(formData)
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(data?.message || (typeof data === 'string' ? data : 'Registration failed.'))
      }

      setSuccess('Account created successfully! Redirecting to your feed...')
      setTimeout(() => {
        navigate('/feed')
      }, 1500)
    } catch (err) {
      setError(err.message || 'Failed to connect to backend server.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page-container user-mode">
      {/* Back to landing page button */}
      {/* Hinglish: Landing page par wapas jane ka link */}
      <Link to="/" className="nav-home-btn">
        <i className="ri-arrow-left-line"></i> Back to the board
      </Link>

      <div className="auth-card">
        {/* Header */}
        <div className="auth-header">
          <div className="auth-brand-badge">
            <i className="ri-user-add-line"></i> Create Account
          </div>
          <h1>Create your account</h1>
          <p>Save the dishes you want and order them from the video.</p>
        </div>

        {/* Error Alert Box */}
        {/* Hinglish: Error aane par alert banner */}
        {error && (
          <div className="auth-alert auth-alert-error" role="alert">
            <i className="ri-error-warning-line"></i> {error}
          </div>
        )}

        {/* Success Alert Box */}
        {/* Hinglish: Account banne par success banner */}
        {success && (
          <div className="auth-alert auth-alert-success" role="status">
            <i className="ri-checkbox-circle-line"></i> {success}
          </div>
        )}

        {/* Registration Form */}
        <form className="auth-form" onSubmit={handleSubmit}>
          {/* Username field */}
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <div className="input-wrapper">
              <i className="ri-user-line input-icon"></i>
              <input
                type="text"
                id="username"
                name="username"

                autoComplete="username"
                className="input-control"
                placeholder="Choose a unique username"
                value={formData.username}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Email field */}
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <div className="input-wrapper">
              <i className="ri-mail-line input-icon"></i>
              <input
                type="email"
                id="email"
                name="email"

                autoComplete="email"
                className="input-control"
                placeholder="name@example.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Password field */}
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-wrapper">
              <i className="ri-lock-2-line input-icon"></i>
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                name="password"

                autoComplete="new-password"
                className="input-control"
                placeholder="Create a strong password"
                value={formData.password}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
              >
                <i className={showPassword ? 'ri-eye-off-line' : 'ri-eye-line'}></i>
              </button>
            </div>
          </div>

          {/* Submit button with loading state */}
          {/* Hinglish: Form submit button */}
          <button type="submit" className="btn-submit" disabled={loading} aria-busy={loading}>
            {loading ? (
              <>
                <i className="ri-loader-4-line ri-spin"></i> Creating Account...
              </>
            ) : (
              <>
                Register Account <i className="ri-arrow-right-line"></i>
              </>
            )}
          </button>
        </form>

        {/* Footer links */}
        {/* Hinglish: Login page ya Partner registration par switch karne ke links */}
        <div className="auth-footer">
          <p>
            Already have an account?{' '}
            <Link to="/user/login">Log In</Link>
          </p>
          <div className="role-switcher-banner">
            Want to register as a Food Partner?{' '}
            <Link to="/partner/register">Partner Sign Up</Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default UserRegister

