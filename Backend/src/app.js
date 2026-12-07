/**
 * FILE: app.js
 * ============================================================================
 * English:
 * Configures the Express application instance, global middlewares (CORS, cookie
 * parsing, body parsing limits for video payloads), static asset routes, and
 * mounts all primary API route modules (/auth, /food, /foodpartner).
 *
 * Hinglish (Crux):
 * Ye file Express app ka core configuration setup karti hai. Yahan saare zaroori
 * middlewares (CORS, cookie parser, file limits) lagaye gaye hain aur saare API
 * routes ko mount kiya gaya hai.
 * ============================================================================
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const path = require('path');
const { ALLOWED_ORIGINS, LOCAL_ORIGINS, isProduction } = require('./config/env');

// Route imports
// Hinglish: Saare route files yahan import ho rahe hain
const authRouter = require('./routes/auth.routes');
const foodRouter = require('./routes/food.routes');
const foodPartnerRouter = require('./routes/foodpartner.routes');
const foodActionRouter = require('./routes/foodAction.routes');

const app = express();

/**
 * Security headers.
 * English: helmet was already a dependency but was never mounted. The resource
 *          policy is relaxed to cross-origin because the frontend is served
 *          from a different domain and plays videos out of /uploads.
 * Hinglish: helmet install tha par lagaya hi nahi gaya tha. /uploads ke videos
 *           doosre domain se chalte hain, isliye resource policy cross-origin.
 */
app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

// Request logging. Hinglish: morgan bhi install tha par use nahi ho raha tha.
app.use(morgan(isProduction ? 'combined' : 'dev'));

/**
 * allowedOrigins
 * English: Which browser origins may call this API *with cookies*.
 *
 *          This was `origin: true`, which reflects back whatever Origin the
 *          request carried. Combined with credentials and SameSite=None
 *          cookies, that let any website on the internet make authenticated
 *          requests as a signed-in visitor and read the responses.
 *
 *          Set ALLOWED_ORIGINS (comma-separated) to your exact frontend URL to
 *          drop the *.vercel.app convenience below.
 *
 * Hinglish (Crux):
 *          Konse origins cookies ke saath API call kar sakte hain. Pehle
 *          `origin: true` tha — matlab koi bhi website logged-in user banke
 *          request kar sakti thi aur response padh sakti thi. Ab sirf allowed
 *          origins. Apna exact frontend URL ALLOWED_ORIGINS me daal dena.
 */
const VERCEL_PREVIEW = /^https:\/\/[a-z0-9-]+\.vercel\.app$/i;
const LOCALHOST_ANY_PORT = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\]):\d{2,5}$/i;

const isAllowedOrigin = (origin) => {
    // No Origin header: same-origin navigation, a direct video request, curl,
    // or a server-to-server call. Nothing to authorise cross-site here.
    // Hinglish: Origin header na ho to cross-site request hi nahi hai.
    if (!origin) return true;
    if (ALLOWED_ORIGINS.includes(origin)) return true;
    if (LOCAL_ORIGINS.includes(origin)) return true;

    // In development only, any port on this machine. Vite moves to 5174, 5175
    // and so on whenever its usual port is busy, and an API call blocked by
    // CORS on the new port fails as an opaque "Failed to fetch" that looks
    // nothing like a port problem. This never applies in production, where the
    // explicit allowlist above is the whole rule.
    // Hinglish: Sirf development me, is machine ka koi bhi port. Vite ka port
    // busy ho to wo 5174, 5175 par chala jata hai, aur phir CORS ki wajah se
    // request "Failed to fetch" de kar fail hoti hai — jisse samajhna mushkil
    // hai ki asli dikkat port ki thi. Production me ye bilkul lagu nahi hota.
    if (!isProduction && LOCALHOST_ANY_PORT.test(origin)) return true;
    // Only a convenience for preview deploys; pin ALLOWED_ORIGINS to remove it.
    if (!ALLOWED_ORIGINS.length && VERCEL_PREVIEW.test(origin)) return true;
    return false;
};

app.use(cors({
    origin: (origin, callback) => {
        if (isAllowedOrigin(origin)) return callback(null, true);
        // Withhold the CORS headers rather than throwing: the browser then
        // blocks the response, and the request does not become a 500.
        // Hinglish: Error throw karne ke bajaye CORS headers nahi bhejte —
        // browser khud block kar dega aur 500 error bhi nahi aayega.
        console.warn(`🚫 Blocked cross-origin request from: ${origin}`);
        return callback(null, false);
    },
    credentials: true
}));

/**
 * Body parsing.
 * English: Videos arrive as multipart/form-data and are handled by multer in
 *          food.routes.js, which has its own 80MB limit. These JSON/form
 *          parsers only ever see small payloads, so the old 80MB ceiling just
 *          let any caller make the server buffer 80MB of memory per request.
 * Hinglish: Video multipart se aata hai (multer handle karta hai, 80MB limit).
 *           JSON body chhoti hoti hai, isliye 80MB ki limit bekaar thi aur
 *           server ki memory bharne ka asaan tareeka thi.
 */
app.use(cookieParser());
app.use(express.json({ limit: '200kb' }));
app.use(express.urlencoded({ extended: true, limit: '200kb' }));

/**
 * Static file serving:
 * Serves uploaded videos directly from the public/uploads directory.
 * Hinglish: Upload kiye gaye video files ko direct browser me stream/access karne ke liye public folder serve karta hai.
 */
app.use('/uploads', express.static(path.join(__dirname, '../../Frontend/public/uploads')));

/**
 * API Routes Registration:
 * Mounts routes under both root-relative and '/api' prefixed paths to ensure flexibility.
 * Hinglish: Saare API endpoints ko normal aur /api dono paths par register karte hain taaki frontend se seamlessly call ho sakein.
 */
// Authentication routes (User & Partner registration, login, logout)
app.use('/auth', authRouter);
app.use('/api/auth', authRouter);

// Food catalog & partner item routes
app.use('/food', foodRouter);
app.use('/api/food', foodRouter);

// User interactive actions (Like, Save, Liked list, Saved list)
app.use('/food', foodActionRouter);
app.use('/api/food', foodActionRouter);

// Food partner store & profile routes
app.use('/foodpartner', foodPartnerRouter);
app.use('/api/foodpartner', foodPartnerRouter);

/**
 * JSON 404 Handler:
 * Catches any undefined endpoint request and returns a structured JSON error instead of default HTML.
 * Hinglish: Agar koi galat API endpoint call ho to HTML page ke badle clean JSON error message deta hai.
 */
app.use((req, res) => {
    res.status(404).json({ message: `API Endpoint not found: ${req.method} ${req.originalUrl}` });
});

/**
 * JSON Global Error Handler:
 * Catches any unhandled errors thrown during request processing and returns HTTP 500 JSON.
 * Hinglish: Poore app me kahi bhi error aaye to ye crash hone se bachata hai aur structured JSON error bhejta hai.
 */
app.use((err, req, res, next) => {
    console.error("❌ Express unhandled error:", err);
    res.status(err.status || 500).json({ message: err.message || "Internal server error" });
});

module.exports = app;

