// Appwrite Function (Node.js 26 / ESM): generate-aura-wrapped
// Builds a dynamic 5-25 slide life-showcase 2026 AurAchieve Wrapped for eligible non-E2EE users,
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
const MIN_SLIDES = 5;
const MAX_SLIDES = 25;
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const SYSTEM_INSTRUCTIONS = `You are the creative storyteller behind AurAchieve Wrapped 2026. This is an intimate, deeply personal LIFE SHOWCASE—not a stats dashboard and not a quiz. You will receive anonymized pre-computed context, saved iTunes tracks, and chronological non-E2EE journal entries (each with entry_id and media metadata).

FOLLOW THESE RULES WITH EXTREME STRICTNESS:

1. ZERO FABRICATION / ZERO ASSUMPTIONS:
   - State ONLY facts, events, living situations, and feelings explicitly written in the user's entries.
   - NEVER invent or assume details they did not write (for example, do NOT say "living independently" unless they explicitly wrote that they live independently).
2. USE REAL PEOPLE'S NAMES, NEVER MATERIALISTIC BRANDS:
   - When the user's journal entries mention real names of friends, partners, family, or classmates, USE THOSE ACTUAL NAMES naturally in the slides—names make the story feel real and alive (do NOT anonymize them into vague phrases like "someone" or "a friend").
   - Never name specific apartment complexes, housing societies, stores, or materialistic brand labels (e.g., instead of naming a specific apartment complex, say "moving to a new place", "living in a new city", or "settling into a new chapter away from home" — grounded ONLY in what they actually wrote).
3. NO CHEESY PERSONA TITLES & NO MOOD QUIZ:
   - Do NOT invent superhero/corny titles for the user like "The Midnight Architect" or "The Midnight Medical Coat".
   - Do NOT include any quiz or guessing game slide.
4. DYNAMIC SLIDE COUNT (5 to 25 slides total, reserving the last 2 slides for the 2027 toast + closing lessons):
   - Every user's year is different. Generate between 5 and 23 story slides depending on how many distinct major chapters, struggles, transitions, and wins exist in their entries (so with the 2 closing slides, total is 5 to 25).
   - NEVER cram two huge unrelated life events (like a breakup AND starting a new school) into a single slide—give each major life chapter its own dedicated slide!
5. EXACT NARRATIVE ORDER:
   - Slide 1 ("hook"): Warm opening greeting tagline introducing their year ("Put on your headphones" -> "Buckle up, [Name]").
   - Slide 2 ("year_overview"): Big-picture overview of their entire 2026 arc ("from heavy nights to brighter days") paired with their real words/entries milestone.
   - Early Happy Memories Related to Later Sad Events (if any exist): Show ALL happy memories! If a happy memory is connected to a later sad/heavy event (such as fond memories with a partner before a breakup, or bright moments before a loss), show it BEFOREHAND as its own "chapter_story" or "chapter_morph" slide (mood_tone: "fond_before").
   - Heavy / Sad Chapters: Dedicated "chapter_morph" or "chapter_story" slides for the hardest/saddest chapters (breakups, grief, deaths, burnout, loneliness, setbacks)—each with its own entry_id when media exists.
   - Turning Points, Growth & Improvements: Dedicated slides for resilience, shifts, real improvements, and one "top_list" slide (top 5 growths or top saved songs).
   - Purely Happier Memories (Unrelated to Sad Ones): Placed toward the end — dedicated "chapter_story" slides for genuinely bright moments unrelated to earlier heavy chapters, plus one "mosaic_zoom" slide showcasing purely happy memories & album covers.
   - Final Slide ("closing_reflection"): Warm closing summary, one uplifting authentic quote from a positive entry, and 3–4 concrete lessons learned ("stuff to learn from 2026") in the traits/lessons array. (Keep each lesson/trait crisp, max 65 chars.)
6. MEDIA & SOUNDTRACK RULES:
   - Only reference an entry_id on a slide when that slide directly tells that entry's story, and never assign the same entry_id to more than 2 slides. When telling the story of a specific entry (or group of entries) that has attached song(s), reference its entry_id/entry_ids (leave entry_id as "" only when no specific entry applies).
   - STRICT SONG-TO-ENTRY BINDING: Whenever a slide tells the story of specific journal entries that have attached saved song(s), you MUST use the exact track_id from THOSE entries (for example, if breakup entries had "About You", that breakup slide MUST use "About You"'s track_id—never swap it for a song from an unrelated happy entry, and never steal a breakup entry's song for an unrelated slide).
   - Only choose from other mood-matched saved iTunes tracks when a slide's entries have no attached song. Use "" if 0 tracks exist.`;

const WRAPPED_RESPONSE_SCHEMA = {
  type: "OBJECT",
  required: ["overview_title", "closing_summary", "slides"],
  properties: {
    overview_title: { type: "STRING" },
    closing_summary: { type: "STRING" },
    slides: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        required: ["type", "kicker", "headline", "body", "track_id"],
        properties: {
          type: {
            type: "STRING",
            enum: [
              "hook",
              "year_overview",
              "chapter_morph",
              "chapter_story",
              "top_list",
              "mosaic_zoom",
              "closing_reflection",
            ],
          },
          mood_tone: { type: "STRING", enum: ["fond_before", "heavy", "shift", "growth", "happy", "neutral"] },
          kicker: { type: "STRING" },
          headline: { type: "STRING" },
          body: { type: "STRING" },
          date_label: { type: "STRING" },
          entry_id: { type: "STRING" },
          entry_ids: { type: "ARRAY", items: { type: "STRING" } },
          track_id: { type: "STRING" },
          quote: { type: "STRING" },
          quote_date: { type: "STRING" },
          items: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              required: ["title", "sub"],
              properties: {
                title: { type: "STRING" },
                sub: { type: "STRING" },
                track_id: { type: "STRING" },
              },
            },
          },
          traits: { type: "ARRAY", items: { type: "STRING" } },
        },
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

const TINA_TURNER_THE_BEST = {
  trackId: "697409668",
  trackName: "The Best",
  artistName: "Tina Turner",
  artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Features125/v4/91/a9/3d/91a93dd8-b591-6aab-21b7-da5669f61a9c/dj.glozlwoq.jpg/300x300bb.jpg",
  previewUrl: getEnv("CLOSING_SONG_URL") || "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/d7/29/28/d7292843-4fa2-d51d-1fa6-457c945d681e/mzaf_10620094978141232841.plus.aac.p.m4a",
  peakStartSec: 127,
};

const HEAVY_MOOD_RE = /\b(sad|heartbreak|broken|cry|depress|lonely|loneliness|grief|anxious|anxiety|stress|angry|hurt|empty|tired|overwhelm|heavy|down|pain|loss|bad|terrible|worst|numb|miss)\b/i;
const HAPPY_MOOD_RE = /\b(happy|joy|joyful|excited|grateful|gratitude|blessed|peace|calm|proud|love|loved|good|great|best|amazing|confident|hopeful|win|fun|laugh|smile)\b/i;
const WARM_MOMENT_RE = /\b(family|mom|mum|mother|dad|father|sister|brother|sibling|friend|friends|crew|dinner|roast|birthday|trip|holiday|vacation|concert|celebrat|laugh|home|beach|sun|together|wedding|graduat)\b/i;

const scoreTrackMoodFit = (songMeta, moodTone) => {
  const moods = songMeta?.moods || [];
  if (moods.length === 0) return 0;
  const joined = moods.join(" ");
  const hasHeavy = HEAVY_MOOD_RE.test(joined);
  const hasHappy = HAPPY_MOOD_RE.test(joined);
  if (moodTone === "heavy" || moodTone === "fond_before") {
    if (hasHeavy && !hasHappy) return 3;
    if (hasHeavy) return 2;
    if (hasHappy) return -2;
    return 0;
  }
  if (moodTone === "happy" || moodTone === "growth") {
    if (hasHappy && !hasHeavy) return 3;
    if (hasHappy) return 2;
    if (hasHeavy) return -2;
    return 0;
  }
  return 0;
};

// Normalize 5..25 dynamic slides, bind entry-owned songs FIRST so non-entry slides never steal them,
// insert the "Here's to 2027 / Write On." slide as second-to-last, and continue Tina Turner on the finale.
const normalizeDynamicWrapped = (rawOutput, allSavedSongs, stats, entryTrackMap = new Map()) => {
  let slides = Array.isArray(rawOutput?.slides)
    ? rawOutput.slides.filter((s) => s && s.type !== "vibe_quiz" && s.type !== "toast_2027")
    : [];

  // Pull out closing_reflection (or synthesize one) so we can place toast_2027 right before it
  const closingIdx = slides.findIndex((s) => s.type === "closing_reflection");
  const closingSlide = closingIdx >= 0
    ? slides.splice(closingIdx, 1)[0]
    : {
        type: "closing_reflection",
        mood_tone: "happy",
        kicker: "What 2026 Taught You",
        headline: "Take these lessons forward.",
        body: rawOutput?.closing_summary || "You carried yourself through every chapter and came out wiser.",
        traits: ["Feel everything honestly", "Protect your peace", "Keep building"],
        track_id: "",
      };

  // Reserve 2 slots at the end for toast_2027 + closing_reflection
  slides = slides.slice(0, MAX_SLIDES - 2);

  if (!slides.some((s) => s.type === "hook")) {
    slides.unshift({
      type: "hook",
      mood_tone: "neutral",
      kicker: "Put on your headphones",
      headline: "Your 2026 story",
      body: rawOutput?.overview_title || "From heavy nights to brighter days.",
      track_id: "",
    });
  }
  if (!slides.some((s) => s.type === "year_overview")) {
    slides.splice(1, 0, {
      type: "year_overview",
      mood_tone: "shift",
      kicker: "The Full Arc",
      headline: `${stats.totalWordsWritten.toLocaleString()} words lived`,
      body: `${stats.totalJournalEntries} chapters across 2026.`,
      track_id: "",
    });
  }
  while (slides.length < MIN_SLIDES - 2) {
    slides.push({
      type: "chapter_story",
      mood_tone: "growth",
      kicker: "Reflection",
      headline: "Still moving forward",
      body: `Best streak: ${stats.longestJournalingStreak} days.`,
      track_id: "",
    });
  }

  // Two-pass track assignment:
  // Pass 1: Lock slides bound to specific entries to THAT entry's own song(s) first,
  // preventing earlier slides from stealing signature chapter tracks (e.g. breakup songs).
  const validPool = allSavedSongs.filter((s) => s.previewUrl).map((s) => s.trackId);
  const fallbackPool = allSavedSongs.map((s) => s.trackId);
  const pool = validPool.length ? validPool : fallbackPool;
  const poolSet = new Set(pool);
  const songMetaById = new Map(allSavedSongs.map((s) => [s.trackId, s]));

  if (pool.length > 0) {
    const usageCount = new Map(pool.map((id) => [id, 0]));
    const bumpUse = (id) => usageCount.set(id, (usageCount.get(id) || 0) + 1);
    const locked = new Array(slides.length).fill(false);

    const getEntryCandidates = (slide) => {
      const eids = [];
      if (slide.entry_id) eids.push(slide.entry_id);
      if (Array.isArray(slide.entry_ids)) {
        for (const eid of slide.entry_ids) {
          if (eid && !eids.includes(eid)) eids.push(eid);
        }
      }
      const seenIds = new Set();
      const ids = [];
      for (const eid of eids) {
        for (const t of entryTrackMap.get(eid) || []) {
          const tid = typeof t === "string" ? t : t.trackId;
          if (tid && poolSet.has(tid) && !seenIds.has(tid)) {
            seenIds.add(tid);
            ids.push(tid);
          }
        }
      }
      // Rank candidates matching the slide's emotional tone first (so mixed entry_ids prefer happy over heavy on a happy slide)
      return ids.sort((a, b) => scoreTrackMoodFit(songMetaById.get(b), slide.mood_tone) - scoreTrackMoodFit(songMetaById.get(a), slide.mood_tone));
    };

    for (let i = 0; i < slides.length; i += 1) {
      const s = slides[i];
      const candidates = getEntryCandidates(s);
      if (candidates.length === 0) continue;
      const req = s.track_id;
      const bestReqOk = req && candidates.includes(req)
        && ((usageCount.get(req) || 0) === 0 || candidates.every((c) => (usageCount.get(c) || 0) > 0))
        && scoreTrackMoodFit(songMetaById.get(req), s.mood_tone) >= 0;
      const chosen = bestReqOk
        ? req
        : (candidates.find((c) => (usageCount.get(c) || 0) === 0) || candidates[0]);
      s.track_id = chosen;
      bumpUse(chosen);
      locked[i] = true;
    }

    // Pass 2: Assign remaining slides without entry-attached tracks using mood affinity, balanced usage, and neighbor uniqueness
    for (let i = 0; i < slides.length; i += 1) {
      if (locked[i]) continue;
      const s = slides[i];
      const prevTrack = i > 0 ? slides[i - 1].track_id : "";
      const nextTrack = i + 1 < slides.length && locked[i + 1] ? slides[i + 1].track_id : "";
      const req = s.track_id;
      const isDistinctNeighbor = (id) => id !== prevTrack && id !== nextTrack;
      const reqFitsMood = scoreTrackMoodFit(songMetaById.get(req), s.mood_tone) >= 0;

      if (req && poolSet.has(req) && (usageCount.get(req) || 0) === 0 && isDistinctNeighbor(req) && reqFitsMood) {
        bumpUse(req);
        continue;
      }

      const rankCandidates = (requireNoNeighborRepeat, requireMood) =>
        [...pool]
          .filter((id) =>
            (!requireNoNeighborRepeat || isDistinctNeighbor(id))
            && (!requireMood || scoreTrackMoodFit(songMetaById.get(id), s.mood_tone) >= 0)
          )
          .sort((a, b) => {
            const countDiff = (usageCount.get(a) || 0) - (usageCount.get(b) || 0);
            if (countDiff !== 0) return countDiff;
            const moodDiff = scoreTrackMoodFit(songMetaById.get(b), s.mood_tone) - scoreTrackMoodFit(songMetaById.get(a), s.mood_tone);
            if (moodDiff !== 0) return moodDiff;
            if (req) {
              if (a === req && b !== req) return -1;
              if (b === req && a !== req) return 1;
            }
            return 0;
          })[0];

      const picked = rankCandidates(true, true)
        || rankCandidates(true, false)
        || rankCandidates(false, true)
        || rankCandidates(false, false)
        || pool.find((id) => id !== prevTrack)
        || pool[0];

      s.track_id = picked;
      bumpUse(picked);
    }
  }

  // Second-to-last slide ("Write On.") and final lessons slide both play Tina Turner's "The Best"
  const toast2027Slide = {
    type: "toast_2027",
    mood_tone: "happy",
    kicker: "AurAchieve Wrapped 2026",
    headline: "Here's to 2027.",
    body: "Write On.",
    track_id: TINA_TURNER_THE_BEST.trackId,
  };

  closingSlide.kicker = closingSlide.kicker || "What 2026 Taught You";
  closingSlide.track_id = TINA_TURNER_THE_BEST.trackId;

  const finalSlides = [...slides, toast2027Slide, closingSlide].slice(0, MAX_SLIDES);

  return {
    overview_title: String(rawOutput?.overview_title || "From heavy nights to brighter days"),
    closing_summary: String(rawOutput?.closing_summary || ""),
    slides: finalSlides,
  };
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
      temperature: 0.65,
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

const selectEmailHappyPhotos = (selectedMedia, entryInfoMap, slideList, baseUrl, userId, token) => {
  const slideByEntryId = new Map();
  const heavyEntryIds = new Set();

  for (const slide of slideList) {
    const eids = [slide.entry_id, ...(Array.isArray(slide.entry_ids) ? slide.entry_ids : [])].filter(Boolean);
    for (const eid of eids) {
      if (slide.mood_tone === "heavy") heavyEntryIds.add(eid);
      if (!slideByEntryId.has(eid) || slide.mood_tone === "happy" || slide.type === "mosaic_zoom") {
        slideByEntryId.set(eid, slide);
      }
    }
  }

  const ranked = [];
  const seenFiles = new Set();
  for (const m of selectedMedia) {
    if (!m || m.kind !== "image" || !m.fileId || seenFiles.has(m.fileId)) continue;
    // Skip HEIC because major webmail/mobile email clients do not render HEIC inline
    if (/\.heic$/i.test(m.fileId)) continue;
    if (m.role === "heavy" || heavyEntryIds.has(m.entryId)) continue;

    const entry = entryInfoMap.get(m.entryId);
    if (entry && HEAVY_MOOD_RE.test(entry.mood || "")) continue;

    const slide = slideByEntryId.get(m.entryId);
    let score = 1;
    if (slide?.mood_tone === "happy" || slide?.type === "mosaic_zoom") score += 10;
    else if (slide?.mood_tone === "growth" || slide?.mood_tone === "shift" || slide?.mood_tone === "fond_before") score += 4;
    if (entry && HAPPY_MOOD_RE.test(entry.mood || "")) score += 6;
    if (entry && WARM_MOMENT_RE.test(`${entry.title || ""} ${entry.text || ""} ${entry.tag || ""}`)) score += 5;

    seenFiles.add(m.fileId);
    const caption = slide?.mood_tone === "happy" && slide?.headline
      ? slide.headline
      : (entry?.title || "A bright moment from 2026");

    ranked.push({
      fileId: m.fileId,
      caption,
      score,
      url: `${baseUrl}/api/media?u=${encodeURIComponent(userId)}&t=${encodeURIComponent(token)}&f=${encodeURIComponent(m.fileId)}`,
    });
  }

  return ranked.sort((a, b) => b.score - a.score).slice(0, 3);
};

const renderEmailPhotoSection = (photos) => {
  if (!Array.isArray(photos) || photos.length === 0) return "";
  const captionText = photos[0]?.caption ? escapeHtml(photos[0].caption) : "Moments worth keeping from 2026";

  let gridHtml = "";
  if (photos.length === 1) {
    gridHtml = `<img src="${escapeHtml(photos[0].url)}" alt="2026 memory" width="464" style="display:block;width:100%;max-height:280px;height:auto;object-fit:cover;border-radius:16px;border:1px solid rgba(255,255,255,0.14);" />`;
  } else if (photos.length === 2) {
    gridHtml = `
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
        <tr>
          <td width="49%" valign="top" style="padding-right:5px;">
            <img src="${escapeHtml(photos[0].url)}" alt="2026 memory" width="224" height="190" style="display:block;width:100%;height:190px;object-fit:cover;border-radius:14px;border:1px solid rgba(255,255,255,0.14);" />
          </td>
          <td width="49%" valign="top" style="padding-left:5px;">
            <img src="${escapeHtml(photos[1].url)}" alt="2026 memory" width="224" height="190" style="display:block;width:100%;height:190px;object-fit:cover;border-radius:14px;border:1px solid rgba(255,255,255,0.14);" />
          </td>
        </tr>
      </table>`;
  } else {
    gridHtml = `
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
        <tr>
          <td colspan="2" style="padding-bottom:8px;">
            <img src="${escapeHtml(photos[0].url)}" alt="2026 memory" width="464" height="220" style="display:block;width:100%;height:220px;object-fit:cover;border-radius:16px;border:1px solid rgba(255,255,255,0.14);" />
          </td>
        </tr>
        <tr>
          <td width="49%" valign="top" style="padding-right:4px;">
            <img src="${escapeHtml(photos[1].url)}" alt="2026 memory" width="224" height="156" style="display:block;width:100%;height:156px;object-fit:cover;border-radius:14px;border:1px solid rgba(255,255,255,0.14);" />
          </td>
          <td width="49%" valign="top" style="padding-left:4px;">
            <img src="${escapeHtml(photos[2].url)}" alt="2026 memory" width="224" height="156" style="display:block;width:100%;height:156px;object-fit:cover;border-radius:14px;border:1px solid rgba(255,255,255,0.14);" />
          </td>
        </tr>
      </table>`;
  }

  return `
    <tr>
      <td style="padding:22px 0 6px;">
        <div style="font-size:10px;letter-spacing:1.8px;text-transform:uppercase;color:#9a9a9a;font-weight:700;margin-bottom:10px;">Brighter Moments Caught on Camera</div>
        ${gridHtml}
        <div style="margin-top:10px;font-size:13px;line-height:1.4;color:#cfcfcf;font-weight:500;">${captionText}</div>
      </td>
    </tr>`;
};

const buildWrappedEmailHtml = (firstName, overviewTeaser, emailPhotos, stats, slideCount, directUrl) => {
  const photosRow = renderEmailPhotoSection(emailPhotos);
  const entryCount = Number(stats?.totalJournalEntries || 0);
  const wordsCount = Number(stats?.totalWordsWritten || 0).toLocaleString();
  const chaptersCount = Number(slideCount || 0);

  return `<!DOCTYPE html>
<html>
<head>
  <meta name="color-scheme" content="dark" />
  <meta name="supported-color-schemes" content="dark" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Syne:wght@800&display=swap" rel="stylesheet" />
</head>
<body style="margin:0;padding:0;background:#0e0e0e;font-family:'Space Grotesk',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#f3f3f3;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#0e0e0e;padding:28px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background:#141414;background-image:radial-gradient(ellipse 85% 32% at 50% 0%,rgba(91,91,255,0.48) 0%,rgba(200,255,77,0.20) 38%,rgba(20,20,20,0) 75%),radial-gradient(ellipse 85% 30% at 50% 100%,rgba(255,63,164,0.34) 0%,rgba(255,209,102,0.16) 42%,rgba(20,20,20,0) 76%);border:1px solid rgba(255,255,255,0.12);border-radius:26px;overflow:hidden;">
          <tr>
            <td style="padding:30px 28px 28px;">
              <div style="text-align:center;margin-bottom:26px;">
                <span style="display:inline-block;padding:8px 16px;border-radius:999px;background:rgba(255,255,255,0.07);border:1px solid rgba(255,255,255,0.14);font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:#f3f3f3;font-weight:700;">
                  <span style="color:#c8ff4d;">&#9679;</span>&nbsp;&nbsp;Put on your headphones &middot; Wrapped 2026
                </span>
              </div>

              <div style="font-size:11px;letter-spacing:1.8px;text-transform:uppercase;color:#9a9a9a;font-weight:700;">AurAchieve Wrapped &middot; 2026</div>
              <h1 style="margin:10px 0 12px;font-family:'Syne','Space Grotesk',-apple-system,BlinkMacSystemFont,sans-serif;font-size:38px;line-height:1.02;letter-spacing:-0.03em;font-weight:800;color:#ffffff;">
                Buckle up,<br/>${escapeHtml(firstName || "friend")}.
              </h1>
              <p style="margin:0 0 22px;font-size:15px;line-height:1.55;color:#d6d6d6;">
                Every chapter, late night, song, and frame that carried you through 2026 is ready in full screen.
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="padding:18px 18px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.10);border-radius:18px;">
                    <div style="font-size:10px;letter-spacing:1.8px;text-transform:uppercase;color:#9a9a9a;font-weight:700;">Your 2026 Arc</div>
                    <div style="margin-top:6px;font-family:'Syne','Space Grotesk',sans-serif;font-size:21px;line-height:1.22;letter-spacing:-0.02em;font-weight:800;color:#c8ff4d;">
                      ${escapeHtml(overviewTeaser)}
                    </div>
                    <div style="margin-top:12px;font-size:12px;color:#b8b8b8;font-weight:600;letter-spacing:0.02em;">
                      ${entryCount} entries &nbsp;&middot;&nbsp; ${wordsCount} words lived &nbsp;&middot;&nbsp; ${chaptersCount} chapters
                    </div>
                  </td>
                </tr>
                ${photosRow}
              </table>

              <div style="margin-top:26px;text-align:center;">
                <a href="${escapeHtml(directUrl)}" style="display:inline-block;padding:15px 32px;border-radius:999px;background:#ffffff;color:#141414;font-weight:800;font-size:14px;letter-spacing:0.01em;text-decoration:none;box-shadow:0 8px 24px rgba(0,0,0,0.45);">
                  Open My 2026 Wrapped &rarr;
                </a>
              </div>

              <div style="margin:26px auto 12px;max-width:160px;height:2px;background:rgba(255,255,255,0.16);border-radius:99px;overflow:hidden;">
                <div style="width:62%;height:2px;background:#c8ff4d;"></div>
              </div>

              <p style="margin:0;font-size:11px;color:#8a8a8a;text-align:center;">
                Private pass generated exclusively for your AurAchieve account.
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
  const entryTrackMap = new Map();
  const entryInfoMap = new Map();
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
    const tagStr = tagDec.text.trim();
    totalWordsWritten += countWords(titleStr) + countWords(cleanText);

    if (tracks.length > 0) {
      entryTrackMap.set(doc.$id, tracks);
    }
    entryInfoMap.set(doc.$id, {
      title: titleStr,
      mood: moodStr,
      tag: tagStr,
      text: cleanText.slice(0, 300),
    });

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
      tag: tagStr,
      title: titleStr,
      text: cleanText.slice(0, 1400),
      hasMedia: mediaItems.length > 0,
      mediaTypes: Array.from(new Set(mediaItems.map((m) => m.kind))),
      song: tracks[0] ? `${tracks[0].trackName} - ${tracks[0].artistName} (id:${tracks[0].trackId})` : undefined,
      songs: tracks.length > 0
        ? tracks.map((t) => ({ track_id: t.trackId, title: t.trackName, artist: t.artistName }))
        : undefined,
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
  const rawOutput = await callVertexGemini(env, anonymizedStats, anonymousEntries.slice(-100));
  const normalized = normalizeDynamicWrapped(rawOutput, allSavedSongs, anonymizedStats, entryTrackMap);

  // Build strict allowlist of mediaFiles mapped by selected entry_ids (never mixing heavy into happy!)
  const selectedMedia = [];
  const addMediaForEntry = (entryId, role) => {
    const items = entryMediaMap.get(entryId);
    if (!items) return;
    for (const item of items.slice(0, 3)) {
      if (!selectedMedia.some((m) => m.fileId === item.fileId)) {
        selectedMedia.push({ ...item, role });
      }
    }
  };

  for (const slide of normalized.slides) {
    const role = slide.mood_tone === "heavy" ? "heavy" : slide.type;
    if (slide.entry_id) addMediaForEntry(slide.entry_id, role);
    if (Array.isArray(slide.entry_ids)) {
      for (const eid of slide.entry_ids) addMediaForEntry(eid, role);
    }
  }
  if (firstEntry?.entryId) addMediaForEntry(firstEntry.entryId, "first");

  for (const [eid] of entryMediaMap.entries()) {
    if (selectedMedia.length >= 24) break;
    addMediaForEntry(eid, "general");
  }

  // 7. Attach display-only firstName, songs (including Tina Turner finale & entry-to-song mapping), and media allowlist AFTER Vertex AI call
  const referencedTrackIds = new Set(normalized.slides.map((s) => s.track_id).filter(Boolean));
  const entrySongs = {};
  for (const [eid, list] of entryTrackMap.entries()) {
    if (list.length > 0) {
      entrySongs[eid] = list.map((t) => t.trackId);
      for (const t of list) referencedTrackIds.add(t.trackId);
    }
  }

  const savedSongSelection = [];
  const pushedSongIds = new Set();
  for (const s of allSavedSongs) {
    if (savedSongSelection.length < 36 || referencedTrackIds.has(s.trackId)) {
      if (!pushedSongIds.has(s.trackId) && savedSongSelection.length < 64) {
        pushedSongIds.add(s.trackId);
        savedSongSelection.push({
          trackId: s.trackId,
          trackName: s.trackName,
          artistName: s.artistName,
          artworkUrl: s.artworkUrl,
          previewUrl: s.previewUrl,
          count: s.count,
        });
      }
    }
  }

  const firstName = (profile.name || "").trim().split(/\s+/)[0] || "friend";
  const storedStats = {
    ...anonymizedStats,
    firstName,
    closingSong: TINA_TURNER_THE_BEST,
    mediaFiles: selectedMedia,
    entrySongs,
    allSavedSongs: savedSongSelection,
  };

  const overviewTeaser = normalized.overview_title;
  const topSong = topSongs[0];

  await appwrite.post(`/v1/databases/${env.DATA_DATABASE_ID}/collections/${env.WRAPPED_COLLECTION_ID}/documents`, {
    documentId: userId,
    data: {
      userId,
      year: YEAR,
      generatedAt: new Date().toISOString(),
      modelUsed: env.VERTEX_AI_MODEL,
      archetypeTitle: overviewTeaser,
      topTrackName: topSong?.trackName || "",
      topArtistName: topSong?.artistName || "",
      statsJson: JSON.stringify(storedStats),
      slidesJson: JSON.stringify({
        overview_title: normalized.overview_title,
        closing_summary: normalized.closing_summary,
        slides: normalized.slides,
      }),
    },
    permissions: [`read("user:${userId}")`],
  });

  // 8. Send passwordless signed Wrapped link + happy moment photos via Appwrite Messaging (Brevo SMTP)
  const token = await signViewToken(userId, env.WRAPPED_SIGNING_SECRET);
  const directUrl = `${env.WRAPPED_APP_URL}/?u=${encodeURIComponent(userId)}&t=${encodeURIComponent(token)}`;
  const emailPhotos = selectEmailHappyPhotos(
    selectedMedia,
    entryInfoMap,
    normalized.slides,
    env.WRAPPED_APP_URL,
    userId,
    token,
  );
  const html = buildWrappedEmailHtml(
    firstName,
    overviewTeaser,
    emailPhotos,
    anonymizedStats,
    normalized.slides.length,
    directUrl,
  );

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
