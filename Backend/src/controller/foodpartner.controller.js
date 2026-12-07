/**
 * FILE: src/controller/foodpartner.controller.js
 * ============================================================================
 * English:
 * Controller for retrieving food partner profile details along with their
 * full dish catalog and total meal count for store presentation.
 *
 * Hinglish (Crux):
 * Ye controller kisi specific food partner ki profile details aur unke saare food
 * reels/menu items ko fetch karke store profile dikhane ke kaam aata hai.
 * ============================================================================
 */

const Partner = require('../models/partnerSchema');
const Food = require('../models/foodSchema');

/**
 * getFoodpartner Controller
 * English: Finds partner by ID (omits password) and queries all meals associated with that partner.
 *
 * Hinglish (Crux):
 * Partner ID se restaurant ka data dhoondhta hai aur uske dwara add kiye gaye
 * saare dishes/reels ko list karke bhejta hai.
 */
async function getFoodpartner(req, res) {
    try {
        const partnerId = req.params.id;
        
        const partner = await Partner.findById(partnerId).select('-password');
        if (!partner) {
            return res.status(404).json({ message: "Food partner not found" });
        }

        const foods = await Food.find({ foodPartner: partnerId }).sort({ createdAt: -1 });

        res.status(200).json({
            ...partner.toObject(),
            partner,
            foods,
            totalMeals: foods.length
        });
    } catch (error) {
        console.error("Get food partner error:", error);
        res.status(500).json({ message: "Error fetching food partner: " + error.message });
    }
}   

module.exports = { getFoodpartner };

    