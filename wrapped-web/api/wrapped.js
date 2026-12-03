import crypto from "node:crypto";

const APPWRITE_ENDPOINT = (process.env.APPWRITE_ENDPOINT || "https://fra.cloud.appwrite.io/v1").replace(/\/$/, "");
const APPWRITE_PROJECT_ID = process.env.APPWRITE_PROJECT_ID || "6800a2680008a268a6a3";
const DATA_DATABASE_ID = process.env.DATA_DATABASE_ID || "682b4f5d001a3ccf8ada";
const WRAPPED_COLLECTION_ID = process.env.WRAPPED_COLLECTION_ID || "wrapped_2026";
const PROFILES_COLLECTION_ID = process.env.PROFILES_COLLECTION_ID || "682b517c00313d768786";

function verifyToken(userId, token, secret) {
  if (!userId || !token || !secret) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`wrapped_2026:${userId}`)
    .digest("base64url");
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const userId = String(req.query?.u || "").trim();
  const token = String(req.query?.t || "").trim();
  const secret = process.env.WRAPPED_SIGNING_SECRET || process.env.MEMORYLANES_ENCRYPTION_KEY;
  const apiKey = process.env.APPWRITE_API_KEY;

  if (!secret || !apiKey) {
    return res.status(500).json({ error: "Server credentials are not configured on Vercel." });
  }
  if (!verifyToken(userId, token, secret)) {
    return res.status(403).json({ error: "Invalid or expired Wrapped link." });
  }

  const headers = {
    "X-Appwrite-Project": APPWRITE_PROJECT_ID,
    "X-Appwrite-Key": apiKey,
    "Content-Type": "application/json",
  };

  const docRes = await fetch(
    `${APPWRITE_ENDPOINT}/databases/${DATA_DATABASE_ID}/collections/${WRAPPED_COLLECTION_ID}/documents/${encodeURIComponent(userId)}`,
    { headers },
  );

  if (!docRes.ok) {
    return res.status(docRes.status === 404 ? 404 : 502).json({ error: "Wrapped 2026 not found for this user." });
  }

  const doc = await docRes.json();
  const stats = JSON.parse(doc.statsJson);
  const slides = JSON.parse(doc.slidesJson);

  // Backfill firstName if an older wrapped_2026 doc didn't include it
  if (!stats.firstName) {
    const profRes = await fetch(
      `${APPWRITE_ENDPOINT}/databases/${DATA_DATABASE_ID}/collections/${PROFILES_COLLECTION_ID}/documents/${encodeURIComponent(userId)}`,
      { headers },
    );
    if (profRes.ok) {
      const prof = await profRes.json();
      stats.firstName = (prof.name || "").trim().split(/\s+/)[0] || "friend";
    }
  }

  stats.closingSong = {
    ...(stats.closingSong || {
      trackId: "697409668",
      trackName: "The Best",
      artistName: "Tina Turner",
    }),
    previewUrl: process.env.CLOSING_SONG_URL || "/thebest.mp3",
    peakStartSec: process.env.CLOSING_SONG_URL ? 127 : 0,
  };

  res.setHeader("Cache-Control", "private, max-age=60");
  return res.status(200).json({
    userId,
    year: doc.year || 2026,
    stats,
    slides,
  });
}
