/**
 * FILE: src/models/userSchema.js
 * ============================================================================
 * English:
 * Mongoose schema and model definition for standard Users (customers/viewers).
 * Stores unique username, unique email address, and hashed password.
 *
 * Hinglish (Crux):
 * Ye schema normal users (food reel dekhne wale consumers) ka data define karta hai:
 * username, email aur bcrypt hashed password.
 * ============================================================================
 */

const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }
  },
  {
    timestamps: true
  }
);

const User = mongoose.models.User || mongoose.model('User', userSchema);
module.exports = User;

