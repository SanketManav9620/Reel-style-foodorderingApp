/**
 * FILE: src/config/env.js
 * ============================================================================
 * English:
 * Single, validated source of truth for every environment variable the server
 * depends on. Required secrets are checked once, at boot, so a missing value
 * crashes the process immediately with a clear message instead of silently
 * falling back to an insecure default at request time.
 *
 * This replaced `process.env.JWT_SECRET || "defaultsecret"`, which was repeated
 * in six places. With that fallback, forgetting to set JWT_SECRET in production
 * did not fail — it signed every session with a publicly known string, so
 * anyone could mint a token for any account.
 *
 * Hinglish (Crux):
 * Ye file saare environment variables ko ek jagah validate karke export karti
 * hai. Pehle JWT_SECRET missing hone par code chupchaap "defaultsecret" use kar
 * leta tha, jiska matlab koi bhi kisi ka bhi token bana sakta tha. Ab server
 * start hote hi saaf error ke saath ruk jata hai.
 * ============================================================================
 */

/**
 * required
 * English: Reads a mandatory variable, or stops the process explaining which
 *          one is missing and what it is for.
 * Hinglish: Zaroori variable padhta hai, na mile to server start hi nahi hota.
 */
const required = (name, purpose) => {
    const value = process.env[name];
    if (!value || !value.trim()) {
        throw new Error(
            `Missing required environment variable ${name} (${purpose}). ` +
            `Set it in Backend/.env for local development, or in your hosting ` +
            `provider's environment settings for the deployed server.`
        );
    }
    return value.trim();
};

/**
 * warnWeakSecret
 * English: A short signing key can be brute-forced offline from a single
 *          captured token. This warns rather than throws, so an already
 *          deployed server keeps booting, but the message should be acted on.
 * Hinglish: Chhota JWT secret asaani se tod sakte hain. Server band nahi karte,
 *           par warning deni zaroori hai — secret rotate kar dena chahiye.
 */
const warnWeakSecret = (secret) => {
    if (secret.length < 32) {
        console.warn(
            `
⚠️  JWT_SECRET is only ${secret.length} characters long. ` +
            `Use at least 32 random characters.
` +
            `    Generate one with: node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
` +
            `    Rotating it signs out every existing session, which is expected.
`
        );
    }
    return secret;
};

const NODE_ENV = process.env.NODE_ENV || 'development';
const isProduction = NODE_ENV === 'production';

/**
 * Browser origins allowed to call this API with cookies.
 *
 * English: Set ALLOWED_ORIGINS to a comma-separated list of exact origins
 *          (e.g. "https://my-app.vercel.app"). Local dev ports are always
 *          allowed. Any *.vercel.app origin is allowed as a convenience for
 *          preview deployments; pin ALLOWED_ORIGINS to tighten that.
 * Hinglish: Konse frontend origins ko cookies ke saath API call karne ki
 *           permission hai. Pehle har origin allowed tha, jo CSRF ka raasta tha.
 */
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);

const LOCAL_ORIGINS = [
    'http://localhost:5173',
    'http://localhost:4173',
    'http://localhost:3000',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:4173',
    'http://127.0.0.1:3000'
];

module.exports = {
    NODE_ENV,
    isProduction,
    PORT: Number(process.env.PORT) || 5000,

    // Secrets: absent means the server refuses to start.
    // Hinglish: Ye do cheezein na hon to server boot nahi karega.
    JWT_SECRET: warnWeakSecret(required('JWT_SECRET', 'signs user and partner session tokens')),
    MONGODB_URI: required('MONGODB_URI', 'MongoDB connection string'),

    // How long a session token stays valid.
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
    SESSION_MAX_AGE_MS: 7 * 24 * 60 * 60 * 1000,

    ALLOWED_ORIGINS,
    LOCAL_ORIGINS,

    // ImageKit is optional: without it, uploads fall back to local disk,
    // which only works when the backend serves the files itself.
    // Hinglish: ImageKit optional hai; na ho to upload local disk par jayega.
    IMAGEKIT_PUBLIC_KEY: process.env.IMAGEKIT_PUBLIC_KEY || '',
    IMAGEKIT_PRIVATE_KEY: process.env.IMAGEKIT_PRIVATE_KEY || '',
    IMAGEKIT_URL_ENDPOINT: process.env.IMAGEKIT_URL_ENDPOINT || ''
};
