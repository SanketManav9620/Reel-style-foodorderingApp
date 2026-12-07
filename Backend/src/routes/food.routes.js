/**
 * FILE: src/routes/food.routes.js
 * ============================================================================
 * English:
 * Route definitions for food item creation, catalog querying, and store profiling.
 * Integrates Multer disk storage for streaming heavy video files (up to 80MB) directly to disk.
 *
 * Hinglish (Crux):
 * Ye file food items aur reels ke routes sambhalti hai. Isme Multer ka use karke 80MB tak ki
 * video files ko directly disk par upload karne ka middleware lagaya gaya hai.
 * ============================================================================
 */

const express = require('express');
const router = express.Router();
const isAuthorized = require('../middlewares/auth.middleware');
const foodcontroller = require('../controller/food.controller');
const multer = require('multer');

/**
 * Upload handling.
 * English: The video is held in memory and handed to the storage service, which
 *          uploads it to ImageKit and returns a CDN URL.
 *
 *          This used multer.diskStorage, writing into
 *          Frontend/public/uploads on the backend's own disk. On a hosted
 *          server that directory is ephemeral and belongs to a different
 *          deployment than the one serving the site, so uploaded reels were
 *          lost on restart and unreachable in the meantime.
 *
 * Hinglish (Crux):
 *          Video memory me rakh kar storage service ko diya jata hai, jo use
 *          ImageKit par upload karke CDN URL deta hai. Pehle multer seedha
 *          backend ki disk par likhta tha — hosted server par wo folder restart
 *          par khali ho jata hai aur frontend se reachable bhi nahi hota.
 */
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 1024 * 1024 * 80 // 80MB max file size limit
    },
    /**
     * fileFilter
     * English: Only video uploads. Without this the endpoint accepted any file
     *          type and stored it as a reel.
     * Hinglish: Sirf video files. Pehle koi bhi file type accept ho jati thi.
     */
    fileFilter: (req, file, cb) => {
        if (file.mimetype?.startsWith('video/')) return cb(null, true);
        cb(new Error('Only video files can be uploaded as a reel'));
    }
});

const handleVideoUpload = (req, res, next) => {
    upload.single('video')(req, res, (err) => {
        if (err instanceof multer.MulterError) {
            console.error("❌ Multer upload error:", err);
            if (err.code === 'LIMIT_FILE_SIZE') {
                return res.status(400).json({ message: 'Video file is too large (maximum size limit is 80MB)' });
            }
            return res.status(400).json({ message: `Video upload error: ${err.message}` });
        } else if (err) {
            console.error("❌ File upload error:", err);
            return res.status(400).json({ message: `File upload error: ${err.message}` });
        }
        next();
    });
};

// Public - get all food items with partner info
// Hinglish: Public feed ke liye saare food reels fetch karne ka route
router.get('/all', foodcontroller.getAllFood);

// Public - get store profile and all food items by partnerId
// Hinglish: Kisi specific store ka profile aur reels dekhne ka route
router.get('/partner/:partnerId', foodcontroller.getStoreByPartnerId);

// Partner only - get their own food items
// Hinglish: Logged-in restaurant ke apne items dashboard me dekhne ka route
router.get('/my-items', isAuthorized, foodcontroller.getPartnerFood);

// Partner only - add a food item
// Hinglish: Naya food reel video upload karne ka route (Partner login required)
router.post('/add', isAuthorized, handleVideoUpload, foodcontroller.addFood);

module.exports = router;
