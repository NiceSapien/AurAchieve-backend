import crypto from "node:crypto";

const APPWRITE_ENDPOINT = (process.env.APPWRITE_ENDPOINT || "https://fra.cloud.appwrite.io/v1").replace(/\/$/, "");
const APPWRITE_PROJECT_ID = process.env.APPWRITE_PROJECT_ID || "6800a2680008a268a6a3";
const DATA_DATABASE_ID = process.env.DATA_DATABASE_ID || "682b4f5d001a3ccf8ada";
const WRAPPED_COLLECTION_ID = process.env.WRAPPED_COLLECTION_ID || "wrapped_2026";
const AURAPAGE_COLLECTION_ID = process.env.AURAPAGE_COLLECTION_ID || "aurapage";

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
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  const userId = String(body.u || "").trim();
  const token = String(body.t || "").trim();
  const secret = process.env.WRAPPED_SIGNING_SECRET || process.env.MEMORYLANES_ENCRYPTION_KEY;
  const apiKey = process.env.APPWRITE_API_KEY;

  if (!secret || !apiKey) {
    return res.status(500).json({ error: "Server credentials are not configured." });
  }
  if (!verifyToken(userId, token, secret)) {
    return res.status(403).json({ error: "Invalid link signature." });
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
    return res.status(404).json({ error: "Wrapped 2026 document not found." });
  }

  const wrappedDoc = await docRes.json();
  const slidesObj = JSON.parse(wrappedDoc.slidesJson || "{}");
  const title = slidesObj.overview_title || wrappedDoc.archetypeTitle || "2026 AurAchieve Wrapped";
  const track = wrappedDoc.topTrackName ? ` · #1 Track: ${wrappedDoc.topTrackName}` : "";
  const bioText = `2026: ${title}${track}`.slice(0, 180);

  const patchRes = await fetch(
    `${APPWRITE_ENDPOINT}/databases/${DATA_DATABASE_ID}/collections/${AURAPAGE_COLLECTION_ID}/documents/${encodeURIComponent(userId)}`,
    {
      method: "PATCH",
      headers,
      body: JSON.stringify({ data: { bio: bioText } }),
    },
  );

  if (!patchRes.ok) {
    if (patchRes.status === 404) {
      return res.status(404).json({ error: "Set up your Aura Page in the app first to pin your archetype." });
    }
    return res.status(502).json({ error: "Failed to update Aura Page." });
  }

  return res.status(200).json({ message: "Pinned to your Aura Page!", bio: bioText });
}
