/**
 * FILE: src/models/partnerSchema.js
 * ============================================================================
 * English:
 * Mongoose schema and model definition for Food Partners (restaurants, cloud
 * kitchens, chefs). Stores business profile info: restaurant name, owner name,
 * contact details, address, city, cuisine type, and optional license number.
 *
 * Hinglish (Crux):
 * Ye schema restaurants aur food partners ka business data store karta hai:
 * dukan/restaurant ka naam, owner, contact number, address, city aur cuisine category.
 * ============================================================================
 */

const mongoose = require('mongoose');

const partnerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    ownerName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    cuisineType: { type: String, required: true },
    licenseNumber: { type: String, default: '' }
  },
  {
    timestamps: true
  }
);

const Partner = mongoose.models.Partner || mongoose.model('Partner', partnerSchema);
module.exports = Partner;
