/**
 * FILE: src/controller/auth.controller.js
 * ============================================================================
 * English:
 * Handles authentication and session management for both normal Users and
 * Food Partners. Manages user registration, login with bcrypt password hashing,
 * issuance of signed JWT tokens stored in HTTP-only cookies, and cookie invalidation on logout.
 *
 * Hinglish (Crux):
 * Ye file Users aur Food Partners dono ke login, signup aur logout ka pura logic
 * handle karti hai. Password ko hash karti hai, JWT token generate karke secure
 * cookie me set karti hai aur logout par cookie delete karti hai.
 * ============================================================================
 */

const User = require('../models/userSchema');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const Partner = require('../models/partnerSchema');
const { JWT_SECRET, JWT_EXPIRES_IN, SESSION_MAX_AGE_MS, isProduction } = require('../config/env');
const { verifyToken } = require('../middlewares/auth.middleware');

/**
 * getCookieOptions Helper
 * English: Configures secure and cross-site cookie attributes depending on the environment.
 * Hinglish (Crux): Production aur local environment ke according secure cookie settings return karta hai.
 */
const getCookieOptions = () => ({
    httpOnly: true,
    sameSite: isProduction ? 'none' : 'lax',
    secure: isProduction,
    path: '/',
    maxAge: SESSION_MAX_AGE_MS
});

/**
 * issueSession
 * English: Signs a session token for one account and sets it as the cookie.
 *          The payload carries a `role`, so a guard can tell a diner's token
 *          from a partner's without a database lookup — previously both were
 *          just { id }, indistinguishable to any route that checked.
 * Hinglish (Crux): Account ke liye token bana kar cookie me set karta hai.
 *          Payload me `role` bhi hai, isliye diner aur partner ke token alag
 *          pehchane ja sakte hain — pehle dono sirf { id } the.
 */
const issueSession = (res, id, role) => {
    const token = jwt.sign({ id, role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    res.cookie("token", token, getCookieOptions());
};

/**
 * isFilled
 * English: Rejects a missing or blank required field before it reaches bcrypt
 *          or Mongoose, which would otherwise surface as an opaque 500.
 * Hinglish: Khaali field pehle hi rok deta hai, warna 500 error aata tha.
 */
const isFilled = (value) => typeof value === 'string' && value.trim().length > 0;

const MIN_PASSWORD_LENGTH = 8;

/**
 * registerUser Controller
 * English: Creates a new viewer user account with hashed password, generates JWT, and sends cookie.
 * Hinglish (Crux): Naye customer/user ka account create karta hai, password encrypt karta hai aur login token cookie me bhejta hai.
 */
const registerUser = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Reject blank or too-short input before hashing or writing.
        // Hinglish: Khaali ya chhota password pehle hi reject kar dete hain.
        if (![username, email, password].every(isFilled)) {
            return res.status(400).json({ message: "Username, email and password are all required" });
        }
        if (password.length < MIN_PASSWORD_LENGTH) {
            return res.status(400).json({
                message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters long`
            });
        }

        const ifUserAlreadyExists = await User.findOne({ email });
        if (ifUserAlreadyExists) {
            res.status(400).json({ message: "Error: user already exists" });
            return;
        }

        const hashPassword = await bcrypt.hash(password, 10);
        const newUser = await User.create({
            username,
            email,
            password: hashPassword
        });

        issueSession(res, newUser._id, 'user');

        return res.status(201).json({
            _id: newUser._id,
            username: newUser.username,
            email: newUser.email
        });
    } catch (error) {
        // A username or email already taken reaches here as a unique-index
        // violation; it is the caller's input, not a server fault.
        // Hinglish: Username/email already liya hua ho to ye 400 hai, 500 nahi.
        if (error.code === 11000) {
            const field = Object.keys(error.keyPattern || { account: 1 })[0];
            return res.status(400).json({ message: `That ${field} is already taken` });
        }
        console.error("Register error:", error);
        res.status(500).json({ message: "Error: user not registered" });
    }
};

/**
 * loginUser Controller
 * English: Authenticates user credentials, verifies bcrypt password hash, and issues session JWT cookie.
 * Hinglish (Crux): User ka email aur password check karta hai. Agar match ho gaya to JWT cookie set karke login success response bhejta hai.
 */
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (![email, password].every(isFilled)) {
            return res.status(400).json({ message: "Email and password are required" });
        }

        const user = await User.findOne({ email });

        if (!user) {
            res.status(401).json({ message: "Invalid credentials" });
            return;
        }
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            res.status(401).json({ message: "Invalid credentials" });
            return;
        }
        issueSession(res, user._id, 'user');
        res.status(201).json({
            message: "Login successful",
            _id: user._id,
            username: user.username
        });
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

/**
 * logoutUser Controller
 * English: Invalidates user authentication session by clearing the JWT token cookie.
 * Hinglish (Crux): User ka session token cookie se clear kar deta hai taaki wo logout ho jaye.
 */
const logoutUser = async (req, res) => {
    res.clearCookie("token", getCookieOptions());
    res.status(200).json({ message: "Logout successful" });
    return;
};

/**
 * registerPartner Controller
 * English: Registers a new Food Partner / Restaurant profile, hashes password, and creates session.
 * Hinglish (Crux): Naye food restaurant/partner ko register karta hai (details jaise address, city, cuisine type save karta hai).
 */
const registerPartner = async (req, res) => {
    try {
        const { name, ownerName, email, password, phone, address, city, cuisineType, licenseNumber } = req.body;

        // Every field the schema marks required, checked before hashing.
        // Hinglish: Schema ke saare required fields pehle hi check kar lete hain.
        const requiredFields = { name, ownerName, email, password, phone, address, city, cuisineType };
        const missing = Object.keys(requiredFields).filter(key => !isFilled(requiredFields[key]));
        if (missing.length) {
            return res.status(400).json({ message: `Missing required field(s): ${missing.join(', ')}` });
        }
        if (password.length < MIN_PASSWORD_LENGTH) {
            return res.status(400).json({
                message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters long`
            });
        }

        const ifPartnerAlreadyExists = await Partner.findOne({ email });
        if (ifPartnerAlreadyExists) {
            res.status(400).json({ message: "Error: partner email already exists" });
            return;
        }

        const hashPassword = await bcrypt.hash(password, 10);
        const newPartner = await Partner.create({
            name,
            ownerName,
            email,
            password: hashPassword,
            phone,
            address,
            city,
            cuisineType,
            licenseNumber: licenseNumber || ""
        });

        issueSession(res, newPartner._id, 'partner');

        return res.status(201).json({
            _id: newPartner._id,
            name: newPartner.name,
            ownerName: newPartner.ownerName,
            email: newPartner.email,
            phone: newPartner.phone,
            address: newPartner.address,
            city: newPartner.city,
            cuisineType: newPartner.cuisineType,
            licenseNumber: newPartner.licenseNumber
        });
    } catch (error) {
        // Partner `name` and `email` are both unique in the schema.
        // Hinglish: Partner ka name aur email dono unique hain.
        if (error.code === 11000) {
            const field = Object.keys(error.keyPattern || { account: 1 })[0];
            return res.status(400).json({
                message: field === 'name'
                    ? "A store with that name is already registered"
                    : `That ${field} is already registered`
            });
        }
        console.error("Register partner error:", error);
        res.status(500).json({ message: "Error: partner not registered" });
    }
};

/**
 * loginPartner Controller
 * English: Authenticates Food Partner email & password, sets JWT token cookie, and responds with store data.
 * Hinglish (Crux): Food partner ke credentials check karta hai aur partner dashboard access karne ke liye JWT token cookie deta hai.
 */
const loginPartner = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (![email, password].every(isFilled)) {
            return res.status(400).json({ message: "Email and password are required" });
        }

        const partner = await Partner.findOne({ email });

        if (!partner) {
            res.status(401).json({ message: "Invalid credentials" });
            return;
        }
        const isPasswordValid = await bcrypt.compare(password, partner.password);
        if (!isPasswordValid) {
            res.status(401).json({ message: "Invalid credentials" });
            return;
        }
        issueSession(res, partner._id, 'partner');
        res.status(201).json({
            message: "Login successful",
            _id: partner._id,
            name: partner.name,
            email: partner.email
        });
    } catch (error) {
        console.error("Login partner error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

/**
 * logoutPartner Controller
 * English: Clears the partner session cookie and returns logout confirmation.
 * Hinglish (Crux): Food partner ka token cookie delete karke logout kar deta hai.
 */
const logoutPartner = async (req, res) => {
    res.clearCookie("token", getCookieOptions());
    res.status(200).json({ message: "Logout successful" });
    return;
};

/**
 * getCurrentSession Controller - GET /auth/me
 * ============================================================================
 * English:
 * Reports who the caller is, so the interface can tell a signed-in diner from
 * a visitor who is only browsing.
 *
 * This answers 200 with { role: null } for a visitor rather than 401. Browsing
 * without an account is a supported state here, not a failure: a 401 would put
 * a red error in the browser console on every page load for people who are
 * doing nothing wrong.
 *
 * Hinglish (Crux):
 * Batata hai ki request karne wala kaun hai, taaki UI ko pata chale ki diner
 * logged in hai ya sirf browse kar raha hai. Bina login browse karna yahan
 * allowed hai, galti nahi — isliye 401 ke bajaye 200 with role: null bhejte
 * hain, warna har page load par console me laal error aata.
 * ============================================================================
 */
const getCurrentSession = async (req, res) => {
    try {
        const decoded = verifyToken(req);
        if (!decoded?.id) {
            return res.status(200).json({ role: null, account: null });
        }

        // Older tokens carry no role, so fall back to looking in both places.
        // Hinglish: Purane tokens me role nahi hai, isliye dono jagah dekhte hain.
        if (decoded.role !== 'partner') {
            const user = await User.findById(decoded.id).select('-password');
            if (user) {
                return res.status(200).json({
                    role: 'user',
                    account: { _id: user._id, username: user.username, email: user.email }
                });
            }
        }

        if (decoded.role !== 'user') {
            const partner = await Partner.findById(decoded.id).select('-password');
            if (partner) {
                return res.status(200).json({
                    role: 'partner',
                    account: { _id: partner._id, name: partner.name, email: partner.email }
                });
            }
        }

        // Signed cookie, but the account behind it is gone.
        // Hinglish: Token to valid hai, par account delete ho chuka hai.
        return res.status(200).json({ role: null, account: null });
    } catch (error) {
        console.error("Session lookup error:", error);
        return res.status(200).json({ role: null, account: null });
    }
};

module.exports = {
    getCurrentSession,
    registerUser,
    loginUser,
    logoutUser,
    registerPartner,
    loginPartner,
    logoutPartner
};
