/**
 * FILE: src/config/reels.js
 * ============================================================================
 * English:
 * Where the twelve demo reel clips are served from.
 *
 * These clips are not in the repository -- they are large binaries, kept out
 * of git deliberately (see the root .gitignore). They used to be referenced as
 * local paths like /videos/reel01.mp4, which resolve only when the dev server
 * is run from a checkout that still has the files on disk. On the deployed
 * site those files do not exist, so every demo reel rendered as a black box.
 *
 * They now come from ImageKit, the same CDN the partner dashboard uploads to.
 * The endpoint is a public delivery URL, not a credential.
 *
 * Hinglish (Crux):
 * Demo ke baarah clips repo me nahi hain -- bade video files hain, jaan-bujh
 * kar git se bahar rakhe gaye hain. Pehle local path (/videos/reel01.mp4) use
 * hota tha, jo sirf local machine par chalta hai; deployed site par wo file
 * hoti hi nahi, isliye har reel kaali dikhti thi. Ab ImageKit CDN se aate hain.
 * Ye endpoint public hai, koi secret nahi.
 * ============================================================================
 */

// Overridable so a different ImageKit account can be pointed at without a
// code change. Hinglish: Doosre ImageKit account ke liye env se badal sakte hain.
const CDN_BASE = import.meta.env.VITE_REEL_CDN_BASE || 'https://ik.imagekit.io/hxnxttqfl'

/**
 * reelUrl
 * English: CDN URL for demo clip n (1-12), e.g. reelUrl(1).
 * Hinglish: Demo clip n (1-12) ka CDN URL.
 */
export const reelUrl = (n) => `${CDN_BASE}/food-reels/reel${String(n).padStart(2, '0')}.mp4`

/** All twelve, in order. Hinglish: Saare baarah, order me. */
export const REEL_URLS = Array.from({ length: 12 }, (_, i) => reelUrl(i + 1))
