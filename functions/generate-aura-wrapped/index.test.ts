import { assertEquals, assertMatch } from "https://deno.land/std@0.224.0/assert/mod.ts";

const TEST_SECRET = "test-secret-key-for-memorylanes";

const toBase64 = (bytes: Uint8Array): string => {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
};

async function encryptField(plaintext: string, secret = TEST_SECRET): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret));
  const key = await crypto.subtle.importKey("raw", digest, { name: "AES-GCM" }, false, ["encrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = new Uint8Array(
    await crypto.subtle.encrypt({ name: "AES-GCM", iv, tagLength: 128 }, key, new TextEncoder().encode(plaintext)),
  );
  const ct = encrypted.slice(0, encrypted.length - 16);
  const tag = encrypted.slice(encrypted.length - 16);
  return `${toBase64(iv)}.${toBase64(tag)}.${toBase64(ct)}`;
}

Deno.test("generate-aura-wrapped enforces E2EE filter, life showcase separation, media extraction, distinct songs, stores once, and emails", async () => {
  Deno.env.set("APPWRITE_ENDPOINT", "https://mock.appwrite.test/v1");
  Deno.env.set("APPWRITE_PROJECT_ID", "proj-1");
  Deno.env.set("APPWRITE_API_KEY", "key-1");
  Deno.env.set("DATA_DATABASE_ID", "db-data");
  Deno.env.set("MEMORYLANES_DATABASE_ID", "db-mem");
  Deno.env.set("MEMORYLANES_ENCRYPTION_KEY", TEST_SECRET);
  Deno.env.set("PROFILES_COLLECTION_ID", "profiles");
  Deno.env.set("HABIT_COLLECTION_ID", "habits");
  Deno.env.set("WRAPPED_COLLECTION_ID", "wrapped_2026");
  Deno.env.set("VERTEX_AI_PROJECT_ID", "gcp-proj");
  Deno.env.set("VERTEX_AI_LOCATION", "us");
  Deno.env.set("VERTEX_AI_MODEL", "gemini-4-carbon");
  Deno.env.set("VERTEX_AI_ACCESS_TOKEN", "mock-token");
  Deno.env.set("WRAPPED_APP_URL", "https://aurachieve-backend-wrapped-web.vercel.app");

  const storedWrappedDocs = new Map<string, Record<string, unknown>>();
  const sentEmails: Array<Record<string, unknown>> = [];
  const vertexPayloads: Array<{ url: string; body: Record<string, unknown> }> = [];
  let wrappedCollectionExists = false;

  const song1 = JSON.stringify({
    trackName: "Beautiful Mistakes",
    artistName: "Maroon 5",
    artworkUrl100: "https://example.com/art1.jpg",
    previewUrl: "https://example.com/p1.m4a",
    trackViewUrl: "https://music.apple.com/us/album/s1/1?i=101",
  });
  const song2 = JSON.stringify({
    trackName: "Night Changes",
    artistName: "One Direction",
    artworkUrl100: "https://example.com/art2.jpg",
    previewUrl: "https://example.com/p2.m4a",
    trackViewUrl: "https://music.apple.com/us/album/s2/2?i=102",
  });
  const song3 = JSON.stringify({
    trackName: "Vienna",
    artistName: "Billy Joel",
    artworkUrl100: "https://example.com/art3.jpg",
    previewUrl: "https://example.com/p3.m4a",
    trackViewUrl: "https://music.apple.com/us/album/s3/3?i=103",
  });

  const user1Docs = await Promise.all([
    { id: "m0", date: "2026-02-14T22:15:00Z", title: "Breakup night", body: `[{"insert":"Hard breakup\\n"}]\n\n%%LISTENED_TO:${song2}%%`, mood: "heavy", files: ["image_heavy.webp"] },
    { id: "m1", date: "2026-05-02T23:00:00Z", title: "Turning point", body: `[{"insert":"Started rebuilding\\n"}]\n\n%%LISTENED_TO:${song3}%%`, mood: "focused", files: ["video_turn.mp4"] },
    { id: "m2", date: "2026-10-03T21:30:00Z", title: "Solo win", body: `Plain entry three\n\n%%LISTENED_TO:${song1}%%`, mood: "proud", files: ["image_happy.webp"] },
    { id: "m3", date: "2026-10-10T10:00:00Z", title: "Morning clarity", body: "Morning clarity", mood: "clear", files: [] },
    { id: "m4", date: "2026-12-01T22:45:00Z", title: "Finished strong", body: "Finished the year strong", mood: "proud", files: [] },
  ].map(async (e) => ({
    $id: e.id,
    createdAt: e.date,
    name: await encryptField(e.title),
    description: await encryptField(e.body),
    mood: await encryptField(e.mood),
    tag: await encryptField("life"),
    files: await Promise.all(e.files.map((f) => encryptField(f))),
  })));

  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    const method = init?.method || "GET";
    const parsedBody = init?.body ? JSON.parse(String(init.body)) : undefined;

    if (url.includes("/collections/wrapped_2026") && !url.includes("/documents") && !url.includes("/attributes")) {
      if (method === "GET") {
        return wrappedCollectionExists
          ? new Response(JSON.stringify({ $id: "wrapped_2026" }), { status: 200 })
          : new Response("Not found", { status: 404 });
      }
    }
    if (url.endsWith("/databases/db-data/collections") && method === "POST") {
      wrappedCollectionExists = true;
      return new Response(JSON.stringify({ $id: "wrapped_2026" }), { status: 201 });
    }
    if (url.includes("/collections/wrapped_2026/attributes/") && method === "POST") {
      return new Response(JSON.stringify({ status: "available" }), { status: 201 });
    }
    if (url.includes("/collections/profiles/documents")) {
      return new Response(JSON.stringify({
        documents: [
          { $id: "user_e2e", userId: "user_e2e", name: "Secret User", email: "e2e@example.com", e2e: true, aura: 999 },
          { $id: "user_few", userId: "user_few", name: "Few User", email: "few@example.com", e2e: false, aura: 100 },
          { $id: "user_ok", userId: "user_ok", name: "Alex Rivera", email: "alex@example.com", e2e: false, aura: 420 },
        ],
      }), { status: 200 });
    }
    if (url.includes("/collections/wrapped_2026/documents/")) {
      const docId = url.split("/").pop()!;
      const doc = storedWrappedDocs.get(docId);
      return doc ? new Response(JSON.stringify(doc), { status: 200 }) : new Response("Not found", { status: 404 });
    }
    if (url.endsWith("/collections/wrapped_2026/documents") && method === "POST") {
      storedWrappedDocs.set(parsedBody.documentId, parsedBody);
      return new Response(JSON.stringify({ $id: parsedBody.documentId }), { status: 201 });
    }
    if (url.endsWith("/databases/db-mem/collections/user_ok") || url.endsWith("/databases/db-mem/collections/user_few")) {
      return new Response(JSON.stringify({ $id: url.split("/").pop() }), { status: 200 });
    }
    if (url.includes("/databases/db-mem/collections/user_user_")) {
      return new Response("Not found", { status: 404 });
    }
    if (url.includes("/databases/db-mem/collections/user_ok/documents")) {
      return new Response(JSON.stringify({ documents: user1Docs }), { status: 200 });
    }
    if (url.includes("/databases/db-mem/collections/user_few/documents")) {
      return new Response(JSON.stringify({ documents: user1Docs.slice(0, 2) }), { status: 200 });
    }
    if (url.includes("/collections/habits/documents")) {
      return new Response(JSON.stringify({
        documents: [{ $id: "h1", userId: "user_ok", completedTimes: 12, completedDays: "2026-10-01,2026-10-02" }],
      }), { status: 200 });
    }
    if (url.includes("aiplatform.googleapis.com") || url.includes("aiplatform.us.rep.googleapis.com")) {
      vertexPayloads.push({ url, body: parsedBody });
      return new Response(JSON.stringify({
        candidates: [{
          content: {
            parts: [{
              text: JSON.stringify({
                overview_title: "From heavy nights to brighter days",
                closing_summary: "You kept building through every chapter.",
                slides: [
                  { type: "hook", mood_tone: "neutral", kicker: "2026", headline: "Your 2026", body: "Overview hook", track_id: "101" },
                  { type: "year_overview", mood_tone: "shift", kicker: "Arc", headline: "Words lived", body: "Full year", track_id: "101" },
                  { type: "chapter_morph", mood_tone: "heavy", kicker: "Heavy", headline: "Feb hurt", body: "Hard breakup", date_label: "2026-02-14", entry_id: "m0", track_id: "101" },
                  { type: "chapter_story", mood_tone: "shift", kicker: "Shift", headline: "New place", body: "Started rebuilding", date_label: "2026-05-02", entry_id: "m1", track_id: "101" },
                  { type: "chapter_story", mood_tone: "happy", kicker: "Win", headline: "Solo joy", body: "Bright win", entry_id: "m0", entry_ids: ["m0", "m2"], track_id: "101" },
                  { type: "closing_reflection", mood_tone: "happy", kicker: "End", headline: "Steady", body: "Rebuilt from scratch.", quote: "Finished the year strong", quote_date: "2026-12-01", traits: ["Steady", "Consistent", "Musical"], track_id: "101" },
                ],
              }),
            }],
          },
        }],
      }), { status: 200 });
    }
    if (url.endsWith("/v1/messaging/messages/email") && method === "POST") {
      sentEmails.push(parsedBody);
      return new Response(JSON.stringify({ $id: "msg-1" }), { status: 201 });
    }
    throw new Error(`Unhandled fetch: ${method} ${url}`);
  }) as typeof fetch;

  try {
    const mod = await import("./index.js");
    const firstRun = await mod.default({
      req: {},
      res: { json: (data: unknown, status = 200) => ({ status, data }) },
      log: () => {},
      error: console.error,
    }) as { status: number; data: { generated: number; skipped: number; failed: number } };

    assertEquals(firstRun.status, 200);
    assertEquals(firstRun.data.generated, 1);
    assertEquals(firstRun.data.skipped, 2);
    assertEquals(firstRun.data.failed, 0);

    // Verify Vertex AI call: stateless, no PII, no raw fileIds
    assertEquals(vertexPayloads.length, 1);
    const sentPrompt = JSON.stringify(vertexPayloads[0].body.contents);
    assertEquals(sentPrompt.includes("Alex Rivera"), false);
    assertEquals(sentPrompt.includes("alex@example.com"), false);
    assertEquals(sentPrompt.includes("user_ok"), false);
    assertEquals(sentPrompt.includes("image_heavy.webp"), false);

    // Verify stored document, distinct tracks across first 3 slides, and heavy/happy separation
    const saved = storedWrappedDocs.get("user_ok")!;
    assertEquals(saved.permissions, ['read("user:user_ok")']);
    const savedStats = JSON.parse(String((saved.data as Record<string, unknown>).statsJson));
    const savedSlides = JSON.parse(String((saved.data as Record<string, unknown>).slidesJson));

    assertEquals(savedStats.firstName, "Alex");
    assertEquals(savedStats.mediaFiles.some((m: { fileId: string; kind: string }) => m.fileId === "image_heavy.webp" && m.kind === "image"), true);
    assertEquals(savedStats.mediaFiles.some((m: { fileId: string; kind: string }) => m.fileId === "video_turn.mp4" && m.kind === "video"), true);
    assertEquals(savedStats.mediaFiles.some((m: { fileId: string; kind: string }) => m.fileId === "image_happy.webp" && m.kind === "image"), true);

    // All happy memories are kept (fond memories related to heavy events before, purely happy at end)
    const happySlide = savedSlides.slides.find((s: { mood_tone: string; type: string }) => s.mood_tone === "happy" && s.type === "chapter_story");
    assertEquals(happySlide.entry_ids, ["m0", "m2"]);

    // Second-to-last slide ("Write On.") plays Tina Turner "The Best" (697409668); final slide uses user's own track
    const len = savedSlides.slides.length;
    assertEquals(len >= 5 && len <= 25, true);
    assertEquals(savedSlides.slides[len - 2].type, "toast_2027");
    assertEquals(savedSlides.slides[len - 2].headline, "Here's to 2027.");
    assertEquals(savedSlides.slides[len - 2].body, "Write On.");
    assertEquals(savedSlides.slides[len - 2].track_id, "697409668");
    assertEquals(savedSlides.slides[len - 1].type, "closing_reflection");
    assertEquals(savedSlides.slides[len - 1].track_id, "697409668");
    assertEquals(savedStats.closingSong.trackName, "The Best");

    // Entry-bound song fidelity: even though mock Gemini put "101" everywhere, m0 breakup slide must get m0's song ("102"),
    // m1 turning point must get m1's song ("103"), and happy slide (m0+m2) must prefer m2's happy song ("101")
    const heavySlide = savedSlides.slides.find((s: { mood_tone: string; type: string }) => s.mood_tone === "heavy");
    const shiftSlide = savedSlides.slides.find((s: { entry_id?: string }) => s.entry_id === "m1");
    assertEquals(heavySlide.track_id, "102");
    assertEquals(shiftSlide.track_id, "103");
    assertEquals(happySlide.track_id, "101");
    assertEquals(savedStats.entrySongs.m0, ["102"]);
    assertEquals(savedStats.entrySongs.m1, ["103"]);
    assertEquals(savedStats.entrySongs.m2, ["101"]);

    // Distinct tracks enforced across story slides when 3 songs exist
    const firstThreeTracks = new Set([
      savedSlides.slides[0].track_id,
      savedSlides.slides[1].track_id,
      savedSlides.slides[2].track_id,
    ]);
    assertEquals(firstThreeTracks.size, 3);

    // Verify email sent with signed passwordless link, overview teaser, happy user photo (never heavy photo), and no top-song row
    assertEquals(sentEmails.length, 1);
    const emailHtml = String(sentEmails[0].content);
    assertMatch(emailHtml, /From heavy nights to brighter days/);
    assertMatch(emailHtml, /https:\/\/aurachieve-backend-wrapped-web\.vercel\.app\/\?u=user_ok&amp;t=[A-Za-z0-9_-]+/);
    assertMatch(emailHtml, /\/api\/media\?u=user_ok&amp;t=[A-Za-z0-9_-]+&amp;f=image_happy\.webp/);
    assertEquals(emailHtml.includes("image_heavy.webp"), false);
    assertEquals(emailHtml.includes("#1 2026 Soundtrack"), false);

    // Verify idempotency
    const secondRun = await mod.default({
      req: {},
      res: { json: (data: unknown, status = 200) => ({ status, data }) },
      log: () => {},
      error: console.error,
    }) as { status: number; data: { generated: number; skipped: number; failed: number } };
    assertEquals(secondRun.data.generated, 0);
    assertEquals(secondRun.data.skipped, 3);
    assertEquals(vertexPayloads.length, 1);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

Deno.test("TESTMODE=true restricts execution exclusively to 688b9ad9d8897babe26a", async () => {
  Deno.env.set("APPWRITE_ENDPOINT", "https://mock.appwrite.test/v1");
  Deno.env.set("APPWRITE_PROJECT_ID", "proj-1");
  Deno.env.set("APPWRITE_API_KEY", "key-1");
  Deno.env.set("DATA_DATABASE_ID", "db-data");
  Deno.env.set("MEMORYLANES_DATABASE_ID", "db-mem");
  Deno.env.set("MEMORYLANES_ENCRYPTION_KEY", TEST_SECRET);
  Deno.env.set("VERTEX_AI_PROJECT_ID", "gcp-proj");
  Deno.env.set("VERTEX_AI_ACCESS_TOKEN", "mock-token");
  Deno.env.set("TESTMODE", "true");

  const requestedPaths: string[] = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async (input: string | URL | Request) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    requestedPaths.push(url);
    if (url.includes("/collections/wrapped_2026") && !url.includes("/documents")) {
      return new Response(JSON.stringify({ $id: "wrapped_2026" }), { status: 200 });
    }
    if (url.endsWith("/collections/profiles/documents/688b9ad9d8897babe26a")) {
      return new Response(JSON.stringify({ $id: "688b9ad9d8897babe26a", userId: "688b9ad9d8897babe26a", e2e: false }), { status: 200 });
    }
    if (url.endsWith("/collections/wrapped_2026/documents/688b9ad9d8897babe26a")) {
      return new Response(JSON.stringify({ $id: "688b9ad9d8897babe26a" }), { status: 200 });
    }
    throw new Error(`Unexpected fetch in TESTMODE: ${url}`);
  }) as typeof fetch;

  try {
    const mod = await import("./index.js");
    const res = await mod.default({
      req: {},
      res: { json: (data: unknown, status = 200) => ({ status, data }) },
      log: () => {},
      error: console.error,
    }) as { status: number; data: { totalProfiles: number; skipped: number } };
    assertEquals(res.status, 200);
    assertEquals(res.data.totalProfiles, 1);
    assertEquals(res.data.skipped, 1);
    assertEquals(requestedPaths.some((p) => p.endsWith("/collections/profiles/documents")), false);
  } finally {
    Deno.env.delete("TESTMODE");
    globalThis.fetch = originalFetch;
  }
});
