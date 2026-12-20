import { AwsClient } from "aws4fetch";

/**
 * Cloudflare Worker for media.aurachieve.com -> Private Backblaze B2 (`aurachieve`)
 *
 * Gives you:
 * - Free unlimited egress between Backblaze B2 and Cloudflare (Bandwidth Alliance)
 * - Global Cloudflare Edge caching for images, avatars, and video chunks
 * - Full privacy: only requests carrying a valid backend-issued HMAC (?exp=...&sig=...)
 *   are allowed through to the private bucket.
 *
 * Required Worker Secrets / Variables:
 *   B2_KEY_ID             (secret)  Backblaze Application Key ID (read-only recommended)
 *   B2_APPLICATION_KEY    (secret)  Backblaze Application Key
 *   MEDIA_SIGNING_SECRET  (secret)  Same random secret set in AurAchieve-backend Vercel env
 *   B2_ENDPOINT           (var)     https://s3.us-east-005.backblazeb2.com
 *   B2_REGION             (var)     us-east-005
 *   B2_BUCKET             (var)     aurachieve
 */

function toBase64Url(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function verifySignature(key, exp, sig, secret) {
  if (!key || !exp || !sig || !secret) return false;
  const expNum = Number(exp);
  if (!Number.isFinite(expNum) || expNum < Math.floor(Date.now() / 1000)) {
    return false;
  }

  const enc = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    cryptoKey,
    enc.encode(`${key}:${exp}`),
  );
  return timingSafeEqual(toBase64Url(signature), sig);
}

export default {
  async fetch(request, env, ctx) {
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
          "Access-Control-Allow-Headers": "Range, Content-Type",
          "Access-Control-Max-Age": "86400",
        },
      });
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    const url = new URL(request.url);
    const rawPath = url.pathname.replace(/^\/+/, "");
    const objectKey = rawPath
      .split("/")
      .map((seg) => decodeURIComponent(seg))
      .join("/");

    if (!objectKey || objectKey.includes("..")) {
      return new Response("Bad Request", { status: 400 });
    }

    const exp = url.searchParams.get("exp");
    const sig = url.searchParams.get("sig");

    const valid = await verifySignature(objectKey, exp, sig, env.MEDIA_SIGNING_SECRET);
    if (!valid) {
      return new Response("Forbidden", { status: 403 });
    }

    // Cache by object path only (ignoring changing exp/sig tokens) so repeat reads hit edge cache!
    const cache = caches.default;
    const isRangeRequest = request.headers.has("Range");
    const cacheKey = new Request(`https://${url.host}/${rawPath}`, { method: "GET" });

    if (!isRangeRequest && request.method === "GET") {
      const cached = await cache.match(cacheKey);
      if (cached) {
        return cached;
      }
    }

    const aws = new AwsClient({
      accessKeyId: env.B2_KEY_ID,
      secretAccessKey: env.B2_APPLICATION_KEY,
      service: "s3",
      region: env.B2_REGION || "us-east-005",
    });

    const endpoint = (env.B2_ENDPOINT || "https://s3.us-east-005.backblazeb2.com").replace(/\/$/, "");
    const bucket = env.B2_BUCKET || "aurachieve";
    const encodedKey = objectKey.split("/").map(encodeURIComponent).join("/");
    const upstreamUrl = `${endpoint}/${bucket}/${encodedKey}`;

    const upstreamHeaders = new Headers();
    const range = request.headers.get("Range");
    if (range) upstreamHeaders.set("Range", range);

    const upstreamRes = await aws.fetch(upstreamUrl, {
      method: request.method,
      headers: upstreamHeaders,
    });

    if (!upstreamRes.ok && upstreamRes.status !== 206) {
      return new Response(upstreamRes.status === 404 ? "Not Found" : "Upstream Error", {
        status: upstreamRes.status === 404 ? 404 : 502,
      });
    }

    const headers = new Headers(upstreamRes.headers);
    const isAvatar = objectKey.startsWith("avatars/");
    headers.set("Cache-Control", isAvatar ? "public, max-age=300, s-maxage=3600" : "public, max-age=3600, s-maxage=86400");
    headers.set("Access-Control-Allow-Origin", "*");
    headers.set("Access-Control-Expose-Headers", "Content-Length, Content-Range, Accept-Ranges");

    const response = new Response(upstreamRes.body, {
      status: upstreamRes.status,
      headers,
    });

    if (!isRangeRequest && request.method === "GET" && upstreamRes.status === 200) {
      ctx.waitUntil(cache.put(cacheKey, response.clone()));
    }

    return response;
  },
};
