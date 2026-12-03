// Appwrite Function (Node.js 26 / ESM): generate-aura-wrapped
// Builds a life-showcase 2026 AurAchieve Wrapped for eligible non-E2EE users,
// stores once in wrapped_2026, and emails a passwordless signed link via Brevo SMTP.

const getEnv = (key) => {
  if (typeof globalThis.process !== "undefined" && globalThis.process?.env) {
    return globalThis.process.env[key];
  }
  if (typeof globalThis.Deno !== "undefined" && globalThis.Deno?.env?.get) {
    return globalThis.Deno.env.get(key);
  }
  return undefined;
};

const YEAR = 2026;
const MIN_ENTRIES_2026 = 5;
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const SYSTEM_INSTRUCTIONS = `You are the creative storyteller behind AurAchieve Wrapped 2026. This is NOT a dry stats dashboard—it is an intimate, emotionally resonant LIFE SHOWCASE inspired by Spotify Wrapped 2026. You will receive a user's anonymized pre-computed 2026 context, their saved "What have you been listening to" iTunes tracks, and their chronological non-E2EE journal entries (each with an entry_id and attached media info).

Follow these rules strictly:

1. Never invent or recalculate numbers, dates, or events: Ground every observation in the real entries and stats provided.
2. Emotional Arc (Heavy -> Growth -> Joy):
   - Start with the heavy, sad, or painful chapters of 2026 (breakups, deaths, grief, losses, loneliness, burnout, major setbacks) if present in the entries; if none are severe, focus honestly on their hardest struggles.
   - Gradually shift into turning points, resilience, growths, and real improvements.
   - End with genuinely happier moments and bright memories.
3. STRICT SEPARATION RULE (CRITICAL):
   - Happier moments, highlights, and golden quotes MUST NOT be connected to the sad/heavy events you surfaced earlier.
   - For example: if the user went through a breakup with someone, NEVER pick an earlier happy entry/photo/quote involving that same ex-partner or failed relationship as a "happy moment" or "golden quote". Cross-check names, relationships, and context across the entire year before selecting happy moments and quotes!
4. Pick real entry_ids for photos/videos:
   - When an entry has attached media (hasMedia: true), prefer referencing its exact entry_id on heavy_chapters, turning_point, and happy_moments so the app displays their real 2026 photos and videos. Never reuse a heavy entry_id in happy_moments.
5. Distinct Soundtrack Per Slide:
   - Assign a DIFFERENT saved iTunes track_id to EACH of the 7 slides, matching each slide's emotional tone (e.g., moody/reflective track for heavy_chapters, uplifting track for happy_moments). Only reuse a track_id if the user saved fewer than 7 distinct tracks. (Use "" if 0 tracks exist.)

Output strict JSON matching these 7 slides:
- intro_hook (Slide 1): Dramatic, warm opening tagline setting up their 2026 life story + track_id.
- heavy_chapters (Slide 2): Honest tribute to the hardest/saddest moments they survived in 2026 (headline, poignant 1-2 sentence reflection, entry_id of the relevant memory, and track_id).
- turning_point (Slide 3): The shift/resilience moment — headline, what changed, kinetic milestone reflection, entry_id, and track_id.
- numbers_pulse (Slide 4 - Interactive Vibe Quiz): Commentary on their dominant mood/rhythm + witty 2-line vibe_quiz_insight + busiest_month_note + streak_note + time_of_day_note + track_id.
- core_obsessions (Slide 5): Top 5 personal growths, improvements, or recurring themes across 2026 (each with title, insight, track_id) + top-level headline and track_id.
- happy_moments (Slide 6): Pure joy & wins strictly unrelated to heavy_chapters — headline, uplifting story, entry_ids (up to 3 happy entry_ids for their photo/video collage), soundtrack_era tie-in (top_track_id, top_track_name, top_artist_name, mood_story), and track_id.
- golden_quote & aura_archetype (Slide 7): An authentic uplifting quote from a positive/growth entry (strictly unrelated to heavy_chapters) + their unique 2026 Aura Archetype title, 2-sentence roast-meets-tribute description, 3 signature traits, and track_id.`;

const WRAPPED_RESPONSE_SCHEMA = {
  type: "OBJECT",
  required: [
    "intro_hook",
    "heavy_chapters",
    "turning_point",
    "numbers_pulse",
    "core_obsessions",
    "happy_moments",
    "golden_quote",
    "aura_archetype",
  ],
  properties: {
    intro_hook: {
      type: "OBJECT",
      required: ["headline", "tagline", "stat_callout", "track_id"],
      properties: {
        headline: { type: "STRING" },
        tagline: { type: "STRING" },
        stat_callout: { type: "STRING" },
        track_id: { type: "STRING" },
      },
    },
    heavy_chapters: {
      type: "OBJECT",
      required: ["headline", "reflection", "date_label", "entry_id", "track_id"],
      properties: {
        headline: { type: "STRING" },
        reflection: { type: "STRING" },
        date_label: { type: "STRING" },
        entry_id: { type: "STRING" },
        track_id: { type: "STRING" },
      },
    },
    turning_point: {
      type: "OBJECT",
      required: ["headline", "shift_story", "summary", "entry_id", "track_id"],
      properties: {
        headline: { type: "STRING" },
        shift_story: { type: "STRING" },
        summary: { type: "STRING" },
        entry_id: { type: "STRING" },
        track_id: { type: "STRING" },
      },
    },
    numbers_pulse: {
      type: "OBJECT",
      required: ["headline", "busiest_month_note", "streak_note", "time_of_day_note", "vibe_quiz_insight", "track_id"],
      properties: {
        headline: { type: "STRING" },
        busiest_month_note: { type: "STRING" },
        streak_note: { type: "STRING" },
        time_of_day_note: { type: "STRING" },
        vibe_quiz_insight: { type: "STRING" },
        track_id: { type: "STRING" },
      },
    },
    core_obsessions: {
      type: "OBJECT",
      required: ["headline", "themes", "track_id"],
      properties: {
        headline: { type: "STRING" },
        track_id: { type: "STRING" },
        themes: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            required: ["title", "insight", "track_id"],
            properties: {
              title: { type: "STRING" },
              insight: { type: "STRING" },
              track_id: { type: "STRING" },
            },
          },
        },
      },
    },
    happy_moments: {
      type: "OBJECT",
      required: ["headline", "joy_story", "entry_ids", "top_track_id", "top_track_name", "top_artist_name", "mood_story", "track_id"],
      properties: {
        headline: { type: "STRING" },
        joy_story: { type: "STRING" },
        entry_ids: { type: "ARRAY", items: { type: "STRING" } },
        top_track_id: { type: "STRING" },
        top_track_name: { type: "STRING" },
        top_artist_name: { type: "STRING" },
        mood_story: { type: "STRING" },
        track_id: { type: "STRING" },
      },
    },
    golden_quote: {
      type: "OBJECT",
      required: ["headline", "quote", "date", "context", "entry_id", "track_id"],
      properties: {
        headline: { type: "STRING" },
        quote: { type: "STRING" },
        date: { type: "STRING" },
        context: { type: "STRING" },
        entry_id: { type: "STRING" },
        track_id: { type: "STRING" },
      },
    },
    aura_archetype: {
      type: "OBJECT",
      required: ["title", "description", "traits", "track_id"],
      properties: {
        title: { type: "STRING" },
        description: { type: "STRING" },
        traits: { type: "ARRAY", items: { type: "STRING" } },
        track_id: { type: "STRING" },
      },
    },
  },
};

const requireEnv = () => {
  const endpoint = getEnv("APPWRITE_FUNCTION_API_ENDPOINT") || getEnv("APPWRITE_ENDPOINT");
  const projectId = getEnv("APPWRITE_FUNCTION_PROJECT_ID") || getEnv("APPWRITE_PROJECT_ID");
  const apiKey = getEnv("APPWRITE_FUNCTION_API_KEY") || getEnv("APPWRITE_API_KEY");
  const dataDbId = getEnv("DATA_DATABASE_ID") || getEnv("APPWRITE_DATABASE_ID");
  const memoryDbId = getEnv("MEMORYLANES_DATABASE_ID");
  const encryptionKey = getEnv("MEMORYLANES_ENCRYPTION_KEY");
  const vertexProjectId = getEnv("VERTEX_AI_PROJECT_ID");

  const missing = [];
  if (!endpoint) missing.push("APPWRITE_FUNCTION_API_ENDPOINT / APPWRITE_ENDPOINT");
  if (!projectId) missing.push("APPWRITE_FUNCTION_PROJECT_ID / APPWRITE_PROJECT_ID");
  if (!apiKey) missing.push("APPWRITE_FUNCTION_API_KEY / APPWRITE_API_KEY");
  if (!dataDbId) missing.push("DATA_DATABASE_ID / APPWRITE_DATABASE_ID");
  if (!memoryDbId) missing.push("MEMORYLANES_DATABASE_ID");
  if (!encryptionKey) missing.push("MEMORYLANES_ENCRYPTION_KEY");
  if (!vertexProjectId) missing.push("VERTEX_AI_PROJECT_ID");

  const saJson = getEnv("GOOGLE_SERVICE_ACCOUNT_JSON");
  const staticToken = getEnv("VERTEX_AI_ACCESS_TOKEN");
  if (!saJson && !staticToken) {
    missing.push("GOOGLE_SERVICE_ACCOUNT_JSON (or VERTEX_AI_ACCESS_TOKEN)");
  }

  if (missing.length) {
    throw new Error(`Missing environment variables: ${missing.join(", ")}`);
  }

  return {
    APPWRITE_ENDPOINT: endpoint,
    APPWRITE_PROJECT_ID: projectId,
    APPWRITE_API_KEY: apiKey,
    DATA_DATABASE_ID: dataDbId,
    PROFILES_COLLECTION_ID: getEnv("PROFILES_COLLECTION_ID") || getEnv("DATA_PROFILES_TABLE_ID") || "682b517c00313d768786",
    HABIT_COLLECTION_ID: getEnv("HABIT_COLLECTION_ID") || "68a1c7e0000154c39c82",
    WRAPPED_COLLECTION_ID: getEnv("WRAPPED_COLLECTION_ID") || "wrapped_2026",
    MEMORYLANES_DATABASE_ID: memoryDbId,
    MEMORYLANES_ENCRYPTION_KEY: encryptionKey,
    MEMORYLANES_LEGACY_TABLE_PREFIX: getEnv("MEMORYLANES_LEGACY_TABLE_PREFIX") || "user_",
    WRAPPED_SIGNING_SECRET: getEnv("WRAPPED_SIGNING_SECRET") || encryptionKey,
    VERTEX_AI_PROJECT_ID: vertexProjectId,
    VERTEX_AI_LOCATION: getEnv("VERTEX_AI_LOCATION") || "us",
    VERTEX_AI_MODEL: getEnv("VERTEX_AI_MODEL") || "gemini-4-carbon",
    GOOGLE_SERVICE_ACCOUNT_JSON: saJson,
    VERTEX_AI_ACCESS_TOKEN: staticToken,
    WRAPPED_APP_URL: (getEnv("WRAPPED_APP_URL") || "https://aurachieve-backend-wrapped-web.vercel.app").replace(/\/$/, ""),
    TESTMODE: String(getEnv("TESTMODE") || "").toLowerCase() === "true",
    TEST_USER_ID: getEnv("TEST_USER_ID") || "688b9ad9d8897babe26a",
  };
};

// --- Appwrite REST Client ---

const createAppwriteClient = (env) => {
  const baseUrl = env.APPWRITE_ENDPOINT.replace(/\/$/, "").replace(/\/v\d+$/, "");
  const headers = {
    "X-Appwrite-Project": env.APPWRITE_PROJECT_ID,
    "X-Appwrite-Key": env.APPWRITE_API_KEY,
    "Content-Type": "application/json",
  };

  const request = async (method, path, body, queries = []) => {
    const qs = queries.length ? `?${queries.map((q) => `queries[]=${encodeURIComponent(q)}`).join("&")}` : "";
    const res = await fetch(`${baseUrl}${path}${qs}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) {
      const text = await res.text();
      const err = new Error(`${method} ${path} failed (${res.status}): ${text}`);
      err.status = res.status;
      throw err;
    }
    if (res.status === 204) return {};
    return await res.json();
  };

  return {
    get: (path, queries = []) => request("GET", path, undefined, queries),
    post: (path, body) => request("POST", path, body),
  };
};

const listAllDocuments = async (appwrite, databaseId, collectionId, extraQueries = []) => {
  const out = [];
  let offset = 0;
  const limit = 100;
  while (true) {
    const res = await appwrite.get(
      `/v1/databases/${databaseId}/collections/${collectionId}/documents`,
      [...extraQueries, JSON.stringify({ method: "limit", values: [limit] }), JSON.stringify({ method: "offset", values: [offset] })],
    );
    const chunk = res.documents || [];
    out.push(...chunk);
    if (chunk.length < limit) break;
    offset += limit;
  }
  return out;
};

const ensureWrappedCollection = async (appwrite, databaseId, collectionId) => {
  try {
    await appwrite.get(`/v1/databases/${databaseId}/collections/${collectionId}`);
    return;
  } catch (err) {
    if (err?.status !== 404) throw err;
  }

  await appwrite.post(`/v1/databases/${databaseId}/collections`, {
    collectionId,
    name: collectionId,
    permissions: [],
    documentSecurity: true,
    enabled: true,
  });

  const stringAttrs = [
    { key: "userId", size: 128, required: true },
    { key: "generatedAt", size: 64, required: true },
    { key: "modelUsed", size: 64, required: true },
    { key: "archetypeTitle", size: 255, required: false },
    { key: "topTrackName", size: 255, required: false },
    { key: "topArtistName", size: 255, required: false },
    { key: "statsJson", size: 65535, required: true },
    { key: "slidesJson", size: 65535, required: true },
  ];

  for (const attr of stringAttrs) {
    await appwrite.post(`/v1/databases/${databaseId}/collections/${collectionId}/attributes/string`, attr);
  }
  await appwrite.post(`/v1/databases/${databaseId}/collections/${collectionId}/attributes/integer`, {
    key: "year",
    required: true,
  });

  await new Promise((r) => setTimeout(r, 2000));
};

// --- Crypto Helpers (AES-256-GCM Decryption + HMAC View Token) ---

const fromBase64 = (value) => {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
};

const concatBytes = (a, b) => {
  const out = new Uint8Array(a.length + b.length);
  out.set(a, 0);
  out.set(b, a.length);
  return out;
};

const base64UrlEncode = (input) => {
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : input;
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

let cachedAesKey = null;
const getAesKey = async (secret) => {
  if (cachedAesKey) return cachedAesKey;
  const digest = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret));
  cachedAesKey = await globalThis.crypto.subtle.importKey("raw", digest, { name: "AES-GCM" }, false, ["decrypt"]);
  return cachedAesKey;
};

const decryptMemoryField = async (value, secret) => {
  if (!value || typeof value !== "string") return { text: "", failed: false };
  const parts = value.split(".");
  if (parts.length !== 3) return { text: value, failed: false };
  try {
    const [ivB64, tagB64, ctB64] = parts;
    const iv = fromBase64(ivB64);
    const payload = concatBytes(fromBase64(ctB64), fromBase64(tagB64));
    const key = await getAesKey(secret);
    const decrypted = await globalThis.crypto.subtle.decrypt(
      { name: "AES-GCM", iv, tagLength: 128 },
      key,
      payload,
    );
    return { text: new TextDecoder().decode(new Uint8Array(decrypted)), failed: false };
  } catch {
    return { text: "", failed: true };
  }
};

const signViewToken = async (userId, secret) => {
  const key = await globalThis.crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await globalThis.crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`wrapped_2026:${userId}`));
  return base64UrlEncode(new Uint8Array(sig));
};

// --- Content, Media & iTunes Parsing ---

const LISTENED_TO_REGEX = /%%LISTENED_TO:(\{[\s\S]*?\})%%/g;

const extractTrackIdFromUrl = (url) => {
  if (!url) return "";
  try {
    const u = new URL(url);
    return u.searchParams.get("i") || "";
  } catch {
    return "";
  }
};

const parseQuillOrPlainText = (raw) => {
  const trimmed = raw.trim();
  if (!trimmed.startsWith("[")) return trimmed;
  try {
    const ops = JSON.parse(trimmed);
    if (Array.isArray(ops)) {
      return ops
        .map((op) => (typeof op?.insert === "string" ? op.insert : ""))
        .join("")
        .trim();
    }
  } catch {
    // Plain text fallback
  }
  return trimmed;
};

const parseDescriptionAndTracks = (rawDesc) => {
  const tracks = [];
  const withoutMarkers = rawDesc.replace(LISTENED_TO_REGEX, (_match, jsonStr) => {
    try {
      const data = JSON.parse(jsonStr);
      const trackName = String(data.trackName || "").trim();
      const artistName = String(data.artistName || "").trim();
      const trackViewUrl = String(data.trackViewUrl || "").trim();
      const trackId = String(data.trackId || extractTrackIdFromUrl(trackViewUrl) || `${trackName}::${artistName}`);
      if (trackName) {
        tracks.push({
          trackId,
          trackName,
          artistName,
          artworkUrl: String(data.artworkUrl100 || data.artworkUrl || "").trim(),
          previewUrl: String(data.previewUrl || "").trim(),
          trackViewUrl,
        });
      }
    } catch {
      // Ignore malformed marker
    }
    return "";
  });
  return { cleanText: parseQuillOrPlainText(withoutMarkers), tracks };
};

const classifyMediaFile = (fileId) => {
  const lower = String(fileId || "").toLowerCase();
  if (!lower) return null;
  if (lower.startsWith("video_") || /\.(mp4|mov|webm|m4v)$/.test(lower)) return "video";
  if (lower.startsWith("image_") || /\.(webp|jpg|jpeg|png|gif|heic)$/.test(lower)) return "image";
  if (lower.startsWith("audio_") || /\.(mp3|m4a|wav|aac)$/.test(lower)) return null;
  return "image";
};

const countWords = (text) => {
  const cleaned = String(text || "").trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
};

// --- Pre-Compute Exact 2026 Stats ---

const getTimeOfDayBucket = (date) => {
  const h = date.getUTCHours();
  if (h >= 5 && h < 9) return "Early Morning (5am-9am UTC)";
  if (h >= 9 && h < 12) return "Morning (9am-12pm UTC)";
  if (h >= 12 && h < 17) return "Afternoon (12pm-5pm UTC)";
  if (h >= 17 && h < 21) return "Evening (5pm-9pm UTC)";
  return "Late Night (9pm-5am UTC)";
};

const computeLongestStreak = (isoDates) => {
  const uniqueDays = Array.from(new Set(isoDates.map((d) => d.slice(0, 10)))).sort();
  if (uniqueDays.length === 0) return 0;
  let maxStreak = 1;
  let current = 1;
  for (let i = 1; i < uniqueDays.length; i += 1) {
    const prev = Date.parse(`${uniqueDays[i - 1]}T00:00:00Z`);
    const curr = Date.parse(`${uniqueDays[i]}T00:00:00Z`);
    if (curr - prev === 86_400_000) {
      current += 1;
      if (current > maxStreak) maxStreak = current;
    } else {
      current = 1;
    }
  }
  return maxStreak;
};

const countHabitsCompleted = (habits) => {
  let total = 0;
  for (const h of habits) {
    if (typeof h.completedDays === "string" && h.completedDays.includes("2026-")) {
      const matches = h.completedDays.match(/2026-\d{2}-\d{2}/g);
      if (matches) {
        total += matches.length;
        continue;
      }
    }
    total += typeof h.completedTimes === "number" ? h.completedTimes : 0;
  }
  return total;
};

// Enforce distinct background track per slide when enough saved songs exist
const enforceUniqueSlideTracks = (slides, allSavedSongs) => {
  const validPool = allSavedSongs.filter((s) => s.previewUrl).map((s) => s.trackId);
  const fallbackPool = allSavedSongs.map((s) => s.trackId);
  const pool = validPool.length ? validPool : fallbackPool;
  if (pool.length === 0) return slides;

  const slideKeys = [
    "intro_hook",
    "heavy_chapters",
    "turning_point",
    "numbers_pulse",
    "core_obsessions",
    "happy_moments",
    "aura_archetype",
  ];
  const used = new Set();
  for (const key of slideKeys) {
    const slide = slides[key];
    if (!slide) continue;
    const requested = slide.track_id;
    if (requested && pool.includes(requested) && (!used.has(requested) || used.size >= pool.length)) {
      used.add(requested);
      continue;
    }
    const nextUnused = pool.find((id) => !used.has(id)) || pool[used.size % pool.length];
    slide.track_id = nextUnused;
    used.add(nextUnused);
  }
  if (slides.happy_moments && !slides.happy_moments.top_track_id && pool[0]) {
    slides.happy_moments.top_track_id = pool[0];
  }
  return slides;
};

// --- Vertex AI OAuth2 + Stateless GenerateContent ---

const pemToPkcs8 = (pem) => {
  const b64 = pem.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const bytes = fromBase64(b64);
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
};

let cachedVertexToken = null;
const getVertexAccessToken = async (env) => {
  if (env.VERTEX_AI_ACCESS_TOKEN) return env.VERTEX_AI_ACCESS_TOKEN;
  if (cachedVertexToken && Date.now() < cachedVertexToken.expMs - 60_000) {
    return cachedVertexToken.token;
  }

  const sa = JSON.parse(env.GOOGLE_SERVICE_ACCOUNT_JSON);
  const nowSec = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = base64UrlEncode(
    JSON.stringify({
      iss: sa.client_email,
      scope: "https://www.googleapis.com/auth/cloud-platform",
      aud: "https://oauth2.googleapis.com/token",
      iat: nowSec,
      exp: nowSec + 3600,
    }),
  );

  const signingInput = `${header}.${claim}`;
  const key = await globalThis.crypto.subtle.importKey(
    "pkcs8",
    pemToPkcs8(sa.private_key),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await globalThis.crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(signingInput));
  const jwt = `${signingInput}.${base64UrlEncode(new Uint8Array(sig))}`;

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${encodeURIComponent(jwt)}`,
  });
  if (!tokenRes.ok) {
    throw new Error(`Google OAuth token exchange failed: ${tokenRes.status} ${await tokenRes.text()}`);
  }
  const tokenData = await tokenRes.json();
  cachedVertexToken = { token: tokenData.access_token, expMs: Date.now() + (tokenData.expires_in || 3600) * 1000 };
  return cachedVertexToken.token;
};

const getVertexEndpointHost = (location) => {
  if (location === "global") return "aiplatform.googleapis.com";
  if (location === "us" || location === "eu") return `aiplatform.${location}.rep.googleapis.com`;
  return `${location}-aiplatform.googleapis.com`;
};

const callVertexGemini = async (env, stats, anonymousEntries) => {
  const token = await getVertexAccessToken(env);
  const host = getVertexEndpointHost(env.VERTEX_AI_LOCATION);
  const url = `https://${host}/v1/projects/${env.VERTEX_AI_PROJECT_ID}/locations/${env.VERTEX_AI_LOCATION}/publishers/google/models/${env.VERTEX_AI_MODEL}:generateContent`;

  const userPayload = JSON.stringify({ stats, journalEntries: anonymousEntries });
  const body = {
    systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTIONS }] },
    contents: [{ role: "user", parts: [{ text: userPayload }] }],
    generationConfig: {
      temperature: 0.75,
      responseMimeType: "application/json",
      responseSchema: WRAPPED_RESPONSE_SCHEMA,
    },
  };

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`Vertex AI generateContent failed (${res.status}): ${await res.text()}`);
  }

  const data = await res.json();
  const rawJson = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawJson) throw new Error("Vertex AI returned empty response");
  return JSON.parse(rawJson);
};

// --- Editorial Dark Email Template ---

const escapeHtml = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const buildWrappedEmailHtml = (firstName, archetypeTitle, topSong, directUrl) => {
  const songRow = topSong
    ? `<tr>
        <td style="padding:20px 0;border-top:1px solid #262626;border-bottom:1px solid #262626;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
            <tr>
              ${topSong.artworkUrl ? `<td width="68" valign="middle"><img src="${escapeHtml(topSong.artworkUrl)}" alt="Album cover" width="56" height="56" style="display:block;border-radius:10px;" /></td>` : ""}
              <td valign="middle">
                <div style="font-size:11px;letter-spacing:1.6px;text-transform:uppercase;color:#a3a3a3;font-weight:700;">#1 2026 Soundtrack</div>
                <div style="font-size:18px;font-weight:800;color:#ffffff;margin-top:3px;">${escapeHtml(topSong.trackName)}</div>
                <div style="font-size:13px;color:#b3b3b3;margin-top:2px;">${escapeHtml(topSong.artistName)}</div>
              </td>
            </tr>
          </table>
        </td>
      </tr>`
    : "";

  return `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#141414;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#f5f5f5;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#141414;padding:36px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background:#141414;border:1px solid #262626;border-radius:24px;overflow:hidden;">
          <tr>
            <td style="height:6px;background:linear-gradient(90deg,#6366f1,#c8ff4d,#ff7a59);"></td>
          </tr>
          <tr>
            <td style="padding:36px 28px 32px;">
              <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#a3a3a3;font-weight:700;">AurAchieve Wrapped · 2026</div>
              <h1 style="margin:12px 0 10px;font-size:32px;line-height:1.1;letter-spacing:-0.03em;font-weight:900;color:#ffffff;">Buckle up, ${escapeHtml(firstName || "friend")}.</h1>
              <p style="margin:0 0 28px;font-size:15px;line-height:1.6;color:#b8b8b8;">
                From the nights that tested you to the wins that rebuilt you—your 2026 life story and soundtrack are ready.
              </p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="padding:20px 0;border-top:1px solid #262626;">
                    <div style="font-size:11px;letter-spacing:1.6px;text-transform:uppercase;color:#a3a3a3;font-weight:700;">Your 2026 Aura Archetype</div>
                    <div style="font-size:26px;line-height:1.15;letter-spacing:-0.02em;font-weight:900;color:#c8ff4d;margin-top:6px;">${escapeHtml(archetypeTitle)}</div>
                  </td>
                </tr>
                ${songRow}
              </table>
              <div style="margin-top:30px;text-align:center;">
                <a href="${escapeHtml(directUrl)}" style="display:inline-block;padding:15px 32px;border-radius:999px;background:#ffffff;color:#141414;font-weight:800;font-size:14px;letter-spacing:0.01em;text-decoration:none;">
                  Open My 2026 Wrapped &rarr;
                </a>
              </div>
              <p style="margin:26px 0 0;font-size:12px;color:#737373;text-align:center;">
                Private link generated exclusively for your AurAchieve account.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
};

// --- Per-User Processing ---

const resolveMemoryCollectionIds = async (appwrite, env, userId) => {
  const candidates = Array.from(new Set([userId, `${env.MEMORYLANES_LEGACY_TABLE_PREFIX}${userId}`]));
  const found = [];
  for (const colId of candidates) {
    try {
      await appwrite.get(`/v1/databases/${env.MEMORYLANES_DATABASE_ID}/collections/${colId}`);
      found.push(colId);
    } catch (err) {
      if (err?.status !== 404) throw err;
    }
  }
  return found;
};

const processUser = async (appwrite, env, profile, dryRun) => {
  const userId = profile.userId || profile.$id;

  // 1. Strict E2EE Privacy Filter
  if (profile.e2e === true) {
    return { status: "skipped", reason: "e2e_enabled" };
  }

  // 2. Store Once (skip if wrapped_2026 doc already exists)
  try {
    await appwrite.get(`/v1/databases/${env.DATA_DATABASE_ID}/collections/${env.WRAPPED_COLLECTION_ID}/documents/${userId}`);
    return { status: "skipped", reason: "already_generated" };
  } catch (err) {
    if (err?.status !== 404) throw err;
  }

  // 3. Fetch personal Memory Lane collections (current + legacy user_ prefix) & filter to 2026
  const memColIds = await resolveMemoryCollectionIds(appwrite, env, userId);
  if (memColIds.length === 0) {
    return { status: "skipped", reason: "no_memory_lane" };
  }

  const seenDocIds = new Set();
  const allMemories = [];
  for (const memColId of memColIds) {
    const docs = await listAllDocuments(appwrite, env.MEMORYLANES_DATABASE_ID, memColId);
    for (const d of docs) {
      if (!seenDocIds.has(d.$id)) {
        seenDocIds.add(d.$id);
        allMemories.push(d);
      }
    }
  }

  const memories2026 = allMemories
    .map((doc) => ({ doc, rawDate: doc.createdAt || doc.$createdAt || "" }))
    .filter(({ rawDate }) => {
      const ms = Date.parse(rawDate);
      return Number.isFinite(ms) && new Date(ms).getUTCFullYear() === YEAR;
    })
    .sort((a, b) => Date.parse(a.rawDate) - Date.parse(b.rawDate));

  if (memories2026.length < MIN_ENTRIES_2026) {
    return { status: "skipped", reason: `insufficient_entries_${memories2026.length}` };
  }

  // 4. Decrypt & anonymize entries, extract iTunes tracks + visual media (photos/videos)
  const monthCounts = new Array(12).fill(0);
  const todCounts = new Map();
  const moodCounts = new Map();
  const trackMap = new Map();
  const artistCounts = new Map();
  const entryIsoDates = [];
  const anonymousEntries = [];
  const entryMediaMap = new Map();
  let totalWordsWritten = 0;
  let firstEntry = null;
  let firstSong = null;

  for (const { doc, rawDate } of memories2026) {
    const titleDec = await decryptMemoryField(doc.name, env.MEMORYLANES_ENCRYPTION_KEY);
    const descDec = await decryptMemoryField(doc.description, env.MEMORYLANES_ENCRYPTION_KEY);
    const moodDec = await decryptMemoryField(doc.mood, env.MEMORYLANES_ENCRYPTION_KEY);
    const tagDec = await decryptMemoryField(doc.tag, env.MEMORYLANES_ENCRYPTION_KEY);

    if (titleDec.failed || descDec.failed) {
      continue;
    }

    const mediaItems = [];
    if (Array.isArray(doc.files)) {
      for (const rawFile of doc.files) {
        const fDec = await decryptMemoryField(rawFile, env.MEMORYLANES_ENCRYPTION_KEY);
        if (fDec.failed || !fDec.text) continue;
        const kind = classifyMediaFile(fDec.text.trim());
        if (kind) mediaItems.push({ entryId: doc.$id, fileId: fDec.text.trim(), kind });
      }
    }
    if (mediaItems.length > 0) {
      entryMediaMap.set(doc.$id, mediaItems);
    }

    const d = new Date(rawDate);
    entryIsoDates.push(d.toISOString());
    monthCounts[d.getUTCMonth()] += 1;
    const tod = getTimeOfDayBucket(d);
    todCounts.set(tod, (todCounts.get(tod) || 0) + 1);

    const { cleanText, tracks } = parseDescriptionAndTracks(descDec.text);
    const titleStr = titleDec.text.trim();
    const moodStr = moodDec.text.trim();
    totalWordsWritten += countWords(titleStr) + countWords(cleanText);

    if (moodStr) {
      moodCounts.set(moodStr, (moodCounts.get(moodStr) || 0) + 1);
    }

    if (!firstEntry) {
      firstEntry = {
        entryId: doc.$id,
        isoDate: d.toISOString(),
        date: d.toISOString().slice(0, 10),
        time: d.toISOString().slice(11, 16) + " UTC",
        title: titleStr,
      };
    }

    for (const t of tracks) {
      if (!firstSong) firstSong = t;
      const existing = trackMap.get(t.trackId);
      if (existing) {
        existing.count += 1;
        if (moodStr && !existing.moods.includes(moodStr)) existing.moods.push(moodStr);
      } else {
        trackMap.set(t.trackId, { ...t, count: 1, moods: moodStr ? [moodStr] : [] });
      }
      if (t.artistName) {
        artistCounts.set(t.artistName, (artistCounts.get(t.artistName) || 0) + 1);
      }
    }

    anonymousEntries.push({
      entry_id: doc.$id,
      date: d.toISOString().slice(0, 10),
      timeOfDay: tod,
      mood: moodStr,
      tag: tagDec.text.trim(),
      title: titleStr,
      text: cleanText.slice(0, 1200),
      hasMedia: mediaItems.length > 0,
      mediaTypes: Array.from(new Set(mediaItems.map((m) => m.kind))),
      song: tracks[0] ? `${tracks[0].trackName} - ${tracks[0].artistName} (id:${tracks[0].trackId})` : undefined,
    });
  }

  if (anonymousEntries.length < MIN_ENTRIES_2026) {
    return { status: "skipped", reason: `insufficient_non_e2ee_entries_${anonymousEntries.length}` };
  }

  // 5. Pre-compute exact stats
  const habits = await listAllDocuments(
    appwrite,
    env.DATA_DATABASE_ID,
    env.HABIT_COLLECTION_ID,
    [JSON.stringify({ method: "equal", attribute: "userId", values: [userId] })],
  );

  let bestMonthIdx = 0;
  for (let i = 1; i < 12; i += 1) {
    if (monthCounts[i] > monthCounts[bestMonthIdx]) bestMonthIdx = i;
  }

  let bestTod = { label: "Evening (5pm-9pm UTC)", count: 0 };
  for (const [label, count] of todCounts.entries()) {
    if (count > bestTod.count) bestTod = { label, count };
  }

  const rankedMoods = Array.from(moodCounts.entries())
    .map(([mood, count]) => ({ mood, count }))
    .sort((a, b) => b.count - a.count);

  const allSavedSongs = Array.from(trackMap.values()).sort((a, b) => b.count - a.count);
  const topSongs = allSavedSongs.slice(0, 10);
  const topArtists = Array.from(artistCounts.entries())
    .map(([artistName, count]) => ({ artistName, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const anonymizedStats = {
    year: YEAR,
    totalJournalEntries: anonymousEntries.length,
    totalWordsWritten,
    longestJournalingStreak: computeLongestStreak(entryIsoDates),
    busiestMonth: { month: MONTH_NAMES[bestMonthIdx], count: monthCounts[bestMonthIdx] },
    mostActiveTimeOfDay: bestTod,
    dominantMood: rankedMoods[0] || null,
    topMoods: rankedMoods.slice(0, 5),
    totalHabitsCompleted: countHabitsCompleted(habits),
    auraPointsEarned: typeof profile.aura === "number" ? profile.aura : 0,
    firstEntry,
    firstSong: firstSong || topSongs[0] || null,
    topSongs,
    topArtists,
  };

  if (dryRun) {
    return { status: "dry_run_ready", reason: `entries=${anonymizedStats.totalJournalEntries}` };
  }

  // 6. Call Vertex AI (stateless, completely anonymized — NO userId/name/email/fileIds)
  const rawSlides = await callVertexGemini(env, anonymizedStats, anonymousEntries.slice(-80));
  const slides = enforceUniqueSlideTracks(rawSlides, allSavedSongs);

  // Build strict allowlist of mediaFiles mapped by selected entry_ids (never mixing heavy into happy!)
  const heavyEntryId = slides?.heavy_chapters?.entry_id || "";
  if (slides?.happy_moments?.entry_ids && heavyEntryId) {
    slides.happy_moments.entry_ids = slides.happy_moments.entry_ids.filter((id) => id !== heavyEntryId);
  }

  const selectedMedia = [];
  const addMediaForEntry = (entryId, role) => {
    const items = entryMediaMap.get(entryId);
    if (!items) return;
    for (const item of items.slice(0, 2)) {
      if (!selectedMedia.some((m) => m.fileId === item.fileId)) {
        selectedMedia.push({ ...item, role });
      }
    }
  };

  if (heavyEntryId) addMediaForEntry(heavyEntryId, "heavy");
  if (slides?.turning_point?.entry_id) addMediaForEntry(slides.turning_point.entry_id, "turning_point");
  for (const happyId of slides?.happy_moments?.entry_ids || []) {
    addMediaForEntry(happyId, "happy");
  }
  if (firstEntry?.entryId) addMediaForEntry(firstEntry.entryId, "first");

  // Fallback extra non-heavy media for mosaic/happy display if selected entries had none
  for (const [eid] of entryMediaMap.entries()) {
    if (selectedMedia.length >= 12) break;
    if (eid === heavyEntryId) continue;
    addMediaForEntry(eid, "general");
  }

  // 7. Attach display-only firstName, songs, and safe media allowlist AFTER Vertex AI call
  const firstName = (profile.name || "").trim().split(/\s+/)[0] || "friend";
  const storedStats = {
    ...anonymizedStats,
    firstName,
    mediaFiles: selectedMedia,
    allSavedSongs: allSavedSongs.slice(0, 36).map((s) => ({
      trackId: s.trackId,
      trackName: s.trackName,
      artistName: s.artistName,
      artworkUrl: s.artworkUrl,
      previewUrl: s.previewUrl,
      count: s.count,
    })),
  };

  const archetypeTitle = String(slides?.aura_archetype?.title || "2026 Aura Explorer");
  const topSong = topSongs[0];

  await appwrite.post(`/v1/databases/${env.DATA_DATABASE_ID}/collections/${env.WRAPPED_COLLECTION_ID}/documents`, {
    documentId: userId,
    data: {
      userId,
      year: YEAR,
      generatedAt: new Date().toISOString(),
      modelUsed: env.VERTEX_AI_MODEL,
      archetypeTitle,
      topTrackName: topSong?.trackName || "",
      topArtistName: topSong?.artistName || "",
      statsJson: JSON.stringify(storedStats),
      slidesJson: JSON.stringify(slides),
    },
    permissions: [`read("user:${userId}")`],
  });

  // 8. Send passwordless signed Wrapped link via Appwrite Messaging (Brevo SMTP)
  const token = await signViewToken(userId, env.WRAPPED_SIGNING_SECRET);
  const directUrl = `${env.WRAPPED_APP_URL}/?u=${encodeURIComponent(userId)}&t=${encodeURIComponent(token)}`;
  const html = buildWrappedEmailHtml(firstName, archetypeTitle, topSong, directUrl);

  await appwrite.post("/v1/messaging/messages/email", {
    messageId: "unique()",
    subject: "Your 2026 AurAchieve Wrapped is ready ✨",
    content: html,
    users: [userId],
    html: true,
  });

  return { status: "generated" };
};

export default async ({ req, res, log, error }) => {
  const writeLog = log || console.log;
  const writeErr = error || console.error;

  try {
    const env = requireEnv();
    const appwrite = createAppwriteClient(env);

    let targetUserId;
    let dryRun = false;
    const payload = req?.bodyJson || (req?.body ? JSON.parse(req.body) : undefined);
    if (payload && typeof payload === "object") {
      targetUserId = typeof payload.userId === "string" ? payload.userId : undefined;
      dryRun = payload.dryRun === true;
    }

    if (env.TESTMODE) {
      targetUserId = env.TEST_USER_ID;
      writeLog(`TESTMODE=true: restricting execution to user ${targetUserId}`);
    }

    if (!dryRun) {
      await ensureWrappedCollection(appwrite, env.DATA_DATABASE_ID, env.WRAPPED_COLLECTION_ID);
    }

    const profiles = targetUserId
      ? [await appwrite.get(`/v1/databases/${env.DATA_DATABASE_ID}/collections/${env.PROFILES_COLLECTION_ID}/documents/${targetUserId}`)]
      : await listAllDocuments(appwrite, env.DATA_DATABASE_ID, env.PROFILES_COLLECTION_ID);

    const summary = { totalProfiles: profiles.length, generated: 0, skipped: 0, failed: 0, details: [] };

    for (const profile of profiles) {
      const uid = profile.userId || profile.$id;
      try {
        const result = await processUser(appwrite, env, profile, dryRun);
        if (result.status === "generated") summary.generated += 1;
        else summary.skipped += 1;
        summary.details.push({ status: result.status, reason: result.reason });
      } catch (err) {
        summary.failed += 1;
        const msg = err instanceof Error ? err.message : String(err);
        writeErr(`Failed processing user ${uid}: ${msg}`);
        summary.details.push({ status: "failed", reason: msg });
      }
    }

    writeLog(`generate-aura-wrapped complete: generated=${summary.generated}, skipped=${summary.skipped}, failed=${summary.failed}`);
    return res.json(summary, 200);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    writeErr(`generate-aura-wrapped fatal error: ${msg}`);
    return res.json({ error: msg }, 500);
  }
};
