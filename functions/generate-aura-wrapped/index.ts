// Appwrite Function (Deno): generate-aura-wrapped
// Builds 2026 AurAchieve Wrapped for eligible non-E2EE users, stores once in wrapped_2026,
// and emails them via Appwrite Messaging (Brevo SMTP).

declare const Deno: {
  env: {
    get: (key: string) => string | undefined;
  };
};

type Env = {
  APPWRITE_ENDPOINT: string;
  APPWRITE_PROJECT_ID: string;
  APPWRITE_API_KEY: string;
  DATA_DATABASE_ID: string;
  PROFILES_COLLECTION_ID: string;
  HABIT_COLLECTION_ID: string;
  WRAPPED_COLLECTION_ID: string;
  MEMORYLANES_DATABASE_ID: string;
  MEMORYLANES_ENCRYPTION_KEY: string;
  MEMORYLANES_LEGACY_TABLE_PREFIX: string;
  VERTEX_AI_PROJECT_ID: string;
  VERTEX_AI_LOCATION: string;
  VERTEX_AI_MODEL: string;
  GOOGLE_SERVICE_ACCOUNT_JSON?: string;
  VERTEX_AI_ACCESS_TOKEN?: string;
  WRAPPED_APP_URL: string;
};

type ProfileDoc = {
  $id: string;
  userId?: string;
  name?: string;
  email?: string;
  aura?: number;
  e2e?: boolean;
};

type MemoryDoc = {
  $id: string;
  $createdAt?: string;
  createdAt?: string;
  name?: string;
  description?: string;
  tag?: string;
  tagColor?: string;
  mood?: string;
  public?: boolean;
};

type HabitDoc = {
  $id: string;
  userId?: string;
  completedTimes?: number;
  completedDays?: string;
};

type ItunesTrack = {
  trackId: string;
  trackName: string;
  artistName: string;
  artworkUrl: string;
  previewUrl: string;
  trackViewUrl: string;
};

type TrackStat = ItunesTrack & {
  count: number;
  moods: string[];
};

type PrecomputedStats = {
  year: number;
  totalJournalEntries: number;
  longestJournalingStreak: number;
  busiestMonth: { month: string; count: number };
  mostActiveTimeOfDay: { label: string; count: number };
  totalHabitsCompleted: number;
  auraPointsEarned: number;
  topSongs: TrackStat[];
  topArtists: { artistName: string; count: number }[];
};

const YEAR = 2026;
const MIN_ENTRIES_2026 = 5;
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const SYSTEM_INSTRUCTIONS = `You are the creative storyteller behind AurAchieve Wrapped 2026, crafting an unforgettable, emotionally resonant, witty, and celebratory year-in-review inspired by Spotify Wrapped. You will receive a user's pre-computed 2026 stats, their saved "What have you been listening to" iTunes tracks, and their chronological non-E2EE journal entries.

Follow these rules strictly:

Never invent or recalculate numbers: Use only the exact pre-computed stats provided to you.

Sound like a sharp, perceptive friend—not a corporate report: Write punchy headlines, vivid micro-stories, and playful observations grounded in real details from their entries.

Weave their iTunes soundtrack into the story: Pair their top saved iTunes tracks with specific emotional chapters of their year (e.g., naming their "Main Character Anthem", "Late-Night Overthinking Track", or "Peak Momentum Song"), and assign one of their saved iTunes track IDs to each slide so the app plays the matching song in the background (if no saved tracks exist, use an empty string "").

Output structured JSON matching these 7 slides:
- intro_hook: A dramatic opening stat reveal and personalized tagline.
- numbers_pulse: Commentary on their busiest journaling month, longest streak, and favorite time of day to reflect.
- core_obsessions: Their top 3 recurring themes or goals across 2026, each with a catchy title, short insight, and paired iTunes track.
- vibe_arc: How their mindset, energy, and habits evolved from early 2026 to December 2026.
- soundtrack_era: A dedicated music slide highlighting their #1 "What have you been listening to" song and what mood they were in whenever they saved it.
- golden_quote: One authentic, uplifting line or breakthrough moment lifted directly from their own journal writing, paired with the date and context.
- aura_archetype: A memorable 2026 personality title (e.g., The Midnight Architect, The Quiet Comeback), a 2-sentence roast-meets-tribute description, and 3 signature traits for their shareable Aura Card.`;

const WRAPPED_RESPONSE_SCHEMA = {
  type: "OBJECT",
  required: [
    "intro_hook",
    "numbers_pulse",
    "core_obsessions",
    "vibe_arc",
    "soundtrack_era",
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
    numbers_pulse: {
      type: "OBJECT",
      required: ["headline", "busiest_month_note", "streak_note", "time_of_day_note", "track_id"],
      properties: {
        headline: { type: "STRING" },
        busiest_month_note: { type: "STRING" },
        streak_note: { type: "STRING" },
        time_of_day_note: { type: "STRING" },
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
    vibe_arc: {
      type: "OBJECT",
      required: ["headline", "early_2026", "mid_2026", "late_2026", "summary", "track_id"],
      properties: {
        headline: { type: "STRING" },
        early_2026: { type: "STRING" },
        mid_2026: { type: "STRING" },
        late_2026: { type: "STRING" },
        summary: { type: "STRING" },
        track_id: { type: "STRING" },
      },
    },
    soundtrack_era: {
      type: "OBJECT",
      required: ["headline", "top_track_id", "top_track_name", "top_artist_name", "mood_story", "runner_up_note", "track_id"],
      properties: {
        headline: { type: "STRING" },
        top_track_id: { type: "STRING" },
        top_track_name: { type: "STRING" },
        top_artist_name: { type: "STRING" },
        mood_story: { type: "STRING" },
        runner_up_note: { type: "STRING" },
        track_id: { type: "STRING" },
      },
    },
    golden_quote: {
      type: "OBJECT",
      required: ["headline", "quote", "date", "context", "track_id"],
      properties: {
        headline: { type: "STRING" },
        quote: { type: "STRING" },
        date: { type: "STRING" },
        context: { type: "STRING" },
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

const requireEnv = (): Env => {
  const endpoint = Deno.env.get("APPWRITE_FUNCTION_API_ENDPOINT") || Deno.env.get("APPWRITE_ENDPOINT");
  const projectId = Deno.env.get("APPWRITE_FUNCTION_PROJECT_ID") || Deno.env.get("APPWRITE_PROJECT_ID");
  const apiKey = Deno.env.get("APPWRITE_FUNCTION_API_KEY") || Deno.env.get("APPWRITE_API_KEY");
  const dataDbId = Deno.env.get("DATA_DATABASE_ID") || Deno.env.get("APPWRITE_DATABASE_ID");
  const memoryDbId = Deno.env.get("MEMORYLANES_DATABASE_ID");
  const encryptionKey = Deno.env.get("MEMORYLANES_ENCRYPTION_KEY");
  const vertexProjectId = Deno.env.get("VERTEX_AI_PROJECT_ID");

  const missing: string[] = [];
  if (!endpoint) missing.push("APPWRITE_FUNCTION_API_ENDPOINT / APPWRITE_ENDPOINT");
  if (!projectId) missing.push("APPWRITE_FUNCTION_PROJECT_ID / APPWRITE_PROJECT_ID");
  if (!apiKey) missing.push("APPWRITE_FUNCTION_API_KEY / APPWRITE_API_KEY");
  if (!dataDbId) missing.push("DATA_DATABASE_ID / APPWRITE_DATABASE_ID");
  if (!memoryDbId) missing.push("MEMORYLANES_DATABASE_ID");
  if (!encryptionKey) missing.push("MEMORYLANES_ENCRYPTION_KEY");
  if (!vertexProjectId) missing.push("VERTEX_AI_PROJECT_ID");

  const saJson = Deno.env.get("GOOGLE_SERVICE_ACCOUNT_JSON");
  const staticToken = Deno.env.get("VERTEX_AI_ACCESS_TOKEN");
  if (!saJson && !staticToken) {
    missing.push("GOOGLE_SERVICE_ACCOUNT_JSON (or VERTEX_AI_ACCESS_TOKEN)");
  }

  if (missing.length) {
    throw new Error(`Missing environment variables: ${missing.join(", ")}`);
  }

  return {
    APPWRITE_ENDPOINT: endpoint!,
    APPWRITE_PROJECT_ID: projectId!,
    APPWRITE_API_KEY: apiKey!,
    DATA_DATABASE_ID: dataDbId!,
    PROFILES_COLLECTION_ID: Deno.env.get("PROFILES_COLLECTION_ID") || Deno.env.get("DATA_PROFILES_TABLE_ID") || "682b517c00313d768786",
    HABIT_COLLECTION_ID: Deno.env.get("HABIT_COLLECTION_ID") || "68a1c7e0000154c39c82",
    WRAPPED_COLLECTION_ID: Deno.env.get("WRAPPED_COLLECTION_ID") || "wrapped_2026",
    MEMORYLANES_DATABASE_ID: memoryDbId!,
    MEMORYLANES_ENCRYPTION_KEY: encryptionKey!,
    MEMORYLANES_LEGACY_TABLE_PREFIX: Deno.env.get("MEMORYLANES_LEGACY_TABLE_PREFIX") || "user_",
    VERTEX_AI_PROJECT_ID: vertexProjectId!,
    VERTEX_AI_LOCATION: Deno.env.get("VERTEX_AI_LOCATION") || "us-central1",
    VERTEX_AI_MODEL: Deno.env.get("VERTEX_AI_MODEL") || "gemini-4-carbon",
    GOOGLE_SERVICE_ACCOUNT_JSON: saJson,
    VERTEX_AI_ACCESS_TOKEN: staticToken,
    WRAPPED_APP_URL: (Deno.env.get("WRAPPED_APP_URL") || "https://wrap.aurachieve.com").replace(/\/$/, ""),
  };
};

// --- Appwrite REST Client ---

const createAppwriteClient = (env: Env) => {
  const baseUrl = env.APPWRITE_ENDPOINT.replace(/\/$/, "").replace(/\/v\d+$/, "");
  const headers = {
    "X-Appwrite-Project": env.APPWRITE_PROJECT_ID,
    "X-Appwrite-Key": env.APPWRITE_API_KEY,
    "Content-Type": "application/json",
  };

  const request = async <T>(method: string, path: string, body?: unknown, queries: string[] = []): Promise<T> => {
    const qs = queries.length ? `?${queries.map((q) => `queries[]=${encodeURIComponent(q)}`).join("&")}` : "";
    const res = await fetch(`${baseUrl}${path}${qs}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) {
      const text = await res.text();
      const err = new Error(`${method} ${path} failed (${res.status}): ${text}`) as Error & { status?: number };
      err.status = res.status;
      throw err;
    }
    if (res.status === 204) return {} as T;
    return (await res.json()) as T;
  };

  return {
    get: <T>(path: string, queries: string[] = []) => request<T>("GET", path, undefined, queries),
    post: <T>(path: string, body: unknown) => request<T>("POST", path, body),
  };
};

const listAllDocuments = async <T>(
  appwrite: ReturnType<typeof createAppwriteClient>,
  databaseId: string,
  collectionId: string,
  extraQueries: string[] = [],
): Promise<T[]> => {
  const out: T[] = [];
  let offset = 0;
  const limit = 100;
  while (true) {
    const res = await appwrite.get<{ documents?: T[] }>(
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

const ensureWrappedCollection = async (
  appwrite: ReturnType<typeof createAppwriteClient>,
  databaseId: string,
  collectionId: string,
): Promise<void> => {
  try {
    await appwrite.get(`/v1/databases/${databaseId}/collections/${collectionId}`);
    return;
  } catch (err) {
    if ((err as { status?: number }).status !== 404) throw err;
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

  // Brief pause so Appwrite finishes provisioning attributes before first write
  await new Promise((r) => setTimeout(r, 2000));
};

// --- AES-256-GCM Decryption for Non-E2EE Memory Lanes ---

const fromBase64 = (value: string): Uint8Array => {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
};

const concatBytes = (a: Uint8Array, b: Uint8Array): Uint8Array => {
  const out = new Uint8Array(a.length + b.length);
  out.set(a, 0);
  out.set(b, a.length);
  return out;
};

let cachedAesKey: CryptoKey | null = null;
const getAesKey = async (secret: string): Promise<CryptoKey> => {
  if (cachedAesKey) return cachedAesKey;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret));
  cachedAesKey = await crypto.subtle.importKey("raw", digest, { name: "AES-GCM" }, false, ["decrypt"]);
  return cachedAesKey;
};

const decryptMemoryField = async (value: string | undefined, secret: string): Promise<{ text: string; failed: boolean }> => {
  if (!value || typeof value !== "string") return { text: "", failed: false };
  const parts = value.split(".");
  if (parts.length !== 3) return { text: value, failed: false };
  try {
    const [ivB64, tagB64, ctB64] = parts;
    const iv = fromBase64(ivB64);
    const payload = concatBytes(fromBase64(ctB64), fromBase64(tagB64));
    const key = await getAesKey(secret);
    const decrypted = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: iv as BufferSource, tagLength: 128 },
      key,
      payload as BufferSource,
    );
    return { text: new TextDecoder().decode(new Uint8Array(decrypted)), failed: false };
  } catch {
    return { text: "", failed: true };
  }
};

// --- Content & iTunes Parsing ---

const LISTENED_TO_REGEX = /%%LISTENED_TO:(\{[\s\S]*?\})%%/g;

const extractTrackIdFromUrl = (url?: string): string => {
  if (!url) return "";
  try {
    const u = new URL(url);
    return u.searchParams.get("i") || "";
  } catch {
    return "";
  }
};

const parseQuillOrPlainText = (raw: string): string => {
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
    // Not valid Quill JSON; return as plain text
  }
  return trimmed;
};

const parseDescriptionAndTracks = (rawDesc: string): { cleanText: string; tracks: ItunesTrack[] } => {
  const tracks: ItunesTrack[] = [];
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

// --- Pre-Compute Exact 2026 Stats ---

const getTimeOfDayBucket = (date: Date): string => {
  const h = date.getUTCHours();
  if (h >= 5 && h < 9) return "Early Morning (5am-9am UTC)";
  if (h >= 9 && h < 12) return "Morning (9am-12pm UTC)";
  if (h >= 12 && h < 17) return "Afternoon (12pm-5pm UTC)";
  if (h >= 17 && h < 21) return "Evening (5pm-9pm UTC)";
  return "Late Night (9pm-5am UTC)";
};

const computeLongestStreak = (isoDates: string[]): number => {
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

const countHabitsCompleted = (habits: HabitDoc[]): number => {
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

// --- Vertex AI OAuth2 + Stateless GenerateContent ---

const base64UrlEncode = (input: Uint8Array | string): string => {
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : input;
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

const pemToPkcs8 = (pem: string): ArrayBuffer => {
  const b64 = pem.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const bytes = fromBase64(b64);
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
};

let cachedVertexToken: { token: string; expMs: number } | null = null;
const getVertexAccessToken = async (env: Env): Promise<string> => {
  if (env.VERTEX_AI_ACCESS_TOKEN) return env.VERTEX_AI_ACCESS_TOKEN;
  if (cachedVertexToken && Date.now() < cachedVertexToken.expMs - 60_000) {
    return cachedVertexToken.token;
  }

  const sa = JSON.parse(env.GOOGLE_SERVICE_ACCOUNT_JSON!);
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
  const key = await crypto.subtle.importKey(
    "pkcs8",
    pemToPkcs8(sa.private_key),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(signingInput));
  const jwt = `${signingInput}.${base64UrlEncode(new Uint8Array(sig))}`;

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${encodeURIComponent(jwt)}`,
  });
  if (!tokenRes.ok) {
    throw new Error(`Google OAuth token exchange failed: ${tokenRes.status} ${await tokenRes.text()}`);
  }
  const tokenData = (await tokenRes.json()) as { access_token: string; expires_in: number };
  cachedVertexToken = { token: tokenData.access_token, expMs: Date.now() + (tokenData.expires_in || 3600) * 1000 };
  return cachedVertexToken.token;
};

const callVertexGemini = async (
  env: Env,
  stats: PrecomputedStats,
  anonymousEntries: Array<{ date: string; timeOfDay: string; mood: string; tag: string; title: string; text: string; song?: string }>,
) => {
  const token = await getVertexAccessToken(env);
  const url = `https://${env.VERTEX_AI_LOCATION}-aiplatform.googleapis.com/v1/projects/${env.VERTEX_AI_PROJECT_ID}/locations/${env.VERTEX_AI_LOCATION}/publishers/google/models/${env.VERTEX_AI_MODEL}:generateContent`;

  const userPayload = JSON.stringify({ stats, journalEntries: anonymousEntries });
  const body = {
    systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTIONS }] },
    contents: [{ role: "user", parts: [{ text: userPayload }] }],
    generationConfig: {
      temperature: 0.7,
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

  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const rawJson = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawJson) throw new Error("Vertex AI returned empty response");
  return JSON.parse(rawJson);
};

// --- Email Template ---

const escapeHtml = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const buildWrappedEmailHtml = (
  firstName: string,
  archetypeTitle: string,
  topSong: TrackStat | undefined,
  appUrl: string,
): string => {
  const songBlock = topSong
    ? `<div style="margin:24px 0;padding:16px;border-radius:14px;background:#1d192b;border:1px solid #352d4d;display:flex;align-items:center;">
        ${topSong.artworkUrl ? `<img src="${escapeHtml(topSong.artworkUrl)}" alt="Album art" width="56" height="56" style="border-radius:8px;margin-right:14px;vertical-align:middle;" />` : ""}
        <div style="vertical-align:middle;">
          <div style="font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#f5b971;font-weight:700;">Your #1 2026 Soundtrack</div>
          <div style="font-size:16px;font-weight:700;color:#ffffff;margin-top:2px;">${escapeHtml(topSong.trackName)}</div>
          <div style="font-size:13px;color:#b8b0d0;">${escapeHtml(topSong.artistName)}</div>
        </div>
      </div>`
    : "";

  return `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#0e0b16;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#f5f2ff;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#0e0b16;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#161224;border-radius:20px;border:1px solid #2b2440;padding:36px 28px;">
          <tr>
            <td>
              <div style="font-size:12px;letter-spacing:1.8px;text-transform:uppercase;color:#f5b971;font-weight:700;">AurAchieve Wrapped 2026</div>
              <h1 style="margin:10px 0 12px;font-size:28px;line-height:1.2;color:#ffffff;">Hey ${escapeHtml(firstName || "friend")}, your 2026 story is ready.</h1>
              <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#cfc9e6;">
                We looked back at your 2026 journal entries, habits, and soundtrack to build your interactive year-in-review.
              </p>
              <div style="padding:18px 20px;border-radius:14px;background:linear-gradient(135deg,#2a1f45,#1e2942);border:1px solid #44366b;">
                <div style="font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#c7b8ff;font-weight:700;">Your 2026 Aura Archetype</div>
                <div style="font-size:22px;font-weight:800;color:#ffd480;margin-top:4px;">${escapeHtml(archetypeTitle)}</div>
              </div>
              ${songBlock}
              <div style="margin-top:28px;text-align:center;">
                <a href="${escapeHtml(appUrl)}/?year=2026" style="display:inline-block;padding:15px 30px;border-radius:999px;background:linear-gradient(135deg,#f5b971,#f07178);color:#140e1f;font-weight:800;font-size:15px;text-decoration:none;">
                  Open Your 2026 Wrapped &rarr;
                </a>
              </div>
              <p style="margin:24px 0 0;font-size:12px;color:#8e86aa;text-align:center;">
                Built privately for your account on AurAchieve.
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

const resolveMemoryCollectionIds = async (
  appwrite: ReturnType<typeof createAppwriteClient>,
  env: Env,
  userId: string,
): Promise<string[]> => {
  const candidates = Array.from(new Set([userId, `${env.MEMORYLANES_LEGACY_TABLE_PREFIX}${userId}`]));
  const found: string[] = [];
  for (const colId of candidates) {
    try {
      await appwrite.get(`/v1/databases/${env.MEMORYLANES_DATABASE_ID}/collections/${colId}`);
      found.push(colId);
    } catch (err) {
      if ((err as { status?: number }).status !== 404) throw err;
    }
  }
  return found;
};

const processUser = async (
  appwrite: ReturnType<typeof createAppwriteClient>,
  env: Env,
  profile: ProfileDoc,
  dryRun: boolean,
): Promise<{ status: string; reason?: string }> => {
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
    if ((err as { status?: number }).status !== 404) throw err;
  }

  // 3. Fetch personal Memory Lane collections (current + legacy user_ prefix) & filter to 2026
  const memColIds = await resolveMemoryCollectionIds(appwrite, env, userId);
  if (memColIds.length === 0) {
    return { status: "skipped", reason: "no_memory_lane" };
  }

  const seenDocIds = new Set<string>();
  const allMemories: MemoryDoc[] = [];
  for (const memColId of memColIds) {
    const docs = await listAllDocuments<MemoryDoc>(appwrite, env.MEMORYLANES_DATABASE_ID, memColId);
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

  // 4. Decrypt & anonymize entries, extract iTunes tracks
  const monthCounts = new Array<number>(12).fill(0);
  const todCounts = new Map<string, number>();
  const trackMap = new Map<string, TrackStat>();
  const artistCounts = new Map<string, number>();
  const entryIsoDates: string[] = [];
  const anonymousEntries: Array<{
    date: string;
    timeOfDay: string;
    mood: string;
    tag: string;
    title: string;
    text: string;
    song?: string;
  }> = [];

  for (const { doc, rawDate } of memories2026) {
    const titleDec = await decryptMemoryField(doc.name, env.MEMORYLANES_ENCRYPTION_KEY);
    const descDec = await decryptMemoryField(doc.description, env.MEMORYLANES_ENCRYPTION_KEY);
    const moodDec = await decryptMemoryField(doc.mood, env.MEMORYLANES_ENCRYPTION_KEY);
    const tagDec = await decryptMemoryField(doc.tag, env.MEMORYLANES_ENCRYPTION_KEY);

    // Safety net: skip any entry that fails server-side decryption (indicates E2EE ciphertext)
    if (titleDec.failed || descDec.failed) {
      continue;
    }

    const d = new Date(rawDate);
    entryIsoDates.push(d.toISOString());
    monthCounts[d.getUTCMonth()] += 1;
    const tod = getTimeOfDayBucket(d);
    todCounts.set(tod, (todCounts.get(tod) || 0) + 1);

    const { cleanText, tracks } = parseDescriptionAndTracks(descDec.text);
    const moodStr = moodDec.text.trim();

    for (const t of tracks) {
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
      date: d.toISOString().slice(0, 10),
      timeOfDay: tod,
      mood: moodStr,
      tag: tagDec.text.trim(),
      title: titleDec.text.trim(),
      text: cleanText.slice(0, 1200),
      song: tracks[0] ? `${tracks[0].trackName} - ${tracks[0].artistName} (id:${tracks[0].trackId})` : undefined,
    });
  }

  if (anonymousEntries.length < MIN_ENTRIES_2026) {
    return { status: "skipped", reason: `insufficient_non_e2ee_entries_${anonymousEntries.length}` };
  }

  // 5. Pre-compute exact stats
  const habits = await listAllDocuments<HabitDoc>(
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

  const topSongs = Array.from(trackMap.values()).sort((a, b) => b.count - a.count).slice(0, 10);
  const topArtists = Array.from(artistCounts.entries())
    .map(([artistName, count]) => ({ artistName, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const stats: PrecomputedStats = {
    year: YEAR,
    totalJournalEntries: anonymousEntries.length,
    longestJournalingStreak: computeLongestStreak(entryIsoDates),
    busiestMonth: { month: MONTH_NAMES[bestMonthIdx], count: monthCounts[bestMonthIdx] },
    mostActiveTimeOfDay: bestTod,
    totalHabitsCompleted: countHabitsCompleted(habits),
    auraPointsEarned: typeof profile.aura === "number" ? profile.aura : 0,
    topSongs,
    topArtists,
  };

  if (dryRun) {
    return { status: "dry_run_ready", reason: `entries=${stats.totalJournalEntries}` };
  }

  // 6. Call Vertex AI (stateless, anonymized)
  const slides = await callVertexGemini(env, stats, anonymousEntries.slice(-80));

  // 7. Store once in wrapped_2026 with user-only read permission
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
      statsJson: JSON.stringify(stats),
      slidesJson: JSON.stringify(slides),
    },
    permissions: [`read("user:${userId}")`],
  });

  // 8. Send Wrapped Email via Appwrite Messaging (Brevo SMTP)
  const firstName = (profile.name || "").trim().split(/\s+/)[0] || "friend";
  const html = buildWrappedEmailHtml(firstName, archetypeTitle, topSong, env.WRAPPED_APP_URL);

  await appwrite.post("/v1/messaging/messages/email", {
    messageId: "unique()",
    subject: "Your 2026 AurAchieve Wrapped is ready ✨",
    content: html,
    users: [userId],
    html: true,
  });

  return { status: "generated" };
};

export default async ({
  req,
  res,
  log,
  error,
}: {
  req?: { body?: string; bodyJson?: { userId?: string; dryRun?: boolean } };
  res: { json: (data: unknown, status?: number) => unknown };
  log?: (msg: string) => void;
  error?: (msg: string) => void;
}) => {
  const writeLog = log || console.log;
  const writeErr = error || console.error;

  try {
    const env = requireEnv();
    const appwrite = createAppwriteClient(env);

    let targetUserId: string | undefined;
    let dryRun = false;
    const payload = req?.bodyJson || (req?.body ? JSON.parse(req.body) : undefined);
    if (payload && typeof payload === "object") {
      targetUserId = typeof payload.userId === "string" ? payload.userId : undefined;
      dryRun = payload.dryRun === true;
    }

    if (!dryRun) {
      await ensureWrappedCollection(appwrite, env.DATA_DATABASE_ID, env.WRAPPED_COLLECTION_ID);
    }

    const profiles = targetUserId
      ? [await appwrite.get<ProfileDoc>(`/v1/databases/${env.DATA_DATABASE_ID}/collections/${env.PROFILES_COLLECTION_ID}/documents/${targetUserId}`)]
      : await listAllDocuments<ProfileDoc>(appwrite, env.DATA_DATABASE_ID, env.PROFILES_COLLECTION_ID);

    const summary = { totalProfiles: profiles.length, generated: 0, skipped: 0, failed: 0, details: [] as unknown[] };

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
