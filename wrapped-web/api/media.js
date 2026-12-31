import crypto from "node:crypto";

const APPWRITE_ENDPOINT = (process.env.APPWRITE_ENDPOINT || "https://sgp.cloud.appwrite.io/v1").replace(/\/$/, "");
const APPWRITE_PROJECT_ID = process.env.APPWRITE_PROJECT_ID || "6b1f90e2001ab6647686";
const DATA_DATABASE_ID = process.env.DATA_DATABASE_ID || "682b4f5d001a3ccf8ada";
const WRAPPED_COLLECTION_ID = process.env.WRAPPED_COLLECTION_ID || "wrapped_2026";
const MEMORYLANES_STORAGE_BUCKET_ID = process.env.MEMORYLANES_STORAGE_BUCKET_ID || "69538a24001337545e6b";

function normalizeUrl(raw, fallback = "") {
  const trimmed = String(raw || fallback || "").trim().replace(/\/+$/, "");
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

const B2_ENDPOINT = normalizeUrl(process.env.B2_ENDPOINT, "https://s3.us-east-005.backblazeb2.com");
const B2_REGION = (process.env.B2_REGION || "us-east-005").trim();
const B2_BUCKET = (process.env.B2_BUCKET || "aurachieve").trim();
const B2_KEY_ID = (process.env.B2_KEY_ID || "").trim();
const B2_APPLICATION_KEY = (process.env.B2_APPLICATION_KEY || "").trim();
const MEDIA_BASE_URL = normalizeUrl(process.env.MEDIA_BASE_URL);
const MEDIA_SIGNING_SECRET = (process.env.MEDIA_SIGNING_SECRET || "").trim();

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

function hmac(key, data) {
  return crypto.createHmac("sha256", key).update(data).digest();
}

function sha256Hex(data) {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function signB2PresignedGetUrl(objectKey, expiresIn = 300) {
  if (MEDIA_BASE_URL && MEDIA_SIGNING_SECRET) {
    const exp = Math.floor(Date.now() / 1000) + expiresIn;
    const encodedKey = objectKey.split("/").map(encodeURIComponent).join("/");
    const sig = crypto
      .createHmac("sha256", MEDIA_SIGNING_SECRET)
      .update(`${objectKey}:${exp}`)
      .digest("base64url");
    return `${MEDIA_BASE_URL}/${encodedKey}?exp=${exp}&sig=${sig}`;
  }

  const endpointUrl = new URL(B2_ENDPOINT);
  const host = endpointUrl.host;
  const canonicalUri = `/${encodeURIComponent(B2_BUCKET)}/${objectKey.split("/").map(encodeURIComponent).join("/")}`;
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const credentialScope = `${dateStamp}/${B2_REGION}/s3/aws4_request`;

  const queryParams = new URLSearchParams({
    "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
    "X-Amz-Credential": `${B2_KEY_ID}/${credentialScope}`,
    "X-Amz-Date": amzDate,
    "X-Amz-Expires": String(expiresIn),
    "X-Amz-SignedHeaders": "host",
  });
  queryParams.sort();

  const canonicalRequest = [
    "GET",
    canonicalUri,
    queryParams.toString(),
    `host:${host}\n`,
    "host",
    "UNSIGNED-PAYLOAD",
  ].join("\n");

  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmac(`AWS4${B2_APPLICATION_KEY}`, dateStamp);
  const kRegion = hmac(kDate, B2_REGION);
  const kService = hmac(kRegion, "s3");
  const kSigning = hmac(kService, "aws4_request");
  const signature = crypto.createHmac("sha256", kSigning).update(stringToSign).digest("hex");

  queryParams.append("X-Amz-Signature", signature);
  return `${B2_ENDPOINT}${canonicalUri}?${queryParams.toString()}`;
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

  const rangeHeader = req.headers?.range ? { Range: req.headers.range } : {};
  let fileRes = null;

  if (B2_KEY_ID && B2_APPLICATION_KEY) {
    // Try user-scoped key first, then legacy key from Appwrite migration.
    for (const candidateKey of [`memories/${userId}/${fileId}`, `memories/${fileId}`, fileId]) {
      const signedUrl = signB2PresignedGetUrl(candidateKey, 300);
      const attempt = await fetch(signedUrl, { headers: rangeHeader });
      if (attempt.ok || attempt.status === 206) {
        fileRes = attempt;
        break;
      }
      if (attempt.status !== 404) {
        fileRes = attempt;
        break;
      }
    }
  } else {
    fileRes = await fetch(
      `${APPWRITE_ENDPOINT}/storage/buckets/${MEMORYLANES_STORAGE_BUCKET_ID}/files/${encodeURIComponent(fileId)}/view`,
      { headers: { ...authHeaders, ...rangeHeader } },
    );
  }

  if (!fileRes || (!fileRes.ok && fileRes.status !== 206)) {
    return res.status(fileRes?.status === 404 ? 404 : 502).json({ error: "Could not load media file." });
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
