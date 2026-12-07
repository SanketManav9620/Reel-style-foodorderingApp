/**
 * FILE: src/models/savedSchema.js
 * ============================================================================
 * English:
 * Mongoose schema and model for tracking "Saved for Later" bookmarks per user.
 * Features a compound unique index on `{ user, foodId }` to prevent redundant saves
 * and captures timestamp for sorting saved reels in chronological order.
 *
 * Hinglish (Crux):
 * Ye schema user dwara "Save Later" kiye gaye food reels ka record rakhta hai.
 * Isme user reference, foodId aur timestamp save hota hai taaki baad me Saved page me dikhe.
 * ============================================================================
 */

const mongoose = require('mongoose');

const savedSchema = new mongoose.Schema(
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

// Compound index to prevent duplicate saves per user and foodId
// Hinglish: Ek user ek hi reel ko bar bar save na kar sake isliye unique compound index
savedSchema.index({ user: 1, foodId: 1 }, { unique: true });

const SavedReel = mongoose.models.SavedReel || mongoose.model('SavedReel', savedSchema);
module.exports = SavedReel;

