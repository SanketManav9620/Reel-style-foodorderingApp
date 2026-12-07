/**
 * FILE: src/routes/foodpartner.routes.js
 * ============================================================================
 * English:
 * Route definitions for fetching food partner profile data and their associated reels.
 *
 * Hinglish (Crux):
 * Ye file restaurant/partner profile aur uske videos lene ke API routes define karti hai.
 * ============================================================================
 */

const express = require('express');
const router = express.Router();
const { getFoodpartner } = require('../controller/foodpartner.controller');

// Get food partner profile and meals by ID
// Hinglish: Partner ki ID pass karke restaurant profile aur menu items fetch karta hai
router.get('/getFoodpartner/:id', getFoodpartner);

module.exports = router;
