/**
 * FILE: src/pages/PartnerLogin.jsx
 * ============================================================================
 * English:
 * Food Partner (Restaurant / Chef) Login Page.
 * Collects partner business email and password, submits credentials to `/auth/partner/login`
 * with cookies enabled, sets JWT token in session, and redirects to `/partner/dashboard`.
 *
 * Hinglish (Crux):
 * Ye food restaurants aur chefs ka Login page hai.
 * Yahan restaurant email aur password enter karke login karta hai aur backend se
 * authenticate hokar `/partner/dashboard` par redirect ho jata hai.
 * ============================================================================
 */

import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { API_BASE_URL } from '../config/api'

const PartnerLogin = () => {
  // State: stores partner login credentials (email and password)
  // Hinglish: Partner ke input kiye gaye email aur password ka state
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })

  // State: toggles password visibility (masked vs plain text)
  // Hinglish: Password dekhne ya chupane ka toggle state
  const [showPassword, setShowPassword] = useState(false)

  // State: tracks network request to render loading indicator
  // Hinglish: Login process chalte waqt spinner show karne aur double click rokne ke liye
  const [loading, setLoading] = useState(false)

  // State: holds server error messages
  // Hinglish: Galat credentials ya server error aane par message display karne ke liye
  const [error, setError] = useState('')

  // State: holds success message prior to navigation
  // Hinglish: Login successful hone par confirmation message
  const [success, setSuccess] = useState('')

  // React Router hook for navigating between routes
  // Hinglish: Dashboard par redirect karne ke liye hook
  const navigate = useNavigate()

  /**
   * handleChange Handler
   * English: Synchronizes controlled input value with formData state and clears active errors.
   * Hinglish (Crux): Field me type karne par state update karta hai aur error hata deta hai.
   */
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
    if (error) setError('')
  }

  /**
   * handleSubmit Handler
   * English: Posts partner credentials to `/auth/partner/login`, validates response,
   * saves session cookie, and navigates to `/partner/dashboard`.
   *
   * Hinglish (Crux):
   * Partner credentials backend ko bhejta hai aur sahi hone par `/partner/dashboard` par bhejta hai.
   */
  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(`${API_BASE_URL}/auth/partner/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(formData)
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(data?.message || (typeof data === 'string' ? data : 'Login failed. Please check your partner credentials.'))
      }

      setSuccess('Partner Login successful! Redirecting to dashboard...')
      setTimeout(() => {
        navigate('/partner/dashboard')
      }, 1500)
    } catch (err) {
      setError(err.message || 'Failed to connect to backend server.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page-container partner-mode">
      {/* Return to landing page button */}
      {/* Hinglish: Home page par jane ka link */}
      <Link to="/" className="nav-home-btn">
        <i className="ri-arrow-left-line"></i> Back to the board
      </Link>

      <div className="auth-card">
        {/* Header */}
        <div className="auth-header">
          <div className="auth-brand-badge">
            <i className="ri-store-3-line"></i> Food Partner Portal
          </div>
          <h1>Kitchen sign in</h1>
          <p>Post reels, price your dishes, and see how each one is doing.</p>
        </div>

        {/* Error Alert Box */}
        {/* Hinglish: Error message banner */}
        {error && (
          <div className="auth-alert auth-alert-error" role="alert">
            <i className="ri-error-warning-line"></i> {error}
          </div>
        )}

        {/* Success Alert Box */}
        {/* Hinglish: Success message banner */}
        {success && (
          <div className="auth-alert auth-alert-success" role="status">
            <i className="ri-checkbox-circle-line"></i> {success}
          </div>
        )}

        {/* Partner Login Form */}
        <form className="auth-form" onSubmit={handleSubmit}>
          {/* Email field */}
          <div className="form-group">
            <label htmlFor="email">Partner Email Address</label>
            <div className="input-wrapper">
              <i className="ri-mail-line input-icon"></i>
              <input
                type="email"
                id="email"
                name="email"

                autoComplete="email"
                className="input-control"
                placeholder="partner@restaurant.com"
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
                placeholder="Enter your partner password"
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
          {/* Hinglish: Submit button jo click karne par dashboard kholta hai */}
          <button type="submit" className="btn-submit" disabled={loading} aria-busy={loading}>
            {loading ? (
              <>
                <i className="ri-loader-4-line ri-spin"></i> Logging in...
              </>
            ) : (
              <>
                Access Partner Dashboard <i className="ri-arrow-right-line"></i>
              </>
            )}
          </button>
        </form>

        {/* Footer links to switch to Register or Customer login */}
        {/* Hinglish: Naya partner register karne ya customer login par switch karne ke links */}
        <div className="auth-footer">
          <p>
            Not registered as a partner yet?{' '}
            <Link to="/partner/register">Register Business</Link>
          </p>
          <div className="role-switcher-banner">
            Looking for regular customer login?{' '}
            <Link to="/user/login">User Login</Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PartnerLogin

