/**
 * FILE: src/services/storage.service.js
 * ============================================================================
 * English:
 * Stores an uploaded reel video and returns the URL the feed should play.
 *
 * ImageKit is the real destination. The previous version wrote the file to
 * Frontend/public/uploads on the backend's own disk, kicked off the ImageKit
 * upload without awaiting it, and threw away the URL ImageKit returned —
 * returning the local `/uploads/...` path instead. On a host like Render that
 * breaks twice over: the filesystem is ephemeral, so every deploy or restart
 * deletes the videos, and the frontend is served from a different domain
 * where `/uploads/...` resolves to nothing at all.
 *
 * Now the upload is awaited and its CDN URL is what gets saved on the dish.
 * The local-disk write remains only as a development fallback, for when no
 * ImageKit credentials are configured.
 *
 * Hinglish (Crux):
 * Ye service reel video ko store karti hai aur feed ke liye URL return karti hai.
 * Pehle video backend ki local disk par likhi jati thi, ImageKit upload bina
 * await kiye chalu kar diya jata tha aur uska URL phenk diya jata tha — return
 * hota tha local `/uploads/...` path. Render par iska matlab: restart par saari
 * videos gayab, aur frontend doosre domain par hone ki wajah se wo path kahin
 * kholta bhi nahi tha. Ab upload await hota hai aur ImageKit ka CDN URL hi
 * dish par save hota hai. Local disk sirf development fallback hai.
 * ============================================================================
 */

const ImageKit = require("@imagekit/nodejs");
const { toFile } = require("@imagekit/nodejs");
const fs = require('fs');
const path = require('path');
const {
  IMAGEKIT_PUBLIC_KEY: publicKey,
  IMAGEKIT_PRIVATE_KEY: privateKey,
  IMAGEKIT_URL_ENDPOINT: urlEndpoint
} = require('../config/env');

let imagekit = null;
if (publicKey && privateKey && urlEndpoint && !publicKey.includes('dummy')) {
  try {
    imagekit = new ImageKit({ publicKey, privateKey, urlEndpoint });
    console.log("✅ ImageKit configured — reel uploads go to the CDN");
  } catch (error) {
    console.error("❌ ImageKit initialisation failed:", error.message);
  }
} else {
  console.warn(
    "⚠️  ImageKit is not configured (IMAGEKIT_PUBLIC_KEY / IMAGEKIT_PRIVATE_KEY / " +
    "IMAGEKIT_URL_ENDPOINT). Uploads will be written to local disk, which does not " +
    "survive a restart on a hosted server."
  );
}

/**
 * isStorageConfigured
 * English: Whether uploads have a durable home. Callers can use this to refuse
 *          an upload in production rather than accept a file that will vanish.
 * Hinglish: Upload ke liye permanent jagah hai ya nahi.
 */
const isStorageConfigured = () => Boolean(imagekit);

/**
 * safeFileName
 * English: ImageKit replaces anything outside [a-zA-Z0-9.-] with '_'. Doing it
 *          here too keeps the name we log identical to the name stored.
 * Hinglish: Filename clean karta hai, taaki log aur stored naam same rahein.
 */
const safeFileName = (fileName) =>
  fileName
    ? `${Date.now()}_${fileName.replace(/[^a-zA-Z0-9.-]/g, '_')}`
    : `video_${Date.now()}.mp4`;

/**
 * saveToLocalDisk
 * English: Development-only fallback. Writes into the frontend's public folder
 *          so `npm run dev` can play the file straight away.
 * Hinglish: Sirf local development ke liye — file frontend ke public folder me
 *           likh deta hai taaki dev server par turant chal jaye.
 */
const saveToLocalDisk = (fileBuffer, cleanFileName) => {
  const uploadsDir = path.join(__dirname, '../../../Frontend/public/uploads');
  fs.mkdirSync(uploadsDir, { recursive: true });
  const localFilePath = path.join(uploadsDir, cleanFileName);
  fs.writeFileSync(localFilePath, fileBuffer);
  console.log("💾 Saved video to local disk (development fallback):", localFilePath);
  return `/uploads/${cleanFileName}`;
};

/**
 * uploadReelVideo
 * English: Uploads the video and returns the URL to store on the dish. Throws
 *          if a configured ImageKit upload fails, so the caller can report the
 *          failure instead of saving a dish whose video does not exist.
 *
 * Hinglish (Crux):
 * Video upload karke uska URL deta hai, jo dish par save hota hai. ImageKit
 * configured hai aur upload fail ho gaya to error throw karta hai — taaki aisi
 * dish save na ho jiska video hi na ho.
 *
 * @param {Buffer} fileBuffer - Bytes of the uploaded video (multer memoryStorage)
 * @param {string} fileName   - Original file name from the partner's device
 * @returns {Promise<string>} Public URL of the stored video
 */
const uploadReelVideo = async (fileBuffer, fileName) => {
  if (!fileBuffer?.length) {
    throw new Error('Upload failed: the video file was empty');
  }

  const cleanFileName = safeFileName(fileName);

  if (!imagekit) {
    // No CDN configured — development fallback.
    // Hinglish: CDN configured nahi hai, local disk par save kar dete hain.
    return saveToLocalDisk(fileBuffer, cleanFileName);
  }

  const response = await imagekit.files.upload({
    file: await toFile(fileBuffer, cleanFileName),
    fileName: cleanFileName,
    folder: '/food-reels',
    useUniqueFileName: true
  });

  if (!response?.url) {
    throw new Error('Upload failed: ImageKit did not return a URL for the video');
  }

  console.log("✅ Reel uploaded to ImageKit:", response.url);
  return response.url;
};

module.exports = {
  imagekit,
  isStorageConfigured,
  uploadReelVideo,
  // Kept so any older import of the previous name keeps working.
  // Hinglish: Purana naam bhi chalta rahe isliye alias rakha hai.
  uploadToImageKit: uploadReelVideo
};
