/**
 * FILE: src/controller/foodAction.controller.js
 * ============================================================================
 * English:
 * A diner's interactions with reels: like, save, and reading back their own
 * liked/saved collections.
 *
 * The identity of the caller comes from req.user, set by isUserAuthorized in
 * foodAction.routes.js. This file used to work it out itself, trusting an
 * x-user-id header or a userId body field and otherwise writing to a shared
 * 'demouser' account that it created with an unhashed password. All of that is
 * gone: a caller can only ever act as the account their session cookie proves.
 *
 * Counts are recomputed from the Like/SavedReel collections after each toggle
 * instead of being nudged with $inc, so Food.likesCount cannot drift away from
 * the real number of likes.
 *
 * Hinglish (Crux):
 * Ye file diner ke like/save actions handle karti hai. User ki identity sirf
 * req.user se aati hai (route ka isUserAuthorized guard set karta hai). Pehle
 * ye khud x-user-id header ya body ke userId par bharosa karti thi, aur kuch na
 * mile to ek common 'demouser' account bana deti thi — ab wo sab hata diya gaya
 * hai. Counts bhi $inc ke bajaye asli count se set hote hain, taaki number
 * kabhi galat na ho.
 * ============================================================================
 */

const Like = require('../models/likeSchema');
const SavedReel = require('../models/savedSchema');
const Food = require('../models/foodSchema');

/**
 * isObjectId
 * English: True for a 24-character hex string, the only shape findById accepts.
 *          Reel ids from the frontend's offline demo list (e.g. 'demo-reel-01')
 *          are not, and are stored as plain strings with no Food reference.
 * Hinglish: Valid Mongo ObjectId hai ya nahi. Demo reels ki id ('demo-reel-01')
 *           ObjectId nahi hoti, wo sirf string ke roop me store hoti hai.
 */
const isObjectId = (value) => /^[0-9a-fA-F]{24}$/.test(value);

/**
 * findFoodDoc
 * English: Resolves a reel id to its Food document, or null for demo ids.
 * Hinglish: Reel id se Food document nikalta hai; demo id par null.
 */
const findFoodDoc = async (foodIdStr) =>
    isObjectId(foodIdStr) ? Food.findById(foodIdStr) : null;

/**
 * syncCount
 * English: Writes the true number of likes/saves for a dish onto the Food
 *          document and returns it.
 * Hinglish: Dish ke asli like/save count ko Food document par set karta hai.
 */
const syncCount = async (foodDoc, foodIdStr, Model, field) => {
    const count = await Model.countDocuments({ foodId: foodIdStr });
    if (foodDoc) {
        await Food.findByIdAndUpdate(foodDoc._id, { $set: { [field]: count } });
    }
    return count;
};

/**
 * toggleInteraction
 * English: Shared body of like and save — they differed only in the model they
 *          write to, the Food counter they keep in step, and their wording.
 * Hinglish: Like aur save ka common logic; farq sirf model, counter aur
 *           message ka tha.
 */
const toggleInteraction = async ({ req, res, Model, field, onLabel, offLabel }) => {
    const foodIdStr = String(req.params.id || '').trim();
    if (!foodIdStr) {
        return res.status(400).json({ message: 'Food ID is required' });
    }

    // Identity comes from the verified session cookie only.
    // Hinglish: User id sirf verified session cookie se aati hai.
    const userId = req.user._id;
    const foodDoc = await findFoodDoc(foodIdStr);

    const existing = await Model.findOne({ user: userId, foodId: foodIdStr });
    let active;

    if (existing) {
        await Model.findByIdAndDelete(existing._id);
        active = false;
    } else {
        try {
            await Model.create({
                user: userId,
                foodId: foodIdStr,
                ...(foodDoc ? { food: foodDoc._id } : {})
            });
        } catch (error) {
            // Two taps landing at once hit the unique (user, foodId) index.
            // The row the caller wanted exists, so this is a success, not a 500.
            // Hinglish: Do taps ek saath aaye to unique index error deta hai —
            // row ban hi chuki hai, isliye ye success hai.
            if (error.code !== 11000) throw error;
        }
        active = true;
    }

    const count = await syncCount(foodDoc, foodIdStr, Model, field);

    return res.status(200).json({
        message: active ? onLabel : offLabel,
        foodId: foodIdStr,
        [field === 'likesCount' ? 'liked' : 'saved']: active,
        ...(field === 'likesCount' ? { likesCount: count } : { savesCount: count })
    });
};

/**
 * toggleLike Controller — POST /food/:id/like
 * Hinglish: Reel like ya unlike karta hai.
 */
async function toggleLike(req, res) {
    try {
        return await toggleInteraction({
            req,
            res,
            Model: Like,
            field: 'likesCount',
            onLabel: 'Food reel liked successfully',
            offLabel: 'Food reel unliked'
        });
    } catch (error) {
        console.error('Toggle like error:', error);
        return res.status(500).json({ message: 'Error toggling like' });
    }
}

/**
 * toggleSave Controller — POST /food/:id/save
 * Hinglish: Reel save ya unsave karta hai.
 */
async function toggleSave(req, res) {
    try {
        return await toggleInteraction({
            req,
            res,
            Model: SavedReel,
            field: 'savesCount',
            onLabel: 'Reel saved for later',
            offLabel: 'Reel removed from saved'
        });
    } catch (error) {
        console.error('Toggle save error:', error);
        return res.status(500).json({ message: 'Error toggling save' });
    }
}

/**
 * collectionFor
 * English: Reads the signed-in diner's rows from one interaction collection and
 *          shapes them for the grid, which reads item.food.
 *
 *          The dish is attached by populate. A row whose id is a demo reel has
 *          no dish in the database, so a placeholder stands in — the earlier
 *          version instead loaded every Food in the collection on each request
 *          to fuzzy-match dish names, which cannot match a demo id anyway.
 * Hinglish: Logged-in diner ki rows padh kar grid ke shape me deta hai. Demo
 *           reels ka dish database me nahi hota, uske liye placeholder. Pehle
 *           ye har request par poora Food collection load karta tha.
 */
const collectionFor = async (Model, userId, timestampKey) => {
    const rows = await Model.find({ user: userId })
        .populate({
            path: 'food',
            populate: { path: 'foodPartner', select: 'name address city cuisineType ownerName' }
        })
        .sort({ createdAt: -1 });

    return rows.map(row => ({
        _id: row.foodId,
        foodId: row.foodId,
        food: row.food || {
            _id: row.foodId,
            name: 'Food Reel',
            description: 'This reel is no longer listed',
            price: null,
            videoUrl: ''
        },
        [timestampKey]: row.createdAt,
        timestamp: row.createdAt
    }));
};

/**
 * getLikedFoods Controller — GET /food/user/liked
 * Hinglish: Logged-in diner ke liked reels.
 */
async function getLikedFoods(req, res) {
    try {
        const likedItems = await collectionFor(Like, req.user._id, 'likedAt');
        return res.status(200).json({ total: likedItems.length, likedItems });
    } catch (error) {
        console.error('Get liked foods error:', error);
        return res.status(500).json({ message: 'Error fetching liked foods' });
    }
}

/**
 * getSavedFoods Controller — GET /food/user/saved
 * Hinglish: Logged-in diner ke saved reels.
 */
async function getSavedFoods(req, res) {
    try {
        const savedItems = await collectionFor(SavedReel, req.user._id, 'savedAt');
        return res.status(200).json({ total: savedItems.length, savedItems });
    } catch (error) {
        console.error('Get saved foods error:', error);
        return res.status(500).json({ message: 'Error fetching saved foods' });
    }
}

/**
 * getUserInteractions Controller — GET /food/user/interactions
 * English: Two lookup maps the feed uses to paint hearts and bookmarks filled
 *          on first render, without a request per reel.
 * Hinglish (Crux): Feed ko ek hi call me bata deta hai konsi reels already
 *          liked/saved hain, taaki heart aur bookmark sahi dikhein.
 */
async function getUserInteractions(req, res) {
    try {
        const userId = req.user._id;
        const [likes, saved] = await Promise.all([
            Like.find({ user: userId }).select('foodId createdAt'),
            SavedReel.find({ user: userId }).select('foodId createdAt')
        ]);

        const likedMap = {};
        likes.forEach(l => {
            if (l.foodId) likedMap[l.foodId] = { likedAt: l.createdAt };
        });

        const savedMap = {};
        saved.forEach(s => {
            if (s.foodId) savedMap[s.foodId] = { savedAt: s.createdAt };
        });

        return res.status(200).json({ likedMap, savedMap });
    } catch (error) {
        console.error('Get user interactions error:', error);
        return res.status(500).json({ message: 'Error fetching interactions' });
    }
}

module.exports = {
    toggleLike,
    toggleSave,
    getLikedFoods,
    getSavedFoods,
    getUserInteractions
};
