/**
 * FILE: src/routes/auth.routes.js
 * ============================================================================
 * English:
 * Route definitions for authentication endpoints (user & partner signup, login, logout).
 *
 * Hinglish (Crux):
 * Ye file user aur partner ke login, register aur logout ke API endpoints define karti hai.
 * ============================================================================
 */

const express = require('express');
const router = express.Router();
const authcontroller = require('../controller/auth.controller');

// User Authentication Endpoints
// Hinglish: Customer/User ke signup, login aur logout routes
// Who is the caller? Open to everyone: answers role: null for a visitor who
// is only browsing, rather than treating that as an error.
// Hinglish: Caller kaun hai? Sabke liye open — sirf browse karne wale ke liye
// role: null, usse error nahi maante.
router.get('/me', authcontroller.getCurrentSession);

router.post('/user/register', authcontroller.registerUser);
router.post('/user/login', authcontroller.loginUser);
router.get('/user/logout', authcontroller.logoutUser);

// Partner Authentication Endpoints
// Hinglish: Restaurant/Partner ke registration, login aur logout routes
router.post('/partner/register', authcontroller.registerPartner);
router.post('/partner/login', authcontroller.loginPartner);
router.get('/partner/logout', authcontroller.logoutPartner);

module.exports = router;
