const CONFIG = {
  endpoint: "https://fra.cloud.appwrite.io/v1",
  projectId: "6800a2680008a268a6a3",
  databaseId: "682b4f5d001a3ccf8ada",
  wrappedCollectionId: "wrapped_2026",
};

const DEMO_DATA = {
  userId: "demo",
  stats: {
    firstName: "Aarav",
    totalJournalEntries: 42,
    totalWordsWritten: 6840,
    longestJournalingStreak: 11,
    busiestMonth: { month: "October", count: 14 },
    mostActiveTimeOfDay: { label: "Late Night", count: 19 },
    dominantMood: { mood: "Focused", count: 16 },
    totalHabitsCompleted: 128,
    firstEntry: { entryId: "demo_heavy", date: "2026-02-14", time: "01:42 UTC", title: "Starting Over" },
    mediaFiles: [],
    topSongs: [
      {
        trackId: "1571175892",
        trackName: "Beautiful Mistakes",
        artistName: "Maroon 5 & Megan Thee Stallion",
        artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/69/20/10/692010ef-8e2d-0137-b060-ff4fa420062a/21UMGIM44927.rgb.jpg/300x300bb.jpg",
        previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/28/af/66/28af66c6-a078-c347-0bfb-aeb424d71073/mzaf_6961760642750253209.plus.aac.p.m4a",
        count: 9,
      },
      {
        trackId: "1440857781",
        trackName: "Night Changes",
        artistName: "One Direction",
        artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/0f/0d/2e/0f0d2e24-95b4-4e80-7b65-f2a8b218e12a/886444931526.jpg/300x300bb.jpg",
        previewUrl: "",
        count: 6,
      },
    ],
  },
  slides: {
    overview_title: "From heavy nights to brighter days",
    closing_summary: "You stayed honest through every turning point and built your own momentum.",
    slides: [
      {
        type: "hook",
        mood_tone: "neutral",
        kicker: "2026 AurAchieve Wrapped",
        headline: "Buckle up, Aarav.",
        body: "From heavy nights to brighter days—every chapter you lived in 2026.",
        track_id: "1571175892",
      },
      {
        type: "year_overview",
        mood_tone: "shift",
        kicker: "The Full Arc",
        headline: "6,840 words lived.",
        body: "You started the year carrying real weight, switched environments, and finished on your own terms.",
        track_id: "1440857781",
      },
      {
        type: "chapter_morph",
        mood_tone: "heavy",
        kicker: "Chapter 01 · Heavy Nights",
        headline: "February changed everything.",
        body: "Walking away from what hurt wasn't neat, and those late-night entries didn't pretend it was.",
        date_label: "2026-02-14",
        entry_id: "demo_heavy",
        track_id: "1440857781",
      },
      {
        type: "chapter_story",
        mood_tone: "shift",
        kicker: "Chapter 02 · New Ground",
        headline: "A brand-new school.",
        body: "Closing out 10th grade meant leaving familiar hallways and stepping into a completely new city and routine.",
        date_label: "2026-04-08",
        track_id: "1571175892",
      },
      {
        type: "vibe_quiz",
        mood_tone: "shift",
        kicker: "The Shift",
        headline: "Guess your #1 mood in 2026",
        body: "Even after a turbulent spring, Focused led your year—you refused to stall out.",
        track_id: "1571175892",
      },
      {
        type: "top_list",
        mood_tone: "growth",
        kicker: "How You Grew",
        headline: "What defined your 2026",
        items: [
          { title: "Kept shipping code", sub: "Refused to let your projects die when schedules got tight.", track_id: "1571175892" },
          { title: "Settled into a new city", sub: "Adjusted to a new place and new people one week at a time.", track_id: "1440857781" },
          { title: "Protected your focus", sub: "128 habit check-ins built real consistency.", track_id: "1571175892" },
        ],
        track_id: "1571175892",
      },
      {
        type: "mosaic_zoom",
        mood_tone: "happy",
        kicker: "Brighter Days",
        headline: "Moments that belonged only to you.",
        body: "Late-night coding wins, highway drives, and music that kept you moving forward.",
        track_id: "1571175892",
      },
      {
        type: "closing_reflection",
        mood_tone: "happy",
        kicker: "End of 2026",
        headline: "Stronger than January.",
        body: "You took real hits this year, adapted to a new life, and came out steady.",
        quote: "I don't need a new year to start over; I just need to keep the promise I made tonight.",
        quote_date: "2026-10-18",
        traits: ["Self-Steady", "Streak Keeper", "Always Building"],
        track_id: "1571175892",
      },
    ],
  },
};

const SLIDE_PALETTES = [
  { a: "#5b5bff", b: "#c8ff4d", accent: "#c8ff4d" },
  { a: "#3b4cca", b: "#ff6f61", accent: "#ff8a7a" },
  { a: "#9b5cff", b: "#29e8ff", accent: "#7ae9ff" },
  { a: "#e06d53", b: "#ffd166", accent: "#ffd166" },
  { a: "#5b5bff", b: "#29e8ff", accent: "#89a8ff" },
  { a: "#ff3fa4", b: "#ffd166", accent: "#ffd166" },
  { a: "#c8ff4d", b: "#9b5cff", accent: "#c8ff4d" },
];

const state = {
  data: null,
  slidesList: [],
  signedParams: null,
  slideIndex: 0,
  direction: "up",
  muted: false,
  currentTrackId: null,
  quizAnswered: false,
  settleTimer: null,
  touchStartY: 0,
  wheelLock: false,
  audioBlobUrls: new Map(),
  mediaBlobUrls: new Map(),
};

const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(el._t);
  el._t = setTimeout(() => { el.hidden = true; }, 2800);
}

// Supports both dynamic slides[] (5-25) and legacy fixed-object format
function normalizeSlidesPayload(raw) {
  if (Array.isArray(raw?.slides?.slides) && raw.slides.slides.length > 0) {
    return raw.slides.slides;
  }
  const s = raw?.slides || {};
  const stats = raw?.stats || {};
  const out = [];
  out.push({
    type: "hook",
    mood_tone: "neutral",
    kicker: "2026 AurAchieve Wrapped",
    headline: `Buckle up, ${stats.firstName || "friend"}.`,
    body: s.intro_hook?.tagline || "From heavy nights to brighter days.",
    track_id: s.intro_hook?.track_id || "",
  });
  out.push({
    type: "year_overview",
    mood_tone: "shift",
    kicker: "The Full Year",
    headline: `${(stats.totalWordsWritten || stats.totalJournalEntries || 0).toLocaleString()} words lived`,
    body: s.turning_point?.shift_story || s.vibe_arc?.summary || "",
    track_id: s.turning_point?.track_id || "",
  });
  if (s.heavy_chapters) {
    out.push({
      type: "chapter_morph",
      mood_tone: "heavy",
      kicker: "Heavy Nights",
      headline: s.heavy_chapters.headline,
      body: s.heavy_chapters.reflection,
      date_label: s.heavy_chapters.date_label,
      entry_id: s.heavy_chapters.entry_id,
      track_id: s.heavy_chapters.track_id,
    });
  }
  out.push({
    type: "vibe_quiz",
    mood_tone: "shift",
    kicker: "The Shift",
    headline: "Guess your #1 mood in 2026",
    body: s.numbers_pulse?.vibe_quiz_insight || "",
    track_id: s.numbers_pulse?.track_id || "",
  });
  if (s.core_obsessions?.themes?.length) {
    out.push({
      type: "top_list",
      mood_tone: "growth",
      kicker: "How You Grew",
      headline: s.core_obsessions.headline || "What defined 2026",
      items: s.core_obsessions.themes.map((t) => ({ title: t.title, sub: t.insight, track_id: t.track_id })),
      track_id: s.core_obsessions.track_id || "",
    });
  }
  if (s.happy_moments) {
    out.push({
      type: "mosaic_zoom",
      mood_tone: "happy",
      kicker: "Brighter Days",
      headline: s.happy_moments.headline,
      body: s.happy_moments.joy_story,
      entry_ids: s.happy_moments.entry_ids,
      track_id: s.happy_moments.track_id,
    });
  }
  out.push({
    type: "closing_reflection",
    mood_tone: "happy",
    kicker: "End of 2026",
    headline: s.golden_quote?.headline || "Looking ahead",
    body: s.aura_archetype?.description || "",
    quote: s.golden_quote?.quote || "",
    quote_date: s.golden_quote?.date || "",
    traits: s.aura_archetype?.traits || [],
    track_id: s.aura_archetype?.track_id || "",
  });
  return out;
}

window.addEventListener("DOMContentLoaded", async () => {
  const params = new URLSearchParams(window.location.search);
  const u = params.get("u");
  const t = params.get("t");

  const landingView = document.getElementById("landing-view");
  const landingStatus = document.getElementById("landing-status");

  if (u && t) {
    state.signedParams = { u, t };
    document.getElementById("preload-view").hidden = false;
    try {
      const resp = await fetch(`/api/wrapped?u=${encodeURIComponent(u)}&t=${encodeURIComponent(t)}`);
      if (resp.ok) {
        const payload = await resp.json();
        await preloadAndEnter(payload);
        return;
      }
      const err = await resp.json().catch(() => ({}));
      document.getElementById("preload-view").hidden = true;
      landingStatus.textContent = err.error || "Could not unlock this Wrapped link.";
    } catch {
      document.getElementById("preload-view").hidden = true;
      landingStatus.textContent = "Could not reach Wrapped service.";
    }
  }

  if (window.Appwrite) {
    try {
      const { Client, Account, Databases } = window.Appwrite;
      const client = new Client().setEndpoint(CONFIG.endpoint).setProject(CONFIG.projectId);
      const account = new Account(client);
      const databases = new Databases(client);
      const user = await account.get();
      const doc = await databases.getDocument(CONFIG.databaseId, CONFIG.wrappedCollectionId, user.$id);
      const stats = JSON.parse(doc.statsJson);
      if (!stats.firstName && user.name) stats.firstName = user.name.trim().split(/\s+/)[0];
      document.getElementById("preload-view").hidden = false;
      await preloadAndEnter({ userId: user.$id, stats, slides: JSON.parse(doc.slidesJson) });
      return;
    } catch {
      // No active session; fall through to landing
    }
  }

  landingView.hidden = false;
  wireControls();
});

function buildMediaUrl(fileId) {
  if (!state.signedParams || !fileId) return "";
  const { u, t } = state.signedParams;
  return `/api/media?u=${encodeURIComponent(u)}&t=${encodeURIComponent(t)}&f=${encodeURIComponent(fileId)}`;
}

async function fetchWithTimeout(url, timeoutMs = 6500) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function preloadAndEnter(wrapped) {
  state.data = wrapped;
  state.slidesList = normalizeSlidesPayload(wrapped);
  assignUniqueSlideTracks(state.slidesList);

  const preloadView = document.getElementById("preload-view");
  const fillEl = document.getElementById("preload-bar-fill");
  const pctEl = document.getElementById("preload-pct");
  const readyActions = document.getElementById("preload-ready-actions");
  preloadView.hidden = false;

  const songs = getSongsList();
  const mediaFiles = wrapped.stats?.mediaFiles || [];

  const tasks = [
    () => document.fonts.ready.catch(() => {}),
  ];

  const seenAudio = new Set();
  for (const s of songs) {
    if (s.previewUrl && !seenAudio.has(s.trackId)) {
      seenAudio.add(s.trackId);
      tasks.push(async () => {
        try {
          const r = await fetchWithTimeout(s.previewUrl, 6000);
          if (r.ok) {
            state.audioBlobUrls.set(s.trackId, URL.createObjectURL(await r.blob()));
          }
        } catch {}
      });
    }
    if (s.artworkUrl) {
      tasks.push(() => new Promise((resolve) => {
        const img = new Image();
        img.onload = img.onerror = () => resolve();
        img.src = s.artworkUrl;
        setTimeout(resolve, 4000);
      }));
    }
  }

  for (const m of mediaFiles.slice(0, 14)) {
    const mUrl = buildMediaUrl(m.fileId);
    if (!mUrl) continue;
    if (m.kind === "image") {
      tasks.push(() => new Promise((resolve) => {
        const img = new Image();
        img.onload = () => { state.mediaBlobUrls.set(m.fileId, mUrl); resolve(); };
        img.onerror = () => resolve();
        img.src = mUrl;
        setTimeout(resolve, 5000);
      }));
    } else if (m.kind === "video") {
      tasks.push(async () => {
        try {
          const r = await fetchWithTimeout(mUrl, 7500);
          if (r.ok) {
            state.mediaBlobUrls.set(m.fileId, URL.createObjectURL(await r.blob()));
          }
        } catch {}
      });
    }
  }

  let done = 0;
  const total = Math.max(tasks.length, 1);
  const bump = () => {
    done += 1;
    const pct = Math.min(100, Math.round((done / total) * 100));
    fillEl.style.width = `${pct}%`;
    pctEl.textContent = `${pct}%`;
  };

  await Promise.all(tasks.map((fn) => Promise.resolve(fn()).finally(bump)));

  document.getElementById("preload-title").innerHTML = "Your 2026<br />is ready.";
  document.getElementById("preload-sub").textContent = `${state.slidesList.length} chapters & soundtrack buffered.`;
  readyActions.hidden = false;

  document.getElementById("enter-wrapped-btn").onclick = () => {
    preloadView.hidden = true;
    startWrapped();
  };
}

let controlsWired = false;
function wireControls() {
  if (controlsWired) return;
  controlsWired = true;
  const audioEl = document.getElementById("bg-audio");

  document.getElementById("demo-btn")?.addEventListener("click", async () => {
    document.getElementById("landing-view").hidden = true;
    await preloadAndEnter(DEMO_DATA);
  });

  document.getElementById("back-btn").addEventListener("click", () => goSlide(state.slideIndex - 1));
  document.getElementById("next-btn").addEventListener("click", () => goSlide(state.slideIndex + 1));

  document.getElementById("mute-btn").addEventListener("click", () => {
    state.muted = !state.muted;
    audioEl.muted = state.muted;
    document.getElementById("icon-unmuted").hidden = state.muted;
    document.getElementById("icon-muted").hidden = !state.muted;
    if (!state.muted && audioEl.src) audioEl.play().catch(() => {});
  });

  document.getElementById("share-story-btn").addEventListener("click", shareCurrentStory);

  document.addEventListener("keydown", (e) => {
    if (document.getElementById("story-view").hidden) return;
    if (e.key === "ArrowDown" || e.key === "ArrowRight" || e.key === " ") {
      e.preventDefault();
      goSlide(state.slideIndex + 1);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      goSlide(state.slideIndex - 1);
    }
  });

  const stage = document.getElementById("story-view");
  let touchStartX = 0;
  stage.addEventListener("touchstart", (e) => {
    state.touchStartY = e.touches[0].clientY;
    touchStartX = e.touches[0].clientX;
  }, { passive: true });

  stage.addEventListener("touchend", (e) => {
    const dy = state.touchStartY - e.changedTouches[0].clientY;
    const dx = Math.abs(touchStartX - e.changedTouches[0].clientX);
    if (Math.abs(dy) < 40 || Math.abs(dy) < dx) return;
    if (dy > 0) goSlide(state.slideIndex + 1);
    else goSlide(state.slideIndex - 1);
  }, { passive: true });

  stage.addEventListener("wheel", (e) => {
    if (state.wheelLock || Math.abs(e.deltaY) < 30) return;
    state.wheelLock = true;
    if (e.deltaY > 0) goSlide(state.slideIndex + 1);
    else goSlide(state.slideIndex - 1);
    setTimeout(() => { state.wheelLock = false; }, 650);
  }, { passive: true });
}

function startWrapped() {
  state.slideIndex = 0;
  state.direction = "up";
  document.getElementById("landing-view").hidden = true;
  document.getElementById("story-view").hidden = false;
  wireControls();
  renderSlide();
}

function goSlide(target) {
  if (target < 0 || target >= state.slidesList.length || target === state.slideIndex) return;
  state.direction = target > state.slideIndex ? "up" : "down";
  state.slideIndex = target;
  state.quizAnswered = false;
  renderSlide();
}

function getSongsList() {
  const top = state.data?.stats?.topSongs || [];
  const all = state.data?.stats?.allSavedSongs || [];
  const merged = [...top];
  for (const s of all) {
    if (!merged.some((x) => x.trackId === s.trackId)) merged.push(s);
  }
  return merged;
}

function assignUniqueSlideTracks(slidesList) {
  const pool = getSongsList().filter((s) => s.previewUrl).map((s) => s.trackId);
  if (pool.length <= 1) return;
  const used = new Set();
  let prev = "";
  for (const slide of slidesList) {
    if (slide.track_id && pool.includes(slide.track_id) && slide.track_id !== prev && (!used.has(slide.track_id) || used.size >= pool.length)) {
      used.add(slide.track_id);
      prev = slide.track_id;
    } else {
      const next = pool.find((id) => !used.has(id) && id !== prev) || pool.find((id) => id !== prev) || pool[0];
      slide.track_id = next;
      used.add(next);
      prev = next;
    }
  }
}

function playSongById(trackId) {
  const audioEl = document.getElementById("bg-audio");
  const pillText = document.getElementById("track-pill-text");
  const eq = document.getElementById("eq-bars");
  const songs = getSongsList();
  const song = songs.find((s) => s.trackId === trackId) || songs[0];

  if (!song) {
    pillText.textContent = "AurAchieve · 2026";
    eq.classList.remove("playing");
    return;
  }

  pillText.textContent = `${song.trackName} • ${song.artistName}`;
  const src = state.audioBlobUrls.get(song.trackId) || song.previewUrl;
  if (src) {
    eq.classList.add("playing");
    if (state.currentTrackId !== song.trackId) {
      state.currentTrackId = song.trackId;
      audioEl.src = src;
      audioEl.muted = state.muted;
      audioEl.play().catch(() => {});
    }
  } else {
    eq.classList.remove("playing");
  }
}

function getMediaForEntry(entryId, fallbackRole) {
  const media = state.data?.stats?.mediaFiles || [];
  const exact = entryId ? media.filter((m) => m.entryId === entryId) : [];
  if (exact.length) return exact;
  return fallbackRole ? media.filter((m) => m.role === fallbackRole) : [];
}

function renderMediaTag(item, cls = "") {
  if (!item) return "";
  const url = state.mediaBlobUrls.get(item.fileId) || buildMediaUrl(item.fileId);
  if (!url) return "";
  if (item.kind === "video") {
    return `<video class="${cls}" src="${esc(url)}" autoplay muted loop playsinline webkit-playsinline></video>`;
  }
  return `<img class="${cls}" src="${esc(url)}" alt="2026 memory" />`;
}

function runEntranceProgress(durationMs = 1350) {
  const bottomChrome = document.getElementById("bottom-chrome");
  const track = document.querySelector(".razor-progress-track");
  const fill = document.getElementById("razor-progress-fill");

  clearTimeout(state.settleTimer);
  bottomChrome.setAttribute("data-settled", "false");
  track.classList.remove("faded");
  fill.style.transition = "none";
  fill.style.width = "0%";
  void fill.offsetWidth;
  fill.style.transition = `width ${durationMs}ms linear`;
  fill.style.width = "100%";

  state.settleTimer = setTimeout(() => {
    track.classList.add("faded");
    bottomChrome.setAttribute("data-settled", "true");
  }, durationMs);
}

function renderSlide() {
  const stats = state.data.stats;
  const idx = state.slideIndex;
  const total = state.slidesList.length;
  const slide = state.slidesList[idx];

  document.getElementById("app").setAttribute("data-slide", String(idx % SLIDE_PALETTES.length));
  document.getElementById("back-btn").disabled = idx === 0;
  document.getElementById("next-btn").hidden = idx === total - 1;

  const stage = document.getElementById("slide-stage");
  stage.className = `slide-stage ${state.direction === "up" ? "slide-enter-up" : "slide-enter-down"}`;
  stage.scrollTop = 0;

  const songs = getSongsList();
  const trackId = slide.track_id || songs[0]?.trackId || "";

  if (slide.type === "hook") {
    const name = stats.firstName || "friend";
    const headline = slide.headline?.toLowerCase().includes(name.toLowerCase())
      ? slide.headline
      : `Buckle up,\n${name}.`;
    stage.innerHTML = `
      <div class="slide1-wrap">
        <div class="acoustic-ripple"></div>
        <div class="acoustic-ripple r2"></div>
        <div class="acoustic-ripple r3"></div>
        <p class="kicker">${esc(slide.kicker || "2026 AurAchieve Wrapped")}</p>
        <h1 class="hero-display">${esc(headline).replace(/\n/g, "<br />")}</h1>
        <p class="punchline">${esc(slide.body || "")}</p>
      </div>`;
    runEntranceProgress(1200);
  } else if (slide.type === "year_overview") {
    const targetNum = stats.totalWordsWritten || stats.totalJournalEntries || 0;
    const unitLabel = stats.totalWordsWritten ? "words written across 2026" : "entries written in 2026";
    stage.innerHTML = `
      <div class="turning-wrap">
        <p class="kicker">${esc(slide.kicker || "The Full Arc")}</p>
        <h2 class="hero-display" style="font-size:clamp(28px,7.5vw,38px)">${esc(slide.headline || "Your 2026 Overview")}</h2>
        <div class="tally-reaction" id="tally-reaction">Nice</div>
        <div class="tally-num" id="tally-num" style="color:#89a8ff">0</div>
        <p class="punchline">${esc(unitLabel)} — ${esc(slide.body || "")}</p>
      </div>`;
    animateTallyCounter(targetNum);
    runEntranceProgress(1500);
  } else if (slide.type === "chapter_morph") {
    const media = getMediaForEntry(slide.entry_id, slide.mood_tone === "heavy" ? "heavy" : "first")[0];
    const matchSong = songs.find((s) => s.trackId === trackId) || songs[0];
    const targetDate = slide.date_label || stats.firstEntry?.date || "2026-01-01";
    stage.innerHTML = `
      <div class="morph-stage">
        <p class="kicker">${esc(slide.kicker || "Chapter")}</p>
        <div class="morph-media-row" id="morph-row">
          <div class="entry-cover">
            ${renderMediaTag(media, "entry-cover-media")}
            <div class="entry-cover-overlay">
              <div class="entry-cover-title">${esc(slide.headline)}</div>
              <div class="entry-cover-sub">${esc(targetDate)}</div>
            </div>
          </div>
          ${matchSong?.artworkUrl ? `<img class="song-overlap" src="${esc(matchSong.artworkUrl)}" alt="Album art" />` : ""}
        </div>
        <div class="odometer-date" id="odometer-date">2026-00-00</div>
        <p class="punchline">${esc(slide.body || "")}</p>
      </div>`;
    animateOdometer(targetDate, slide.date_label || targetDate);
    setTimeout(() => document.getElementById("morph-row")?.classList.add("morphed"), 350);
    runEntranceProgress(1450);
  } else if (slide.type === "chapter_story") {
    const media = getMediaForEntry(slide.entry_id, slide.mood_tone === "heavy" ? "heavy" : null)[0];
    stage.innerHTML = `
      <div class="turning-wrap">
        <p class="kicker">${esc(slide.kicker || "2026 Chapter")}</p>
        ${media ? `<div class="turning-media-frame">${renderMediaTag(media)}</div>` : ""}
        <h2 class="hero-display" style="font-size:clamp(28px,7.8vw,42px)">${esc(slide.headline || "")}</h2>
        <p class="punchline">${esc(slide.body || "")}</p>
      </div>`;
    runEntranceProgress(1250);
  } else if (slide.type === "vibe_quiz") {
    const actualMood = stats.dominantMood?.mood || stats.mostActiveTimeOfDay?.label || "Late Night";
    const questionText = slide.headline || (stats.dominantMood?.mood ? "Guess your #1 mood in 2026" : "Guess your peak writing hour");
    const pool = stats.dominantMood?.mood
      ? ["Focused", "Reflective", "Restless", "Grateful", "Locked In"]
      : ["Early Morning", "Afternoon", "Late Night", "Evening"];
    const distractors = pool.filter((x) => x.toLowerCase() !== actualMood.toLowerCase()).slice(0, 2);
    const options = [actualMood, ...distractors].sort((a, b) => a.localeCompare(b));

    stage.innerHTML = `
      <div>
        <p class="kicker">${esc(slide.kicker || "The Shift")}</p>
        <h2 class="hero-display" style="font-size:clamp(30px,8vw,42px)">${esc(questionText)}</h2>
        <div class="quiz-options" id="quiz-options">
          ${options.map((opt) => `
            <button type="button" class="quiz-pill" data-opt="${esc(opt)}">
              <span>${esc(opt)}</span>
              <span class="quiz-badge"></span>
            </button>`).join("")}
        </div>
        <div id="quiz-reveal" class="quiz-reveal" hidden></div>
      </div>`;

    document.querySelectorAll(".quiz-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.quizAnswered) return;
        state.quizAnswered = true;
        const chosen = btn.getAttribute("data-opt");
        const isCorrect = chosen === actualMood;
        document.querySelectorAll(".quiz-pill").forEach((b) => {
          const val = b.getAttribute("data-opt");
          if (val === actualMood) {
            b.classList.add("correct");
            b.querySelector(".quiz-badge").textContent = isCorrect ? "You got it" : "Actual #1";
          } else if (val === chosen) {
            b.classList.add("wrong");
            b.querySelector(".quiz-badge").textContent = "Not quite";
          }
        });
        const reveal = document.getElementById("quiz-reveal");
        reveal.hidden = false;
        reveal.innerHTML = `<p class="punchline">${esc(slide.body || "")}</p>`;
      });
    });
    runEntranceProgress(1100);
  } else if (slide.type === "top_list") {
    const useSongs = (!slide.items || slide.items.length === 0) && songs.length >= 2;
    const rows = useSongs
      ? songs.slice(0, 5).map((s) => ({ title: s.trackName, sub: `${s.artistName} · saved ${s.count}×`, trackId: s.trackId }))
      : (slide.items || []).slice(0, 5).map((it) => ({ title: it.title, sub: it.sub, trackId: it.track_id || trackId }));

    stage.innerHTML = `
      <div>
        <p class="kicker">${esc(slide.kicker || "How You Grew")}</p>
        <h2 class="hero-display" style="font-size:clamp(28px,7.5vw,38px)">${esc(slide.headline || "What defined 2026")}</h2>
        <div class="hairline-list">
          ${rows.map((r, i) => `
            <button type="button" class="hairline-row ${i === 0 ? "active" : ""}" data-row="${i}" data-track="${esc(r.trackId)}">
              <span class="hairline-rank">${i + 1}</span>
              <span class="hairline-main">
                <div class="hairline-title">${esc(r.title)}</div>
                <div class="hairline-sub">${esc(r.sub)}</div>
              </span>
              ${i === 0 ? `<span class="eq-bars playing"><i></i><i></i><i></i></span>` : ""}
            </button>`).join("")}
        </div>
      </div>`;

    document.querySelectorAll(".hairline-row").forEach((rowEl) => {
      rowEl.addEventListener("click", () => {
        const nextRow = Number(rowEl.getAttribute("data-row"));
        const nextTrack = rowEl.getAttribute("data-track");
        document.querySelectorAll(".hairline-row").forEach((el, j) => {
          el.classList.toggle("active", j === nextRow);
          const eqNode = el.querySelector(".eq-bars");
          if (j === nextRow && !eqNode) {
            el.insertAdjacentHTML("beforeend", `<span class="eq-bars playing"><i></i><i></i><i></i></span>`);
          } else if (j !== nextRow && eqNode) {
            eqNode.remove();
          }
        });
        if (nextTrack) playSongById(nextTrack);
      });
    });
    runEntranceProgress(1250);
  } else if (slide.type === "mosaic_zoom") {
    const happyMediaList = [];
    for (const eid of slide.entry_ids || []) {
      happyMediaList.push(...getMediaForEntry(eid, null));
    }
    if (happyMediaList.length === 0) {
      happyMediaList.push(...getMediaForEntry(null, "happy_moments"), ...getMediaForEntry(null, "general"));
    }

    const artworks = songs.map((s) => ({ kind: "art", url: s.artworkUrl })).filter((x) => x.url);
    const tileSources = [...happyMediaList.map((m) => ({ kind: m.kind, item: m })), ...artworks];

    const tiles = Array.from({ length: 24 }, (_, i) => {
      const src = tileSources.length ? tileSources[i % tileSources.length] : null;
      const delay = ((i % 6) + Math.floor(i / 6)) * 55;
      let inner = "";
      if (src?.kind === "art") inner = `<img src="${esc(src.url)}" alt="" />`;
      else if (src?.item) inner = renderMediaTag(src.item);
      return `<div class="mosaic-tile" style="animation-delay:${delay}ms">${inner}</div>`;
    }).join("");

    const heroMedia = happyMediaList[0];
    const heroArt = songs[0]?.artworkUrl;
    const heroMarkup = heroMedia
      ? renderMediaTag(heroMedia)
      : (heroArt ? `<img src="${esc(heroArt)}" alt="Top soundtrack cover" />` : "");

    stage.innerHTML = `
      <div>
        <p class="kicker">${esc(slide.kicker || "Brighter Days")}</p>
        <div class="mosaic-stage" id="mosaic-stage">
          <div class="mosaic-grid">${tiles}</div>
          ${heroMarkup ? `<div class="mosaic-hero-frame">${heroMarkup}</div>` : ""}
        </div>
        <h2 class="hero-display" style="font-size:clamp(26px,7vw,36px);margin-top:12px">${esc(slide.headline || "Moments that felt light")}</h2>
        <p class="punchline">${esc(slide.body || "")}</p>
      </div>`;

    setTimeout(() => document.getElementById("mosaic-stage")?.classList.add("zoomed"), 900);
    runEntranceProgress(1600);
  } else {
    // closing_reflection (no cheesy persona title!)
    const traits = (slide.traits || []).slice(0, 3).join("  ·  ");
    stage.innerHTML = `
      <div class="archetype-wrap">
        <div class="aura-emblem"></div>
        <p class="kicker">${esc(slide.kicker || "End of 2026")}</p>
        <h1 class="hero-display" style="font-size:clamp(30px,8vw,44px)">${esc(slide.headline || "Stronger than January.")}</h1>
        <p class="punchline">${esc(slide.body || "")}</p>
        ${slide.quote ? `<p class="punchline" style="color:#9a9a9a;font-size:13px;font-style:italic">“${esc(slide.quote)}”</p>` : ""}
        ${traits ? `<div class="traits-line">${esc(traits)}</div>` : ""}
        <button id="pin-aura-btn" type="button" class="pin-btn">Pin to My Aura Page</button>
      </div>`;
    document.getElementById("pin-aura-btn")?.addEventListener("click", pinToAuraPage);
    runEntranceProgress(1350);
  }

  playSongById(trackId);
}

function animateOdometer(targetDate, labelText) {
  const el = document.getElementById("odometer-date");
  if (!el) return;
  const parts = String(targetDate).split("-");
  const yr = Number(parts[0]) || 2026;
  const mo = Number(parts[1]) || 1;
  const dy = Number(parts[2]) || 1;
  const start = performance.now();
  const dur = 900;

  function step(now) {
    const p = Math.min((now - start) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    const curMo = Math.max(1, Math.round(1 + (mo - 1) * eased));
    const curDy = Math.max(1, Math.round(1 + (dy - 1) * eased));
    const pad = (n) => String(n).padStart(2, "0");
    el.textContent = p < 1 ? `${yr}-${pad(curMo)}-${pad(curDy)}` : (labelText || targetDate);
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function animateTallyCounter(target) {
  const numEl = document.getElementById("tally-num");
  const reactEl = document.getElementById("tally-reaction");
  if (!numEl || !reactEl) return;
  const start = performance.now();
  const dur = 1400;

  function step(now) {
    const p = Math.min((now - start) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    numEl.textContent = Math.round(target * eased).toLocaleString();

    if (p < 0.4) {
      reactEl.textContent = "Nice";
      numEl.style.color = "#89a8ff";
    } else if (p < 0.8) {
      reactEl.textContent = "Good job";
      numEl.style.color = "#ff8a7a";
    } else {
      reactEl.textContent = "Bravo";
      numEl.style.color = "#c8ff4d";
    }
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

async function pinToAuraPage() {
  if (!state.signedParams) {
    showToast("Open from your Wrapped email link to pin directly.");
    return;
  }
  try {
    const res = await fetch("/api/pin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(state.signedParams),
    });
    const data = await res.json();
    showToast(res.ok ? "Pinned to your Aura Page!" : (data.error || "Could not pin."));
  } catch {
    showToast("Failed to reach Aura Page endpoint.");
  }
}

async function shareCurrentStory() {
  // Ensure Syne & Space Grotesk Google Fonts are loaded before rendering Canvas
  await document.fonts.ready;
  await Promise.all([
    document.fonts.load('800 84px "Syne"').catch(() => {}),
    document.fonts.load('700 28px "Space Grotesk"').catch(() => {}),
    document.fonts.load('500 42px "Space Grotesk"').catch(() => {}),
  ]);

  const idx = state.slideIndex;
  const slide = state.slidesList[idx] || {};
  const palette = SLIDE_PALETTES[idx % SLIDE_PALETTES.length];
  const stats = state.data.stats;
  const songs = getSongsList();
  const song = songs.find((s) => s.trackId === slide.track_id) || songs[0];

  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext("2d");

  // Matte charcoal base + slide's exact top/bottom thermal aura palette
  ctx.fillStyle = "#141414";
  ctx.fillRect(0, 0, 1080, 1920);

  const gTop = ctx.createRadialGradient(540, 0, 40, 540, 0, 680);
  gTop.addColorStop(0, palette.a);
  gTop.addColorStop(0.5, palette.b + "66");
  gTop.addColorStop(1, "rgba(20, 20, 20, 0)");
  ctx.fillStyle = gTop;
  ctx.fillRect(0, 0, 1080, 740);

  const gBot = ctx.createRadialGradient(540, 1920, 40, 540, 1920, 680);
  gBot.addColorStop(0, palette.b);
  gBot.addColorStop(0.5, palette.a + "55");
  gBot.addColorStop(1, "rgba(20, 20, 20, 0)");
  ctx.fillStyle = gBot;
  ctx.fillRect(0, 1180, 1080, 740);

  ctx.fillStyle = "#9a9a9a";
  ctx.font = '700 28px "Space Grotesk", sans-serif';
  ctx.fillText(String(slide.kicker || "AURACHIEVE WRAPPED · 2026").toUpperCase(), 96, 260);

  ctx.fillStyle = palette.accent;
  ctx.font = '800 84px "Syne", sans-serif';
  const headlineEndY = wrapText(ctx, slide.headline || "2026", 96, 390, 888, 94);

  ctx.fillStyle = "#f3f3f3";
  ctx.font = '500 42px "Space Grotesk", sans-serif';
  const bodyEndY = wrapText(ctx, slide.body || "", 96, headlineEndY + 70, 888, 60);

  if (slide.quote) {
    ctx.fillStyle = "#b5b5b5";
    ctx.font = '500 34px "Space Grotesk", sans-serif';
    wrapText(ctx, `“${slide.quote}”`, 96, bodyEndY + 70, 888, 48);
  }

  if (Array.isArray(slide.traits) && slide.traits.length) {
    ctx.fillStyle = palette.accent;
    ctx.font = '700 32px "Space Grotesk", sans-serif';
    ctx.fillText(slide.traits.slice(0, 3).join("  ·  "), 96, 1420);
  }

  ctx.fillStyle = "#ffffff";
  ctx.font = '700 32px "Space Grotesk", sans-serif';
  ctx.fillText(`AurAchieve Wrapped 2026 · ${stats.totalJournalEntries} Chapters`, 96, 1640);
  if (song) {
    ctx.fillStyle = "#9a9a9a";
    ctx.font = '500 28px "Space Grotesk", sans-serif';
    ctx.fillText(`♪ ${song.trackName} — ${song.artistName}`, 96, 1700);
  }

  canvas.toBlob(async (blob) => {
    if (!blob) return;
    const file = new File([blob], `aurachieve-2026-slide-${idx + 1}.png`, { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "My 2026 AurAchieve Wrapped" });
        return;
      } catch {}
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aurachieve-2026-slide-${idx + 1}.png`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Saved story card with fonts!");
  });
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text).split(/\s+/).filter(Boolean);
  let line = "";
  let curY = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, curY);
      line = w;
      curY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, curY);
  return curY;
}
