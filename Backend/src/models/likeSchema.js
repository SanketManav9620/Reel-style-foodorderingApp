/**
 * FILE: src/models/likeSchema.js
 * ============================================================================
 * English:
 * Mongoose schema and model for tracking reel "Likes" per user.
 * Employs a compound unique index on `{ user, foodId }` to strictly prevent
 * duplicate likes, with automatic timestamps for chronological activity logs.
 *
 * Hinglish (Crux):
 * Ye schema user dwara like kiye gaye reels ka record rakhta hai.
 * Unique compound index lagaya gaya hai taaki ek user ek video ko duplicate like na kar sake.
 * ============================================================================
 */

const mongoose = require('mongoose');

const likeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    foodId: {
      type: String,
      required: true
    },
    food: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Food',
      required: false
    }
  },
  {
    timestamps: true
  }
);

// Compound index to prevent duplicate likes per user and foodId
// Hinglish: Ek user ek reel ko do baar like na kare isliye compound index
likeSchema.index({ user: 1, foodId: 1 }, { unique: true });

const Like = mongoose.models.Like || mongoose.model('Like', likeSchema);
module.exports = Like;

