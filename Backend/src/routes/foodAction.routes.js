/**
 * FILE: src/routes/foodAction.routes.js
 * ============================================================================
 * English:
 * Routes for a diner's own interactions with reels: like, save, and reading
 * back their liked/saved collections.
 *
 * Every route here is behind isUserAuthorized. Previously none of them were,
 * and the controller worked out "who is asking" from an x-user-id header or a
 * userId body field — both chosen by the caller — falling back to a shared demo
 * account. That let anyone read or delete any diner's liked and saved lists.
 *
 * Hinglish (Crux):
 * Ye routes diner ke apne like/save actions ke liye hain. Pehle inpar koi auth
 * nahi tha aur controller x-user-id header ya body se user id maan leta tha,
 * jo caller khud bhejta hai — isliye koi bhi kisi ka bhi liked/saved list padh
 * ya delete kar sakta tha. Ab sab routes login ke peeche hain.
 * ============================================================================
 */

const express = require('express');
const router = express.Router();
const { isUserAuthorized } = require('../middlewares/auth.middleware');

const {
  toggleLike,
  toggleSave,
  getLikedFoods,
  getSavedFoods,
  getUserInteractions
} = require('../controller/foodAction.controller');

// Like / unlike a reel (diner only)
// Hinglish: Reel ko like ya unlike karna — sirf logged-in diner
router.post('/:id/like', isUserAuthorized, toggleLike);

// Save / unsave a reel (diner only)
// Hinglish: Reel ko save ya unsave karna — sirf logged-in diner
router.post('/:id/save', isUserAuthorized, toggleSave);

// The signed-in diner's own collections
// Hinglish: Logged-in diner ke apne liked/saved reels
router.get('/user/liked', isUserAuthorized, getLikedFoods);
router.get('/user/saved', isUserAuthorized, getSavedFoods);
router.get('/user/interactions', isUserAuthorized, getUserInteractions);

module.exports = router;
