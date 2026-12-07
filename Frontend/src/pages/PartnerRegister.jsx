/**
 * FILE: src/pages/PartnerRegister.jsx
 * ============================================================================
 * English:
 * Food Partner / Restaurant Registration & Onboarding Page.
 * Collects comprehensive restaurant information:
 * - Restaurant / Brand Name
 * - Owner Full Name
 * - Business Email & Phone Number
 * - City and Full Operational Address
 * - Primary Cuisine Specialization (Select Dropdown)
 * - Optional FSSAI Food License Number
 * - Account Password
 *
 * Submits payload to `/auth/partner/register`, receives session cookie, and
 * automatically routes the partner to their `/partner/dashboard`.
 *
 * Hinglish (Crux):
 * Ye naye restaurant/food partner ka registration page hai.
 * Yahan restaurant ki poori details (brand name, owner, contact number, address,
 * city, cuisine category, password) form me bhari jati hain aur partner account create hota hai.
 * ============================================================================
 */

import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { API_BASE_URL } from '../config/api'

const PartnerRegister = () => {
  // State: stores all registration fields for the food partner
  // Hinglish: Restaurant registration ke saare fields ka centralized state object
  const [formData, setFormData] = useState({
    name: '',
    ownerName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    cuisineType: 'Multi-Cuisine',
    licenseNumber: '',
    password: ''
  })

  // State: toggles password visibility
  // Hinglish: Password ko show/hide karne ka toggle
  const [showPassword, setShowPassword] = useState(false)

  // State: indicates if submission is currently in progress
  // Hinglish: Form submit hone par loading spinner dikhata hai
  const [loading, setLoading] = useState(false)

  // State: holds server error message if registration fails
  // Hinglish: Error aane par message store karta hai
  const [error, setError] = useState('')

  // State: holds success message before routing
  // Hinglish: Registration successful hone par success banner
  const [success, setSuccess] = useState('')

  // React Router hook for programmatic redirection
  // Hinglish: Form submit ke baad dashboard par bhejne ke liye hook
  const navigate = useNavigate()

  /**
   * handleChange Handler
   * English: Dynamically assigns input values to formData based on the input name attribute.
   * Hinglish (Crux): Form fields me type karne par corresponding state update karta hai aur error clear karta hai.
   */
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
    if (error) setError('')
  }

  /**
   * handleSubmit Handler
   * English: Posts comprehensive partner data to `/auth/partner/register`,
   * verifies HTTP response, and redirects to `/partner/dashboard` upon success.
   *
   * Hinglish (Crux):
   * Restaurant ki details backend ko bhejta hai. Account ban jane par 1.5 second me `/partner/dashboard` par bhej deta hai.
   */
  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(`${API_BASE_URL}/auth/partner/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(formData)
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(data?.message || (typeof data === 'string' ? data : 'Partner registration failed.'))
      }

      setSuccess('Food Partner registered successfully! Redirecting to dashboard...')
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
      {/* Return home link */}
      {/* Hinglish: Home page par jane ka link */}
      <Link to="/" className="nav-home-btn">
        <i className="ri-arrow-left-line"></i> Back to the board
      </Link>

      <div className="auth-card" style={{ maxWidth: '600px' }}>
        {/* Card Header */}
        <div className="auth-header">
          <div className="auth-brand-badge">
            <i className="ri-restaurant-2-line"></i> Partner Onboarding
          </div>
          <h1>Register your kitchen</h1>
          <p>Provide your business details to start selling on Reel Food</p>
        </div>

        {/* Error Alert Box */}
        {/* Hinglish: Error alert message */}
        {error && (
          <div className="auth-alert auth-alert-error" role="alert">
            <i className="ri-error-warning-line"></i> {error}
          </div>
        )}

        {/* Success Alert Box */}
        {/* Hinglish: Success alert message */}
        {success && (
          <div className="auth-alert auth-alert-success" role="status">
            <i className="ri-checkbox-circle-line"></i> {success}
          </div>
        )}

        {/* Multi-column Registration Form */}
        <form className="auth-form" onSubmit={handleSubmit}>
          {/* Grid Layout */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
            {/* Restaurant Name */}
            <div className="form-group">
              <label htmlFor="name">Restaurant / Brand Name *</label>
              <div className="input-wrapper">
                <i className="ri-store-2-line input-icon"></i>
                <input
                  type="text"
                  id="name"
                  name="name"

                  autoComplete="organization"
                  className="input-control"
                  placeholder="e.g. Royal Biryani House"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* Owner Full Name */}
            <div className="form-group">
              <label htmlFor="ownerName">Owner Full Name *</label>
              <div className="input-wrapper">
                <i className="ri-user-star-line input-icon"></i>
                <input
                  type="text"
                  id="ownerName"
                  name="ownerName"

                  autoComplete="name"
                  className="input-control"
                  placeholder="e.g. Chef Zaheer Khan"
                  value={formData.ownerName}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* Business Email */}
            <div className="form-group">
              <label htmlFor="email">Business Email *</label>
              <div className="input-wrapper">
                <i className="ri-mail-line input-icon"></i>
                <input
                  type="email"
                  id="email"
                  name="email"

                  autoComplete="email"
                  className="input-control"
                  placeholder="contact@restaurant.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* Phone Number */}
            <div className="form-group">
              <label htmlFor="phone">Phone Number *</label>
              <div className="input-wrapper">
                <i className="ri-phone-line input-icon"></i>
                <input
                  type="tel"
                  id="phone"
                  name="phone"

                  autoComplete="tel"
                  className="input-control"
                  placeholder="+91 98765 43210"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* City */}
            <div className="form-group">
              <label htmlFor="city">City / Region *</label>
              <div className="input-wrapper">
                <i className="ri-map-pin-2-line input-icon"></i>
                <input
                  type="text"
                  id="city"
                  name="city"

                  autoComplete="address-level2"
                  className="input-control"
                  placeholder="e.g. Bangalore, Mumbai"
                  value={formData.city}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* Cuisine Type Dropdown */}
            <div className="form-group">
              <label htmlFor="cuisineType">Cuisine Type *</label>
              <div className="input-wrapper">
                <i className="ri-restaurant-line input-icon"></i>
                <select
                  id="cuisineType"
                  name="cuisineType"
                  className="input-control"
                  value={formData.cuisineType}
                  onChange={handleChange}
                  required
                  style={{ cursor: 'pointer' }}
                >
                  <option value="Multi-Cuisine">Multi-Cuisine</option>
                  <option value="Hyderabadi Biryani">Hyderabadi Biryani</option>
                  <option value="Mughlai & North Indian">Mughlai & North Indian</option>
                  <option value="South Indian">South Indian</option>
                  <option value="American Grill & Burgers">American Grill & Burgers</option>
                  <option value="Chinese & Asian">Chinese & Asian</option>
                  <option value="Italian & Pizza">Italian & Pizza</option>
                  <option value="Bakery & Desserts">Bakery & Desserts</option>
                  <option value="Beverages & Cafe">Beverages & Cafe</option>
                </select>
              </div>
            </div>
          </div>

          {/* Full Address */}
          <div className="form-group">
            <label htmlFor="address">Full Restaurant Address *</label>
            <div className="input-wrapper">
              <i className="ri-building-line input-icon"></i>
              <input
                type="text"
                id="address"
                name="address"

                autoComplete="street-address"
                className="input-control"
                placeholder="Shop No., Street, Area Landmark"
                value={formData.address}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
            {/* FSSAI / License Number */}
            <div className="form-group">
              <label htmlFor="licenseNumber">
                Food License / FSSAI (Optional)
              </label>
              <div className="input-wrapper">
                <i className="ri-shield-check-line input-icon"></i>
                <input
                  type="text"
                  id="licenseNumber"
                  name="licenseNumber"
                  className="input-control"
                  placeholder="e.g. 12345678901234"
                  value={formData.licenseNumber}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Password */}
            <div className="form-group">
              <label htmlFor="password">Account Password *</label>
              <div className="input-wrapper">
                <i className="ri-lock-2-line input-icon"></i>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"

                  autoComplete="new-password"
                  className="input-control"
                  placeholder="Create password"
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
          </div>

          {/* Submit button */}
          {/* Hinglish: Form submit button */}
          <button type="submit" className="btn-submit" disabled={loading} aria-busy={loading}>
            {loading ? (
              <>
                <i className="ri-loader-4-line ri-spin"></i> Submitting Application...
              </>
            ) : (
              <>
                Submit Partner Registration <i className="ri-arrow-right-line"></i>
              </>
            )}
          </button>
        </form>

        {/* Footer */}
        {/* Hinglish: Login ya customer registration par switch karne ke links */}
        <div className="auth-footer">
          <p>
            Already registered as a food partner?{' '}
            <Link to="/partner/login">Log In</Link>
          </p>
          <div className="role-switcher-banner">
            Looking for regular customer sign up?{' '}
            <Link to="/user/register">User Sign Up</Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PartnerRegister

