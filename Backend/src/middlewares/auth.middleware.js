/**
 * FILE: src/middlewares/auth.middleware.js
 * ============================================================================
 * English:
 * Route guards. Both read the signed `token` cookie, verify it against
 * JWT_SECRET, confirm the account still exists, and attach it to the request.
 *
 *   isPartnerAuthorized -> restaurant/partner-only routes, sets req.partner
 *   isUserAuthorized    -> diner-only routes, sets req.user
 *
 * Both accounts share one cookie name, so the guards must also check WHICH kind
 * of account the token belongs to. Tokens now carry a `role` claim; tokens
 * issued before this change have no role, so the guard falls back to a database
 * lookup of the matching collection. That keeps existing sessions working
 * without letting a partner token pass a user-only route, or the reverse.
 *
 * Hinglish (Crux):
 * Ye do guards hain. Dono cookie se JWT nikal kar verify karte hain aur check
 * karte hain ki account abhi bhi exist karta hai. User aur partner dono ek hi
 * cookie name use karte hain, isliye token ka `role` bhi check hota hai — warna
 * partner ka token user-only route par chal jata, jo galat hai. Purane tokens
 * me role nahi hai, un ke liye database lookup se pata lagate hain.
 * ============================================================================
 */

const jwt = require('jsonwebtoken');
const Partner = require('../models/partnerSchema');
const User = require('../models/userSchema');
const { JWT_SECRET } = require('../config/env');

/**
 * verifyToken
 * English: Returns the decoded payload of the request's session cookie, or null
 *          when there is no token or the signature/expiry check fails.
 * Hinglish: Cookie ka token verify karke payload deta hai, warna null.
 */
const verifyToken = (req) => {
    const token = req.cookies?.token;
    if (!token) return null;
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch {
        // Expired or tampered token. Treated exactly like no token at all.
        // Hinglish: Token expire ya chhed-chhad kiya hua hai — token na hone jaisa.
        return null;
    }
};

/**
 * isPartnerAuthorized Middleware
 * English: Allows the request through only for a signed-in food partner.
 * Hinglish (Crux): Sirf logged-in restaurant partner ko aage jaane deta hai.
 */
const isPartnerAuthorized = async (req, res, next) => {
    const decoded = verifyToken(req);
    if (!decoded?.id) {
        return res.status(401).json({ message: "Unauthorized: please sign in as a partner" });
    }
    // A token explicitly issued to a diner must never satisfy a partner route.
    // Hinglish: Diner ke token se partner route kabhi nahi khulna chahiye.
    if (decoded.role && decoded.role !== 'partner') {
        return res.status(403).json({ message: "Forbidden: this action is for food partners" });
    }
    try {
        const partner = await Partner.findById(decoded.id);
        if (!partner) {
            return res.status(401).json({ message: "Unauthorized: partner account not found" });
        }
        req.partner = partner;
        next();
    } catch (error) {
        console.error("Partner auth error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

/**
 * isUserAuthorized Middleware
 * English: Allows the request through only for a signed-in diner, and attaches
 *          the account to req.user. Routes that act on "the current user's"
 *          data must use this, and must take the identity from req.user only —
 *          never from a request header or body field, which a caller controls.
 * Hinglish (Crux): Sirf logged-in diner ko aage jaane deta hai aur req.user set
 *           karta hai. User ki identity sirf yahan se leni hai, request ke
 *           header ya body se kabhi nahi — wo caller khud bhej sakta hai.
 */
const isUserAuthorized = async (req, res, next) => {
    const decoded = verifyToken(req);
    if (!decoded?.id) {
        return res.status(401).json({ message: "Unauthorized: please sign in to continue" });
    }
    if (decoded.role && decoded.role !== 'user') {
        return res.status(403).json({ message: "Forbidden: sign in with a diner account" });
    }
    try {
        const user = await User.findById(decoded.id).select('-password');
        if (!user) {
            return res.status(401).json({ message: "Unauthorized: user account not found" });
        }
        req.user = user;
        next();
    } catch (error) {
        console.error("User auth error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

// `module.exports = isPartnerAuthorized` keeps the original default-style import
// (`require('../middlewares/auth.middleware')`) working in food.routes.js.
// Hinglish: Purana import na toote isliye default export partner guard hi hai.
module.exports = isPartnerAuthorized;
module.exports.isPartnerAuthorized = isPartnerAuthorized;
module.exports.isUserAuthorized = isUserAuthorized;
module.exports.verifyToken = verifyToken;
