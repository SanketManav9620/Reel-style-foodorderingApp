/**
 * FILE: src/database/a.js
 * ============================================================================
 * English:
 * Establishes connection to MongoDB via Mongoose and automatically seeds
 * initial partner profiles and corresponding food reels if the database is fresh.
 *
 * Hinglish (Crux):
 * Ye file MongoDB database ke sath connection establish karti hai aur shuruat
 * me dummy food partners aur unke video reels ko database me insert (seed) karti hai.
 * ============================================================================
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { MONGODB_URI, isProduction } = require('../config/env');

// The password every demo account is seeded with, for local checking and
// testing. Not a secret: it only ever unlocks the seeded demo accounts.
// Hinglish: Demo accounts ka password — sirf testing ke liye.
const DEMO_PASSWORD = 'password123';

/**
 * The three demo kitchens, and the reels each one cooks. Every reel in
 * Frontend/public/videos is listed here, so the feed shows the whole library
 * rather than a handful of leftovers.
 *
 * Hinglish (Crux):
 * Teen demo kitchens aur unki reels. Saari barah videos yahan attached hain,
 * taaki feed me poori library dikhe.
 */
/**
 * Where the demo reel clips are served from.
 * ============================================================================
 * English:
 * The twelve demo clips live on ImageKit, not in the repository. They used to
 * be seeded as local paths like /videos/reel01.mp4, which only resolve when
 * the frontend is run from a checkout that still has the files. On the
 * deployed site those files are absent, so every seeded reel played black.
 *
 * The endpoint is a public delivery URL, not a credential, so it is safe as a
 * default here; IMAGEKIT_URL_ENDPOINT overrides it for a different account.
 *
 * Hinglish (Crux):
 * Demo ke baarah clips ImageKit par hain, repo me nahi. Pehle seeder local
 * path (/videos/reel01.mp4) save karta tha, jo deployed site par exist hi
 * nahi karta — isliye wahan har reel kaali dikhti thi. Ab CDN ka URL save
 * hota hai. Ye endpoint public hai, secret nahi.
 * ============================================================================
 */
const REEL_CDN_BASE = process.env.IMAGEKIT_URL_ENDPOINT || 'https://ik.imagekit.io/hxnxttqfl';

/**
 * reelUrl
 * English: CDN URL for demo clip n (1-12).
 * Hinglish: Demo clip n (1-12) ka CDN URL.
 */
const reelUrl = (n) => `${REEL_CDN_BASE}/food-reels/reel${String(n).padStart(2, '0')}.mp4`;

/**
 * LEGACY_REEL_PATHS
 * English: The local paths these same dishes were seeded with before the move
 *          to the CDN. A database seeded by an older build still holds them,
 *          and the per-kitchen cleanup below matches on videoUrl, so without
 *          this list the old rows would survive and the feed would show every
 *          dish twice.
 * Hinglish: Purane build ne inhi dishes ko local path ke saath seed kiya tha.
 *           Cleanup videoUrl se match karta hai, isliye ye list na ho to
 *           purani rows bachi reh jati aur feed me har dish do baar aati.
 */
const LEGACY_REEL_PATHS = Array.from(
  { length: 12 },
  (_, i) => `/videos/reel${String(i + 1).padStart(2, '0')}.mp4`
);

const DEMO_KITCHENS = [
  {
    name: 'Royal Biryani House',
    ownerName: 'Chef Zaheer',
    email: 'royalbiryani@foodreel.com',
    phone: '+91 98765 43210',
    address: '42 Royal Palace Road, Koramangala',
    city: 'Bangalore',
    cuisineType: 'Hyderabadi & North Indian',
    menu: [
      {
        name: 'Hyderabadi Dum Biryani',
        description: 'Sealed on dum for two hours. Saffron basmati, tender chicken, burani raita and mirchi ka salan on the side.',
        price: 349,
        videoUrl: reelUrl(1),
        category: 'Biryani'
      },
      {
        name: 'Smoky Paneer Tikka Masala',
        description: 'Charred tikka cubes finished in a tomato-cashew gravy, kasuri methi crushed in at the end.',
        price: 329,
        videoUrl: reelUrl(4),
        category: 'North Indian'
      },
      {
        name: 'Crispy Masala Dosa',
        description: 'Overnight fermented batter spread paper-thin on a cast-iron tawa, with potato masala and coconut chutney.',
        price: 179,
        videoUrl: reelUrl(5),
        category: 'South Indian'
      },
      {
        name: 'Tandoori Butter Naan Basket',
        description: 'Hand-stretched naan slapped onto the clay tandoor wall, pulled out blistered and brushed with butter.',
        price: 99,
        videoUrl: reelUrl(6),
        category: 'Breads'
      }
    ]
  },
  {
    name: 'Burger Palace',
    ownerName: 'Chef Marco',
    email: 'burgerpalace@foodreel.com',
    phone: '+91 76543 21000',
    address: '7 Flame Lane, HSR Layout',
    city: 'Bangalore',
    cuisineType: 'Grill & Wood-Fired',
    menu: [
      {
        name: 'Flame-Grilled Double Cheeseburger',
        description: 'Two smashed patties straight off the open flame, aged cheddar melted on top, pickles and house sauce.',
        price: 299,
        videoUrl: reelUrl(2),
        category: 'Burgers'
      },
      {
        name: 'Wood-Fired Margherita Pizza',
        description: 'Naples-style 60-hour dough, San Marzano tomato, fior di latte and basil, blistered in 90 seconds.',
        price: 449,
        videoUrl: reelUrl(3),
        category: 'Pizza'
      },
      {
        name: 'Creamy Alfredo Penne',
        description: 'Penne folded through a slow-reduced cream and parmesan sauce, cracked pepper and herbs to finish.',
        price: 359,
        videoUrl: reelUrl(7),
        category: 'Pasta'
      },
      {
        name: 'Molten Chocolate Lava Cake',
        description: 'Warm 70% dark chocolate cake with a liquid centre, finished with a ganache pour at the table.',
        price: 249,
        videoUrl: reelUrl(10),
        category: 'Desserts'
      }
    ]
  },
  {
    name: 'Wok and Roll',
    ownerName: 'Chef Lin',
    email: 'wokandroll@foodreel.com',
    phone: '+91 88009 11223',
    address: '77 Steam Street, Whitefield',
    city: 'Bangalore',
    cuisineType: 'Asian Street Food & Drinks',
    menu: [
      {
        name: 'Wok-Tossed Hakka Noodles',
        description: 'High-flame wok toss with julienned vegetables and a soy-chilli glaze that takes under three minutes.',
        price: 269,
        videoUrl: reelUrl(8),
        category: 'Chinese'
      },
      {
        name: 'Steamed Chicken Momos',
        description: 'Hand-pleated dumplings steamed in bamboo baskets, served with a fiery roasted tomato chutney.',
        price: 199,
        videoUrl: reelUrl(9),
        category: 'Momos'
      },
      {
        name: 'Iced Caramel Cold Coffee',
        description: 'Double espresso poured over ice and milk, salted caramel swirled through, no syrup shortcuts.',
        price: 189,
        videoUrl: reelUrl(11),
        category: 'Beverages'
      },
      {
        name: 'Berry Burst Mocktail',
        description: 'Muddled wild berries, lime and soda poured in slow motion over crushed ice. Zero syrup, zero alcohol.',
        price: 229,
        videoUrl: reelUrl(12),
        category: 'Beverages'
      }
    ]
  }
];

/**
 * seedInitialData Function
 * English: Registers the demo kitchens and attaches every reel in the library
 * to one of them. Safe to run on every boot: it replaces only the reels it
 * owns and never touches a dish a real partner uploaded.
 *
 * Hinglish (Crux):
 * Demo kitchens register karta hai aur library ki saari reels unke saath
 * attach karta hai. Har boot par safe hai — sirf apni hi seeded reels replace
 * karta hai, kisi asli partner ki upload ki hui dish ko nahi chhedta.
 */
async function seedInitialData() {
  try {
    const Partner = require('../models/partnerSchema');
    const Food = require('../models/foodSchema');
    const User = require('../models/userSchema');

    // Demo accounts are stored exactly the way a real signup stores them:
    // bcrypt hashed. Seeding the plain string meant every demo login failed,
    // because loginPartner() checks it with bcrypt.compare().
    // Hinglish: Demo password ko bcrypt se hash karke save karte hain. Pehle
    // plain text save hota tha, isliye demo login par 401 aata tha.
    const demoHash = await bcrypt.hash(DEMO_PASSWORD, 10);
    const isHashed = (value) => /^\$2[aby]?\$/.test(value || '');

    console.log('🌱 Seeding demo kitchens & the full reel library into MongoDB...');

    // Kitchens that were seeded under older names and are no longer used.
    // Their reels go with them, so the feed does not keep showing a kitchen
    // that is not in the catalogue any more.
    const retiredNames = ['The Biryani Express', 'The Liquid Lounge'];
    const retired = await Partner.find({ name: { $in: retiredNames } }).select('_id');
    if (retired.length > 0) {
      await Food.deleteMany({ foodPartner: { $in: retired.map((r) => r._id) } });
      await Partner.deleteMany({ _id: { $in: retired.map((r) => r._id) } });
      console.log(`🧹 Removed ${retired.length} retired demo kitchen(s) and their reels`);
    }

    // Legacy reels that pointed at the old video1-4 files.
    await Food.deleteMany({
      videoUrl: {
        $in: [
          '/videos/video1.mp4', '/videos/video2.mp4', '/videos/video3.mp4', '/videos/video4.mp4',
          // Dishes seeded with local reel paths before the clips moved to the
          // CDN. Removed here so reseeding replaces them instead of doubling up.
          // Hinglish: CDN par jaane se pehle wali local-path dishes — hata dete
          // hain taaki reseed par dish do baar na aaye.
          ...LEGACY_REEL_PATHS
        ]
      }
    });

    let partnersReady = 0;
    let reelsReady = 0;

    for (const kitchen of DEMO_KITCHENS) {
      // Register the kitchen if it is new, and repair it if it was seeded
      // before the password was hashed.
      // Hinglish: Kitchen naya ho to register karo, purana ho to uska
      // plain-text password theek kar do.
      let partner = await Partner.findOne({ email: kitchen.email });

      if (!partner) {
        partner = await Partner.create({
          name: kitchen.name,
          ownerName: kitchen.ownerName,
          email: kitchen.email,
          password: demoHash,
          phone: kitchen.phone,
          address: kitchen.address,
          city: kitchen.city,
          cuisineType: kitchen.cuisineType
        });
        console.log(`🏪 Registered demo kitchen: ${kitchen.name} <${kitchen.email}>`);
      } else if (!isHashed(partner.password)) {
        await Partner.updateOne({ _id: partner._id }, { $set: { password: demoHash } });
        console.log(`🔧 Repaired unhashed password for ${kitchen.email}`);
      }

      partnersReady += 1;

      // Replace this kitchen's seeded reels, leaving anything the partner
      // uploaded themselves untouched.
      const seededUrls = kitchen.menu.map((dish) => dish.videoUrl);
      await Food.deleteMany({ videoUrl: { $in: seededUrls } });
      await Food.create(
        kitchen.menu.map((dish) => ({
          ...dish,
          foodPartner: partner._id,
          likesCount: 0,
          savesCount: 0
        }))
      );
      reelsReady += kitchen.menu.length;
    }

    // A diner account to sign in with. Without this there was no way to test
    // the viewer side without registering by hand first.
    // Hinglish: Ek demo diner account, taaki user side bina naya signup kiye
    // test kiya ja sake.
    const demoUserEmail = 'demo@foodreel.com';
    const demoUser = await User.findOne({ email: demoUserEmail }).select('_id password');
    if (!demoUser) {
      await User.create({ username: 'demo_foodie', email: demoUserEmail, password: demoHash });
      console.log(`👤 Demo diner account created: ${demoUserEmail}`);
    } else if (!isHashed(demoUser.password)) {
      await User.updateOne({ _id: demoUser._id }, { $set: { password: demoHash } });
      console.log(`🔧 Repaired unhashed demo diner password: ${demoUserEmail}`);
    }

    console.log(`✅ ${partnersReady} kitchens and ${reelsReady} reels ready in MongoDB`);
    // Printed for local development only; a hosted server's logs are not the
    // place for a working password, even a demo one.
    // Hinglish: Ye line sirf local development me — hosted server ke logs me
    // chalne wala password chhapna theek nahi.
    if (!isProduction) {
      console.log(`🔑 Demo logins — diner: ${demoUserEmail} | kitchens: ${DEMO_KITCHENS.map((k) => k.email).join(', ')} | password: ${DEMO_PASSWORD}`);
    }
  } catch (err) {
    console.error('Seeding error:', err);
  }
}

/**
 * dbconnect Function
 * English: Connects to MongoDB using Mongoose with local fallback or cloud Atlas URI.
 * Calls seedInitialData once connected.
 *
 * Hinglish (Crux):
 * Ye function Mongoose ke through MongoDB database ko connect karta hai,
 * aur connect hote hi seedInitialData function ko run karta hai.
 */
function dbconnect() {
  /**
   * redact
   * English: Strips the credentials out of a connection string before it is
   *          logged. The success line used to print the whole MONGODB_URI,
   *          which on a hosted server wrote the database username and password
   *          into the deployment logs in plain text.
   * Hinglish: Connection string me se username/password hata deta hai. Pehle
   *           poora MONGODB_URI log hota tha — matlab Render ke logs me database
   *           ka password plain text me chhap jata tha.
   */
  const redact = (uri) => uri.replace(/\/\/[^@/]+@/, '//<credentials>@');

  mongoose
    .connect(MONGODB_URI)
    .then(() => {
      console.log(`✅ MongoDB connected successfully to: ${redact(MONGODB_URI)}`);
      // Demo seeding is for local development and demo deployments. Set
      // SEED_DEMO_DATA=false to stop it rewriting the dish collection on boot.
      // Hinglish: Demo seeding development/demo ke liye hai. Production me band
      // karna ho to SEED_DEMO_DATA=false set kar dena.
      if (process.env.SEED_DEMO_DATA === 'false') {
        console.log('⏭️  Demo seeding skipped (SEED_DEMO_DATA=false)');
        return;
      }
      seedInitialData();
    })
    .catch((err) => {
      console.error('❌ MongoDB connection error:', err.message);
      if (isProduction) {
        console.error('💡 TIP: check MONGODB_URI in your hosting provider\'s environment settings, and that this server\'s IP is allowed in MongoDB Atlas -> Network Access.');
      }
    });
}

module.exports = dbconnect;
