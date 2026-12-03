import crypto from "node:crypto";

const APPWRITE_ENDPOINT = (process.env.APPWRITE_ENDPOINT || "https://fra.cloud.appwrite.io/v1").replace(/\/$/, "");
const APPWRITE_PROJECT_ID = process.env.APPWRITE_PROJECT_ID || "6800a2680008a268a6a3";
const DATA_DATABASE_ID = process.env.DATA_DATABASE_ID || "682b4f5d001a3ccf8ada";
const WRAPPED_COLLECTION_ID = process.env.WRAPPED_COLLECTION_ID || "wrapped_2026";
const MEMORYLANES_STORAGE_BUCKET_ID = process.env.MEMORYLANES_STORAGE_BUCKET_ID || "6957d8c0001c106bf6cf";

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
  const fileId = String(req.query?.f || "").trim();
  const secret = process.env.WRAPPED_SIGNING_SECRET || process.env.MEMORYLANES_ENCRYPTION_KEY;
  const apiKey = process.env.APPWRITE_API_KEY;

  if (!secret || !apiKey) {
    return res.status(500).json({ error: "Server credentials are not configured." });
  }
  if (!fileId || !verifyToken(userId, token, secret)) {
    return res.status(403).json({ error: "Forbidden." });
  }

  const authHeaders = {
    "X-Appwrite-Project": APPWRITE_PROJECT_ID,
    "X-Appwrite-Key": apiKey,
  };

  // Verify fileId belongs to this user's wrapped_2026 media allowlist
  const docRes = await fetch(
    `${APPWRITE_ENDPOINT}/databases/${DATA_DATABASE_ID}/collections/${WRAPPED_COLLECTION_ID}/documents/${encodeURIComponent(userId)}`,
    { headers: authHeaders },
  );
  if (!docRes.ok) {
    return res.status(404).json({ error: "Wrapped not found." });
  }

  const doc = await docRes.json();
  const stats = JSON.parse(doc.statsJson || "{}");
  const allowed = Array.isArray(stats.mediaFiles) && stats.mediaFiles.some((m) => m.fileId === fileId);
  if (!allowed) {
    return res.status(403).json({ error: "Media file not authorized for this Wrapped." });
  }

  const fetchHeaders = { ...authHeaders };
  if (req.headers?.range) {
    fetchHeaders.Range = req.headers.range;
  }

  const fileRes = await fetch(
    `${APPWRITE_ENDPOINT}/storage/buckets/${MEMORYLANES_STORAGE_BUCKET_ID}/files/${encodeURIComponent(fileId)}/view`,
    { headers: fetchHeaders },
  );

  if (!fileRes.ok && fileRes.status !== 206) {
    return res.status(fileRes.status === 404 ? 404 : 502).json({ error: "Could not load media file." });
  }

  const contentType = fileRes.headers.get("content-type") || "application/octet-stream";
  const contentRange = fileRes.headers.get("content-range");
  const acceptRanges = fileRes.headers.get("accept-ranges");
  res.setHeader("Content-Type", contentType);
  res.setHeader("Cache-Control", "private, max-age=3600");
  if (contentRange) res.setHeader("Content-Range", contentRange);
  if (acceptRanges) res.setHeader("Accept-Ranges", acceptRanges);

  const buf = Buffer.from(await fileRes.arrayBuffer());
  res.setHeader("Content-Length", String(buf.length));
  return res.status(fileRes.status).send(buf);
}
