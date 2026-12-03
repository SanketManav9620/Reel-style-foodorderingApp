/**
 * FILE: src/models/foodSchema.js
 * ============================================================================
 * English:
 * Mongoose schema and model definition for Food Reels and Menu Items.
 * Contains dish name, description, price, video reel URL, cuisine category,
 * reference to the owning FoodPartner, and like/save counters.
 *
 * Hinglish (Crux):
 * Ye schema khane ke items aur unke video reels ki details save karta hai:
 * item name, price, video link, restaurant reference (foodPartner) aur likes/saves count.
 * ============================================================================
 */

const mongoose = require('mongoose');

const foodSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    videoUrl: { type: String, required: true },
    imageUrl: { type: String, default: '' },
    category: { type: String, default: 'General' },
    foodPartner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Partner',
      required: true
    },
    likesCount: { type: Number, default: 0 },
    savesCount: { type: Number, default: 0 }
  },
  {
    timestamps: true
  }
);

const Food = mongoose.models.Food || mongoose.model('Food', foodSchema);
module.exports = Food;
