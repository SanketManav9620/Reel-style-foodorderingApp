/**
 * FILE: src/controller/food.controller.js
 * ============================================================================
 * English:
 * Manages food item and video reel operations: creation of new food items by
 * authenticated partners, fetching all active reels for the public feed, retrieving
 * partner-specific menu items for dashboards, and fetching detailed store catalogs by partnerId.
 *
 * Hinglish (Crux):
 * Ye file food items aur video reels se related main operations handle karti hai:
 * naya video reel upload karna, public feed ke liye saare reels lana, partner ka apna
 * menu dikhana aur kisi restaurant ka store catalog dikhana.
 * ============================================================================
 */

const Partner = require('../models/partnerSchema');
const Food = require('../models/foodSchema');
const { uploadReelVideo } = require('../services/storage.service');

/**
 * addFood Controller
 * English: Adds a new food item and reel video for an authenticated partner.
 * Accepts multipart uploaded file or video URL, creates Food record, and returns populated item.
 *
 * Hinglish (Crux):
 * Logged-in food partner is function ke through naya reel video upload karta hai.
 * Ye video file ya URL ko save karta hai aur database me new food record create karta hai.
 */
const addFood = async (req, res) => {
    try {
        const partnerId = req.partner?._id;
        const { name, description, price, videoUrl, imageUrl, category } = req.body;

        // Validate the dish before anything is uploaded or written.
        // Hinglish: Upload se pehle dish ki details check kar lete hain.
        if (!name?.trim() || !description?.trim()) {
            return res.status(400).json({ message: "Dish name and description are required" });
        }

        const numericPrice = Number(price);
        if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
            // `Number(price)` previously passed NaN straight to the schema,
            // which surfaced as a confusing 500.
            // Hinglish: Pehle galat price NaN ban kar 500 error deta tha.
            return res.status(400).json({ message: "Price must be a number greater than zero" });
        }

        let finalVideoUrl = '';

        if (req.file) {
            // Upload to the CDN and store the URL it returns. This is awaited:
            // if the upload fails, no dish is created with a dead video.
            // Hinglish: CDN par upload karke uska URL save karte hain. Upload
            // fail hua to dish banti hi nahi — toota video save nahi hota.
            finalVideoUrl = await uploadReelVideo(req.file.buffer, req.file.originalname);
        } else if (videoUrl?.trim()) {
            // The dashboard's "use this if the upload fails" field.
            // Hinglish: Dashboard ka manual video URL wala option.
            const candidate = videoUrl.trim();
            if (!/^https?:\/\//i.test(candidate) && !candidate.startsWith('/')) {
                return res.status(400).json({
                    message: "Video URL must start with http:// or https://"
                });
            }
            finalVideoUrl = candidate;
        }

        if (!finalVideoUrl) {
            return res.status(400).json({ message: "Video file or Video URL is required" });
        }

        const newFood = await Food.create({
            name,
            description,
            price: numericPrice,
            videoUrl: finalVideoUrl,
            imageUrl: imageUrl || '',
            category: category || 'General',
            foodPartner: partnerId
        });

        // Populate partner details for immediate UI presentation
        // Hinglish: Restaurant details ko Food document me populate kar rahe hain taaki UI me owner/address dikh sake
        const populatedFood = await Food.findById(newFood._id).populate(
            'foodPartner',
            'name ownerName email phone address city cuisineType'
        );

        res.status(201).json({
            message: "Food added successfully",
            food: populatedFood || newFood
        });
    } catch (error) {
        console.error("Add food error:", error);
        res.status(500).json({ message: "Error adding food item: " + error.message });
    }
};

/**
 * getAllFood Controller
 * English: Fetches all food reel items across all partners sorted newest first for the user feed.
 *
 * Hinglish (Crux):
 * Saare restaurants ke uploaded food reels ko fetch karta hai (newest video sabse pehle),
 * jo ki User Feed me scroll karne par dikhte hain.
 */
const getAllFood = async (req, res) => {
    try {
        const foods = await Food.find()
            .populate('foodPartner', 'name ownerName email phone address city cuisineType')
            .sort({ createdAt: -1 });

        res.status(200).json({ foods });
    } catch (error) {
        console.error("Get all food error:", error);
        res.status(500).json({ message: "Error fetching food items" });
    }
};

/**
 * getPartnerFood Controller
 * English: Retrieves only the food items and reels uploaded by the currently authenticated partner.
 *
 * Hinglish (Crux):
 * Sirf logged-in restaurant partner ke apne upload kiye huye food items aur video reels
 * fetch karke unke Dashboard par show karta hai.
 */
const getPartnerFood = async (req, res) => {
    try {
        const partnerId = req.partner?._id;
        const foods = await Food.find({ foodPartner: partnerId })
            .sort({ createdAt: -1 });

        res.status(200).json({ foods });
    } catch (error) {
        console.error("Get partner food error:", error);
        res.status(500).json({ message: "Error fetching partner food items" });
    }
};

/**
 * getStoreByPartnerId Controller
 * English: Fetches public restaurant profile and complete food reel menu for a specific partner ID.
 *
 * Hinglish (Crux):
 * Kisi particular restaurant/partner ki profile information aur uske dwara banaye gaye
 * saare food reels return karta hai taaki Store Profile page render ho sake.
 */
const getStoreByPartnerId = async (req, res) => {
    try {
        const { partnerId } = req.params;
        const partner = await Partner.findById(partnerId).select('-password');
        if (!partner) {
            return res.status(404).json({ message: "Food Partner / Store not found" });
        }
        const foods = await Food.find({ foodPartner: partnerId }).sort({ createdAt: -1 });

        res.status(200).json({
            partner,
            foods,
            totalMeals: foods.length
        });
    } catch (error) {
        console.error("Get store by partnerId error:", error);
        res.status(500).json({ message: "Error fetching store profile: " + error.message });
    }
};

module.exports = { addFood, getAllFood, getPartnerFood, getStoreByPartnerId };


