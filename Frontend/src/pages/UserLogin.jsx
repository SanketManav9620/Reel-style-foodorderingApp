/**
 * FILE: src/pages/UserLogin.jsx
 * ============================================================================
 * English:
 * Customer / Viewer Login Page.
 * Manages email & password state, submits credentials to `/auth/user/login` with
 * `credentials: 'include'` so HTTP-only session cookies are saved in the browser,
 * handles visual error/success alerts, and redirects authenticated users to `/feed`.
 *
 * Hinglish (Crux):
 * Ye customer/viewer ka Login page hai.
 * Email aur password input leta hai, backend ke login API ko call karta hai,
 * cookie save karwata hai aur success hone par user ko `/feed` page par bhej deta hai.
 * ============================================================================
 */

import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { API_BASE_URL } from '../config/api'

const UserLogin = () => {
  // State: stores form field inputs (email and password)
  // Hinglish: Input fields me user jo likh raha hai use store karta hai
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })

  // State: controls password visibility toggle (show / hide password text)
  // Hinglish: Password ko dikhana ya chupana (eye icon toggle)
  const [showPassword, setShowPassword] = useState(false)

  // State: tracks API request in-flight to display loading spinner and disable submit button
  // Hinglish: Jab tak server se response na aaye tab tak button ko disable aur loading state me rakhta hai
  const [loading, setLoading] = useState(false)

  // State: holds any error message from server or network failure
  // Hinglish: Login fail hone par error message screen par dikhane ke liye
  const [error, setError] = useState('')

  // State: holds success message before redirecting
  // Hinglish: Login successful hone par confirmation message show karne ke liye
  const [success, setSuccess] = useState('')

  // React Router hook for programmatic page navigation
  // Hinglish: Code ke through dusre page par redirect karne ke liye hook
  const navigate = useNavigate()

  /**
   * handleChange Handler
   * English: Dynamically updates formData state as user types into input fields and clears errors.
   * Hinglish (Crux): Jaise hi user input field me type karega, state update hogi aur purana error gayab ho jayega.
   */
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
    if (error) setError('')
  }

  /**
   * handleSubmit Handler
   * English: Prevents page reload, POSTs credentials to backend auth API with cookies included,
   * handles response errors, and navigates to `/feed` upon success.
   *
   * Hinglish (Crux):
   * Form submit hone par backend API ko call karta hai. Agar password sahi hai to cookie set
   * karwake 1.5 seconds me `/feed` page par navigate kar deta hai.
   */
  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(`${API_BASE_URL}/auth/user/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(formData)
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(data?.message || (typeof data === 'string' ? data : 'Login failed. Please check your credentials.'))
      }

      setSuccess('Signed in. Taking you to the feed.')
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
      {/* Return to landing page button */}
      {/* Hinglish: Wapas home page par jane ka button */}
      <Link to="/" className="nav-home-btn">
        <i className="ri-arrow-left-line"></i> Back to the board
      </Link>

      <div className="auth-card">
        {/* Card Header */}
        <div className="auth-header">
          <div className="auth-brand-badge">
            <i className="ri-user-3-line"></i> Diner account
          </div>
          <h1>Welcome back</h1>
          <p>Sign in to pick up the reels and saved dishes you left off on.</p>
        </div>

        {/* Error Alert Box (conditionally rendered) */}
        {/* Hinglish: Agar error state me message hai to red alert box dikhega */}
        {error && (
          <div className="auth-alert auth-alert-error" role="alert">
            <i className="ri-error-warning-line"></i> {error}
          </div>
        )}

        {/* Success Alert Box (conditionally rendered) */}
        {/* Hinglish: Agar success message hai to green confirmation alert box dikhega */}
        {success && (
          <div className="auth-alert auth-alert-success" role="status">
            <i className="ri-checkbox-circle-line"></i> {success}
          </div>
        )}

        {/* Login Form */}
        <form className="auth-form" onSubmit={handleSubmit}>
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

                autoComplete="current-password"
                className="input-control"
                placeholder="Enter your password"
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

          {/* Submit button with loading spinner */}
          {/* Hinglish: Submit button jo loading state me spinner dikhata hai */}
          <button type="submit" className="btn-submit" disabled={loading} aria-busy={loading}>
            {loading ? (
              <>
                <i className="ri-loader-4-line ri-spin"></i> Signing in
              </>
            ) : (
              <>
                Sign in
              </>
            )}
          </button>
        </form>

        {/* Footer links to switch to Register or Partner mode */}
        {/* Hinglish: Signup karne ya restaurant partner portal switch karne ke links */}
        <div className="auth-footer">
          <p>
            New here?{' '}
            <Link to="/user/register">Create an account</Link>
          </p>
          <div className="role-switcher-banner">
            Run a kitchen?{' '}
            <Link to="/partner/login">Sign in as a kitchen</Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default UserLogin
