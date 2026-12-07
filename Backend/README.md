# ⚡ Reel Food — Next-Gen Short-Video Food Discovery & Partner Platform

![React 19](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-v20+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express 5](https://img.shields.io/badge/Express-5.2-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas%20%2F%20Local-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8.1-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![ImageKit](https://img.shields.io/badge/ImageKit-Media%20CDN-0052CC?style=for-the-badge&logo=imagekit&logoColor=white)

An ultra-modern, high-performance short-form video discovery platform connecting hungry food lovers with local restaurants and culinary partners. Inspired by TikTok and Instagram Reels, **Reel Food** brings dishes to life through immersive 60fps vertical video feeds, real-time engagement, interactive store profiles, and a robust restaurant partner management system.

---

## ✨ Features at a Glance

### 📱 **User Short-Video Experience**
- **TikTok/Reels Feed**: Ultra-smooth vertical video feed with ambient blurred video mesh background and hardware-accelerated 60fps scrolling.
- **Interactive Engagement**: Real-time Like and Save buttons with animated counters, comment drawers, and quick link sharing.
- **Floating Controls**: Left & right floating control bars for quick navigation to Liked/Saved lists, prev/next reel stepping, and mute toggle.
- **Store Popup & Catalog**: View restaurant store profiles directly from any video reel, browse their video menu catalog, and initiate quick orders.
- **Liked & Saved Collections**: Dedicated pages to rewatch saved dishes and favorited food reels.
- **Logout Confirmation Modal**: Elegant glassmorphic popup modal confirming user/partner logout actions.

### 🏪 **Restaurant Partner Dashboard**
- **Secure Authentication**: Partner registration and login secured with JWT HTTP-only cookies and Bcrypt password hashing.
- **Reel Video & Item Upload**: Direct video upload integrated with **ImageKit CDN** for seamless cloud processing and global media delivery.
- **Menu Item Listing**: Manage food item titles, prices, descriptions, categories, and video reel links in real-time.

---

## 🛠️ Architecture & Tech Stack

```mermaid
graph TD
    Client[React 19 + Vite Frontend] -->|REST API + Cookies| API[Express 5 Node.js Backend]
    API -->|Mongoose ODM| DB[(MongoDB Database)]
    API -->|Video Upload SDK| ImageKit[ImageKit Cloud Media CDN]
```

| Layer | Technologies Used |
|---|---|
| **Frontend** | React 19, Vite, React Router DOM v7, Remix Icons (`ri-`), Modern Glassmorphism CSS |
| **Backend** | Node.js (v20+), Express.js (v5), Cookie Parser, CORS, Helmet, Morgan |
| **Authentication** | JSON Web Tokens (JWT), HTTP-Only Cookies, Bcrypt.js |
| **Database** | MongoDB (Local / Atlas), Mongoose ODM, Automated DB Seeder |
| **Media Cloud** | ImageKit Node SDK, Multer File Parser |

---

## 📁 Repository Structure

```text
reel/
├── Backend/                      # Node.js Express 5 API Server
│   ├── server.js                 # Server entry point & timeout configuration
│   ├── .env                      # Environment configurations (PORT, MongoDB, ImageKit)
│   └── src/
│       ├── app.js                # Express app setup & CORS/cookie middlewares
│       ├── controller/           # Business logic (Auth, Food, Partner, Actions)
│       ├── database/
│       │   └── a.js              # MongoDB connection & auto-seeding script
│       ├── middlewares/          # JWT authentication guard middlewares
│       ├── models/               # Mongoose Schemas (User, Partner, Food, Like, Saved)
│       ├── routes/               # API route endpoints
│       └── services/             # ImageKit cloud media upload service
│
├── Frontend/                     # React 19 Vite Web Application
│   ├── index.html                # HTML entry point with Remix Icons & Fonts
│   ├── vite.config.js            # Vite configuration
│   └── src/
│       ├── components/           # Reusable components (StoreProfileCard, etc.)
│       ├── config/               # API base URL configuration
│       ├── pages/                # App pages (Home, UserFeed, StorePage, PartnerDashboard)
│       │   ├── user/             # UserFeed, LikedReelsPage, SavedReelsPage, StorePage
│       │   └── partner/          # PartnerDashboard, PartnerLogin, PartnerRegister
│       └── index.css             # Glassmorphism design system & responsive layout
└── videos/                       # Local HD demonstration food reels
```

---

## ⚡ Quick Start Guide

### **Prerequisites**
- **Node.js** v20.0.0 or higher
- **MongoDB** running locally on port `27017` OR a **MongoDB Atlas** URI

---

### **1. Clone & Set Up Backend**

```bash
cd Backend
npm install
```

Create or verify the `.env` file inside `Backend/.env`:

```env
PORT=5000

# Required. The server refuses to start without these two.
# Generate a secret with:
#   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
JWT_SECRET=at_least_32_random_characters
MONGODB_URI=mongodb://127.0.0.1:27017/reel

# Required in production, so uploaded reels survive a restart.
# Without these the server writes videos to local disk, which a host like
# Render wipes on every deploy.
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
IMAGEKIT_PUBLIC_KEY=your_imagekit_public_key
IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/your_endpoint

# Optional. Comma-separated list of browser origins allowed to call this API
# with cookies. Local dev ports are always allowed. Leave it unset and any
# *.vercel.app origin is accepted too; set it to pin the API to your own site:
#   ALLOWED_ORIGINS=https://your-site.vercel.app
ALLOWED_ORIGINS=

# Optional. Set to false to stop the demo kitchens and reels being re-seeded
# on every boot.
SEED_DEMO_DATA=true
```

| Variable | Required | Notes |
|---|---|---|
| `JWT_SECRET` | **yes** | Signs session cookies. Use 32+ random characters. Changing it signs everyone out. |
| `MONGODB_URI` | **yes** | Connection string. Never logged in full — credentials are redacted. |
| `IMAGEKIT_*` | in production | Where reel videos are stored. Falls back to local disk when unset. |
| `ALLOWED_ORIGINS` | no | Cookie-bearing origins allowed through CORS. |
| `SEED_DEMO_DATA` | no | `false` disables demo seeding on boot. |
| `PORT` | no | Defaults to `5000`. |

Start the Backend Development Server:

```bash
npm run dev
```

> **Note**: On startup, MongoDB connects automatically and seeds accurate initial food partners and video reels if the database is clean!

---

### **2. Set Up Frontend**

In a **second terminal window**:

```bash
cd Frontend
npm install
npm run dev
```

The Vite dev server will launch at:
👉 **`http://localhost:5173`**

---

## 🔌 API Endpoints Summary

### **Auth Routes (`/api/auth`)**
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/user/register` | Register new user account |
| `POST` | `/auth/user/login` | User login (sets HTTP-only cookie) |
| `GET`  | `/auth/user/logout` | User logout & clear cookie |
| `POST` | `/auth/partner/register` | Register new food partner store |
| `POST` | `/auth/partner/login` | Partner store login |
| `GET`  | `/auth/partner/logout` | Partner store logout |

### **Food & Reel Routes (`/api/food`)**

`Auth` says which session the route needs: `partner` a signed-in food partner,
`diner` a signed-in user, `—` open to anyone.

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET`  | `/food/all` | — | Get all video reels for the user feed |
| `GET`  | `/food/partner/:partnerId` | — | Get partner details and food menu catalog |
| `GET`  | `/food/my-items` | partner | Get listed items for the signed-in partner |
| `POST` | `/food/add` | partner | Create food item & upload video reel |
| `POST` | `/food/:foodId/like` | diner | Toggle Like status on a reel |
| `POST` | `/food/:foodId/save` | diner | Toggle Save status on a reel |
| `GET`  | `/food/user/liked` | diner | Get the signed-in diner's liked reels |
| `GET`  | `/food/user/saved` | diner | Get the signed-in diner's saved reels |
| `GET`  | `/food/user/interactions` | diner | Liked/saved lookup maps for the feed |

---

## 🎨 Key UI Highlights

- **Custom Logout Modal**: Modal asking *"Are you sure you want to logout?"* with *"No, Stay"* and *"Yes, Logout"* options for user and partner safety.
- **Accurate Media Alignment**: Video reels aligned with authentic dishes:
  - 🍲 **`video1.mp4`**: Hyderabadi Dum Biryani (*Royal Biryani House*)
  - 🍚 **`video2.mp4`**: Special Dum Biryani Plate (*The Biryani Express*)
  - 🍔 **`video3.mp4`**: Sizzling Double Cheese Burger (*Burger Palace*)
  - 🍹 **`video4.mp4`**: Artisanal Berry Mocktail (*The Liquid Lounge*)

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check out the repository issues page.

---

## 📄 License

This project is licensed under the **ISC License**.





Avoid the typical AI-generated look:
- No purple/blue/pink gradients, no neon glows, no glassmorphism.
- No emojis used as icons or decoration. Use a proper icon set (Lucide or React Icons) sparingly, or no icons at all.
- No generic hero text like "Welcome to X", "Revolutionize your...", or "Unlock the power of...".
- No row of three identical feature cards with icon + title + description.
- No excessive rounded corners, drop shadows, or hover animations on everything.
- No centered-everything layouts. Use left-aligned text and varied section layouts.

Colors:
- Choose ONE palette: one primary color, one neutral scale (off-white background, dark gray text, never pure black), and one accent used only for buttons and key highlights.
- Define them as CSS variables in one place and reuse them everywhere. No random extra colors.

Typography:
- Use ONE font pair from Google Fonts (one for headings, one for body). 
- Define a clear size scale (e.g. 14 / 16 / 20 / 28 / 40px) and use it consistently. Body text must be easy to read: 16px minimum, comfortable line height.

Spacing and layout:
- Use a consistent spacing scale (4, 8, 16, 24, 32, 48, 64px). No random pixel values.
- Use a max content width (about 1100-1200px) with proper padding.
- Each page should have its own layout suited to its content, not the same template repeated.
- Must be fully responsive: mobile, tablet, desktop.

Components:
- Keep buttons, inputs, cards, and forms visually consistent across all pages.
- Subtle borders and light shadows only. Small border radius (4-8px).
- Include real states: loading spinners, empty states, form validation errors, and success messages.
- Navbar should be simple and standard; footer should be minimal.

Content:
- Use realistic, topic-specific text and data. Never "Lorem ipsum", "John Doe", "Company Name", or "Feature One".
- Write copy in a plain, human tone. Short sentences, no marketing buzzwords.

Motion:
- Keep animation minimal: only simple transitions (150-200ms) on hover and focus. No scroll animations, floating elements, or auto-playing effects.

Styling approach:
- Use plain CSS modules or Tailwind, whichever I specify, but keep it consistent. No mixing styling methods.ru
