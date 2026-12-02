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

Deno.test("generate-aura-wrapped enforces E2EE filter, pre-computes stats, anonymizes Vertex payload, stores once, and emails", async () => {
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
  Deno.env.set("WRAPPED_APP_URL", "https://wrap.aurachieve.com");

  const storedWrappedDocs = new Map<string, Record<string, unknown>>();
  const sentEmails: Array<Record<string, unknown>> = [];
  const vertexPayloads: Array<{ url: string; body: Record<string, unknown> }> = [];
  let wrappedCollectionExists = false;

  const songJson = JSON.stringify({
    trackName: "Beautiful Mistakes",
    artistName: "Maroon 5 & Megan Thee Stallion",
    artworkUrl100: "https://example.com/art.jpg",
    previewUrl: "https://example.com/preview.m4a",
    trackViewUrl: "https://music.apple.com/us/album/beautiful-mistakes/1571175274?i=1571175892&uo=4",
  });

  const user1Docs = await Promise.all([
    { date: "2026-10-01T22:15:00Z", title: "Day 1", body: `[{"insert":"Started strong\\n"}]\n\n%%LISTENED_TO:${songJson}%%`, mood: "focused" },
    { date: "2026-10-02T23:00:00Z", title: "Day 2", body: `[{"insert":"Kept going\\n"}]\n\n%%LISTENED_TO:${songJson}%%`, mood: "hyped" },
    { date: "2026-10-03T21:30:00Z", title: "Day 3", body: "Plain entry three", mood: "calm" },
    { date: "2026-10-10T10:00:00Z", title: "Day 4", body: "Morning clarity", mood: "clear" },
    { date: "2026-12-01T22:45:00Z", title: "Day 5", body: "Finished the year strong", mood: "proud" },
  ].map(async (e, idx) => ({
    $id: `m${idx}`,
    createdAt: e.date,
    name: await encryptField(e.title),
    description: await encryptField(e.body),
    mood: await encryptField(e.mood),
    tag: await encryptField("growth"),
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
                intro_hook: { headline: "5 nights", tagline: "Tagline", stat_callout: "5 entries", track_id: "1571175892" },
                numbers_pulse: { headline: "Oct", busiest_month_note: "4 in Oct", streak_note: "3d streak", time_of_day_note: "Late night", track_id: "1571175892" },
                core_obsessions: { headline: "Focus", themes: [{ title: "T1", insight: "I1", track_id: "1571175892" }], track_id: "1571175892" },
                vibe_arc: { headline: "Arc", early_2026: "E", mid_2026: "M", late_2026: "L", summary: "S", track_id: "1571175892" },
                soundtrack_era: { headline: "Music", top_track_id: "1571175892", top_track_name: "Beautiful Mistakes", top_artist_name: "Maroon 5 & Megan Thee Stallion", mood_story: "Focused & hyped", runner_up_note: "Saved 2 times", track_id: "1571175892" },
                golden_quote: { headline: "Quote", quote: "Finished the year strong", date: "2026-12-01", context: "Final push", track_id: "1571175892" },
                aura_archetype: { title: "The Midnight Architect", description: "Sharp and relentless.", traits: ["Focused", "Consistent", "Musical"], track_id: "1571175892" },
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

    // Verify Vertex AI call: stateless, multi-region us, no PII
    assertEquals(vertexPayloads.length, 1);
    assertMatch(vertexPayloads[0].url, /^https:\/\/aiplatform\.us\.rep\.googleapis\.com\/v1\/projects\/gcp-proj\/locations\/us\/publishers\/google\/models\/gemini-4-carbon:generateContent$/);
    const sentPrompt = JSON.stringify(vertexPayloads[0].body.contents);
    assertEquals(sentPrompt.includes("Alex Rivera"), false);
    assertEquals(sentPrompt.includes("alex@example.com"), false);
    assertEquals(sentPrompt.includes("user_ok"), false);
    assertEquals(sentPrompt.includes("1571175892"), true);
    assertEquals(sentPrompt.includes("LISTENED_TO"), false);

    // Verify stored document & user-only read permission
    const saved = storedWrappedDocs.get("user_ok")!;
    assertEquals(saved.permissions, ['read("user:user_ok")']);
    const savedStats = JSON.parse(String((saved.data as Record<string, unknown>).statsJson));
    assertEquals(savedStats.totalJournalEntries, 5);
    assertEquals(savedStats.longestJournalingStreak, 3);
    assertEquals(savedStats.busiestMonth.month, "October");
    assertEquals(savedStats.busiestMonth.count, 4);
    assertEquals(savedStats.totalHabitsCompleted, 2);
    assertEquals(savedStats.auraPointsEarned, 420);
    assertEquals(savedStats.topSongs[0].trackId, "1571175892");
    assertEquals(savedStats.topSongs[0].count, 2);

    // Verify email sent
    assertEquals(sentEmails.length, 1);
    assertEquals(sentEmails[0].users, ["user_ok"]);
    assertMatch(String(sentEmails[0].content), /The Midnight Architect/);
    assertMatch(String(sentEmails[0].content), /Beautiful Mistakes/);
    assertMatch(String(sentEmails[0].content), /https:\/\/wrap\.aurachieve\.com\/\?year=2026/);

    // Verify idempotency: second run skips user_ok without calling Vertex AI again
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
