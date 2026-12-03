/**
 * FILE: server.js
 * ============================================================================
 * English:
 * Entry point of the Backend application. It loads environment variables,
 * connects to MongoDB, starts the Express HTTP server on the configured PORT,
 * and tunes server timeouts to handle heavy video file uploads smoothly.
 *
 * Hinglish (Crux):
 * Ye backend application ka entry point hai. Yahan environment variables load
 * hote hain, database connect hota hai aur Express server start hota hai.
 * Video upload ke waqt connection break na ho isliye yahan timeout settings bhi ki gayi hain.
 * ============================================================================
 */

const dotenv = require('dotenv');
dotenv.config();

// Validated configuration. Requiring this before anything else means a missing
// JWT_SECRET or MONGODB_URI stops the server here, with a message naming it.
// Hinglish: Yahan config load hote hi pata chal jata hai ki koi zaroori
// environment variable missing hai — server aage badhta hi nahi.
const { PORT } = require('./src/config/env');

const app = require('./src/app');
const dbconnect = require('./src/database/a');

// Connect to MongoDB database
// Hinglish: Database ke sath connection initialize kar rahe hain
dbconnect();

// Start Express server
// Hinglish: Express app ko define kiye gaye PORT par listen karwa rahe hain
const server = app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
});

// Configure server timeouts to prevent ERR_CONNECTION_RESET during large video uploads
// Hinglish: Badi video files upload karte waqt connection reset hone se rokne ke liye server timeouts set kiye hain
server.timeout = 300000; // 5 minutes
server.headersTimeout = 310000; // 5.1 minutes
server.keepAliveTimeout = 120000; // 2 minutes
