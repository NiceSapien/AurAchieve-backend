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
    auraPointsEarned: 2450,
    firstEntry: { entryId: "demo_heavy", date: "2026-02-14", time: "01:42 UTC", title: "Starting Over" },
    firstSong: {
      trackId: "1571175892",
      trackName: "Beautiful Mistakes",
      artistName: "Maroon 5 & Megan Thee Stallion",
      artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/69/20/10/692010ef-8e2d-0137-b060-ff4fa420062a/21UMGIM44927.rgb.jpg/300x300bb.jpg",
      previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/28/af/66/28af66c6-a078-c347-0bfb-aeb424d71073/mzaf_6961760642750253209.plus.aac.p.m4a",
      count: 9,
    },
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
    intro_hook: {
      headline: "42 chapters lived out loud.",
      tagline: "The quiet nights, the heartbreak, and everything you built after.",
      track_id: "1571175892",
    },
    heavy_chapters: {
      headline: "February broke the routine.",
      reflection: "Walking away from what hurt wasn't neat, and those late-night entries didn't pretend it was.",
      date_label: "2026-02-14 · 01:42 UTC",
      entry_id: "demo_heavy",
      track_id: "1440857781",
    },
    turning_point: {
      headline: "Then you stopped looking back.",
      shift_story: "You poured 6,840 words into rebuilding your own rhythm instead of waiting for closure.",
      summary: "Quiet grit replaced the noise.",
      entry_id: "demo_turn",
      track_id: "1571175892",
    },
    numbers_pulse: {
      headline: "Your emotional compass",
      busiest_month_note: "October became your highest-output chapter.",
      streak_note: "11 straight days showing up for yourself.",
      time_of_day_note: "Late Night was when your sharpest truths landed.",
      vibe_quiz_insight: "Even after a brutal start, Focused led the year—you refused to stay down.",
      track_id: "1571175892",
    },
    core_obsessions: {
      headline: "How you grew in 2026",
      themes: [
        { title: "Radical Self-Respect", insight: "Stopped negotiating with habits and people that drained you.", track_id: "1571175892" },
        { title: "Shipping Before Ready", insight: "Turned overthinking into real builds.", track_id: "1440857781" },
        { title: "Stacking Small Wins", insight: "128 habit check-ins built real confidence.", track_id: "1571175892" },
        { title: "Solo Peace", insight: "Learned to enjoy quiet weekends without filling the silence.", track_id: "1571175892" },
        { title: "2AM Clarity", insight: "Your best breakthroughs happened after midnight.", track_id: "1440857781" },
      ],
      track_id: "1571175892",
    },
    happy_moments: {
      headline: "The wins that belonged only to you.",
      joy_story: "Solo late-night drives, shipping your biggest project, and laughing with friends who actually stayed.",
      entry_ids: ["demo_happy_1"],
      top_track_id: "1571175892",
      top_track_name: "Beautiful Mistakes",
      top_artist_name: "Maroon 5 & Megan Thee Stallion",
      mood_story: "Your #1 anthem whenever life started feeling light again.",
      track_id: "1571175892",
    },
    golden_quote: {
      headline: "Line of the Year",
      quote: "I don't need a new year to start over; I just need to keep the promise I made tonight.",
      date: "2026-10-18",
      context: "Written on a solo night that kicked off your best streak.",
      track_id: "1571175892",
    },
    aura_archetype: {
      title: "The Quiet Phoenix",
      description: "You took real hits early in 2026, grieved honestly, and rebuilt a life that didn't depend on anyone else's permission. Stubborn in the best way.",
      traits: ["Self-Rebuilt", "Streak Keeper", "Unbothered"],
      track_id: "1571175892",
    },
  },
};

const TOTAL_SLIDES = 7;

const state = {
  data: null,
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
      // No active session; show landing preview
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
  assignUniqueSlideTracks(wrapped);
  state.data = wrapped;

  const preloadView = document.getElementById("preload-view");
  const fillEl = document.getElementById("preload-bar-fill");
  const pctEl = document.getElementById("preload-pct");
  const readyActions = document.getElementById("preload-ready-actions");
  preloadView.hidden = false;

  const songs = getSongsList();
  const mediaFiles = wrapped.stats?.mediaFiles || [];

  const tasks = [];
  // 1. Preload every unique song previewUrl as an in-memory Blob URL
  const seenAudio = new Set();
  for (const s of songs) {
    if (s.previewUrl && !seenAudio.has(s.trackId)) {
      seenAudio.add(s.trackId);
      tasks.push(async () => {
        try {
          const r = await fetchWithTimeout(s.previewUrl, 6000);
          if (r.ok) {
            const blobUrl = URL.createObjectURL(await r.blob());
            state.audioBlobUrls.set(s.trackId, blobUrl);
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

  // 2. Preload photos & videos from Memory Lanes
  for (const m of mediaFiles.slice(0, 10)) {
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
          const r = await fetchWithTimeout(mUrl, 7000);
          if (r.ok) {
            const blobUrl = URL.createObjectURL(await r.blob());
            state.mediaBlobUrls.set(m.fileId, blobUrl);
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

  if (tasks.length === 0) {
    fillEl.style.width = "100%";
    pctEl.textContent = "100%";
  } else {
    await Promise.all(tasks.map((fn) => fn().finally(bump)));
  }

  document.getElementById("preload-title").innerHTML = "Your 2026<br />is ready.";
  document.getElementById("preload-sub").textContent = "Soundtrack & memories buffered.";
  readyActions.hidden = false;

  const enterBtn = document.getElementById("enter-wrapped-btn");
  enterBtn.onclick = () => {
    preloadView.hidden = true;
    startWrapped(wrapped);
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
  stage.addEventListener("touchstart", (e) => {
    state.touchStartY = e.touches[0].clientY;
  }, { passive: true });

  stage.addEventListener("touchend", (e) => {
    const deltaY = state.touchStartY - e.changedTouches[0].clientY;
    if (Math.abs(deltaY) < 48) return;
    if (deltaY > 0) goSlide(state.slideIndex + 1);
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

function startWrapped(wrapped) {
  state.data = wrapped;
  state.slideIndex = 0;
  state.direction = "up";
  document.getElementById("landing-view").hidden = true;
  document.getElementById("story-view").hidden = false;
  wireControls();
  renderSlide();
}

function goSlide(target) {
  if (target < 0 || target >= TOTAL_SLIDES || target === state.slideIndex) return;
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

function assignUniqueSlideTracks(wrapped) {
  const top = wrapped?.stats?.topSongs || [];
  const all = wrapped?.stats?.allSavedSongs || [];
  const merged = [...top, ...all].filter((v, i, arr) => arr.findIndex((x) => x.trackId === v.trackId) === i);
  const pool = merged.filter((s) => s.previewUrl).map((s) => s.trackId);
  if (pool.length <= 1) return;

  const slideKeys = ["intro_hook", "heavy_chapters", "turning_point", "numbers_pulse", "core_obsessions", "happy_moments", "aura_archetype"];
  const used = new Set();
  for (const key of slideKeys) {
    const slide = wrapped.slides?.[key];
    if (!slide) continue;
    if (slide.track_id && pool.includes(slide.track_id) && (!used.has(slide.track_id) || used.size >= pool.length)) {
      used.add(slide.track_id);
    } else {
      const next = pool.find((id) => !used.has(id)) || pool[used.size % pool.length];
      slide.track_id = next;
      used.add(next);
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

function getMediaForRole(entryId, role) {
  const media = state.data?.stats?.mediaFiles || [];
  const exact = entryId ? media.filter((m) => m.entryId === entryId) : [];
  if (exact.length) return exact;
  return media.filter((m) => m.role === role);
}

function renderMediaTag(item, cls = "") {
  if (!item) return "";
  const url = state.mediaBlobUrls.get(item.fileId) || buildMediaUrl(item.fileId);
  if (!url) return "";
  if (item.kind === "video") {
    return `<video class="${cls}" src="${esc(url)}" autoplay muted loop playsinline></video>`;
  }
  return `<img class="${cls}" src="${esc(url)}" alt="2026 memory" />`;
}

function runEntranceProgress(durationMs = 1400) {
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
  const { stats, slides } = state.data;
  const idx = state.slideIndex;
  document.getElementById("app").setAttribute("data-slide", String(idx));

  document.getElementById("back-btn").disabled = idx === 0;
  document.getElementById("next-btn").hidden = idx === TOTAL_SLIDES - 1;

  const stage = document.getElementById("slide-stage");
  stage.className = `slide-stage ${state.direction === "up" ? "slide-enter-up" : "slide-enter-down"}`;

  const songs = getSongsList();
  let trackId = songs[0]?.trackId || "";

  if (idx === 0) {
    // Slide 1: Personal Hook
    const name = stats.firstName || "friend";
    trackId = slides.intro_hook?.track_id || trackId;
    stage.innerHTML = `
      <div class="slide1-wrap">
        <div class="acoustic-ripple"></div>
        <div class="acoustic-ripple r2"></div>
        <div class="acoustic-ripple r3"></div>
        <p class="kicker">2026 AurAchieve Wrapped</p>
        <h1 class="hero-display">Buckle up,<br />${esc(name)}.</h1>
        <p class="punchline">${esc(slides.intro_hook?.tagline || "From the heavy nights to the wins you built.")}</p>
      </div>`;
    runEntranceProgress(1300);
  } else if (idx === 1) {
    // Slide 2: Heavy Chapters (Sad / Hard Moments + Real Photo/Video + Matching Song)
    const heavy = slides.heavy_chapters || {};
    const firstEntry = stats.firstEntry || { date: "2026-01-01", time: "22:00 UTC", title: "Heavy Night" };
    const heavyMedia = getMediaForRole(heavy.entry_id, "heavy")[0] || getMediaForRole(firstEntry.entryId, "first")[0];
    trackId = heavy.track_id || trackId;
    const matchSong = songs.find((s) => s.trackId === trackId) || songs[0];

    stage.innerHTML = `
      <div class="morph-stage">
        <p class="kicker">Chapter 01 · The Heavy Nights</p>
        <div class="morph-media-row" id="morph-row">
          <div class="entry-cover">
            ${renderMediaTag(heavyMedia, "entry-cover-media")}
            <div class="entry-cover-overlay">
              <div class="entry-cover-title">${esc(heavy.headline || firstEntry.title)}</div>
              <div class="entry-cover-sub">${esc(heavy.date_label || firstEntry.date)}</div>
            </div>
          </div>
          ${matchSong?.artworkUrl ? `<img class="song-overlap" src="${esc(matchSong.artworkUrl)}" alt="Album art" />` : ""}
        </div>
        <div class="odometer-date" id="odometer-date">2026-00-00</div>
        <p class="punchline">${esc(heavy.reflection || "You walked through the hardest part of the year without looking away.")}</p>
      </div>`;

    animateOdometer(firstEntry.date, heavy.date_label || firstEntry.time || "");
    setTimeout(() => document.getElementById("morph-row")?.classList.add("morphed"), 380);
    runEntranceProgress(1500);
  } else if (idx === 2) {
    // Slide 3: Turning Point & Kinetic Resilience Counter
    const turn = slides.turning_point || {};
    const turnMedia = getMediaForRole(turn.entry_id, "turning_point")[0];
    const targetNum = stats.totalWordsWritten || stats.totalJournalEntries || 0;
    const unitLabel = stats.totalWordsWritten ? "words you wrote to rebuild" : "entries written to keep going";
    trackId = turn.track_id || slides.vibe_arc?.track_id || trackId;

    stage.innerHTML = `
      <div class="turning-wrap">
        <p class="kicker">Chapter 02 · The Turning Point</p>
        ${turnMedia ? `<div class="turning-media-frame">${renderMediaTag(turnMedia)}</div>` : ""}
        <div class="tally-reaction" id="tally-reaction">Nice</div>
        <div class="tally-num" id="tally-num" style="color:#89a8ff">0</div>
        <p class="punchline">${esc(unitLabel)} — ${esc(turn.shift_story || slides.vibe_arc?.summary || "")}</p>
      </div>`;
    animateTallyCounter(targetNum);
    runEntranceProgress(1600);
  } else if (idx === 3) {
    // Slide 4: Interactive Vibe Quiz
    const actualMood = stats.dominantMood?.mood || stats.mostActiveTimeOfDay?.label || "Late Night";
    const questionText = stats.dominantMood?.mood
      ? "Guess your #1 mood in 2026"
      : "Guess your peak writing hour";
    const pool = stats.dominantMood?.mood
      ? ["Focused", "Reflective", "Restless", "Grateful", "Locked In"]
      : ["Early Morning", "Afternoon", "Late Night", "Evening"];
    const distractors = pool.filter((x) => x.toLowerCase() !== actualMood.toLowerCase()).slice(0, 2);
    const options = [actualMood, ...distractors].sort((a, b) => a.localeCompare(b));
    trackId = slides.numbers_pulse?.track_id || trackId;

    stage.innerHTML = `
      <div>
        <p class="kicker">Chapter 03 · The Shift</p>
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
        reveal.innerHTML = `<p class="punchline">${esc(slides.numbers_pulse?.vibe_quiz_insight || slides.vibe_arc?.summary || "")}</p>`;
      });
    });
    runEntranceProgress(1100);
  } else if (idx === 4) {
    // Slide 5: Top 5 Growths & Soundtrack Hairline List
    const useSongs = songs.length >= 2;
    const rows = useSongs
      ? songs.slice(0, 5).map((s) => ({
          title: s.trackName,
          sub: `${s.artistName} · saved ${s.count}×`,
          trackId: s.trackId,
        }))
      : (slides.core_obsessions?.themes || []).slice(0, 5).map((t) => ({
          title: t.title,
          sub: t.insight,
          trackId: t.track_id || trackId,
        }));

    trackId = slides.core_obsessions?.track_id || rows[0]?.trackId || trackId;

    stage.innerHTML = `
      <div>
        <p class="kicker">${useSongs ? "Chapter 04 · Soundtrack & Growth" : "Chapter 04 · How You Grew"}</p>
        <h2 class="hero-display" style="font-size:clamp(28px,7.5vw,38px)">${esc(useSongs ? "Your 2026 top 5 tracks" : (slides.core_obsessions?.headline || "How you grew"))}</h2>
        <div class="hairline-list" id="hairline-list">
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
    runEntranceProgress(1300);
  } else if (idx === 5) {
    // Slide 6: Happier Moments (Unrelated to Heavy Chapters) + Mosaic Zoom
    const happy = slides.happy_moments || slides.soundtrack_era || {};
    trackId = happy.track_id || happy.top_track_id || trackId;
    const happyMediaList = [];
    for (const eid of happy.entry_ids || []) {
      happyMediaList.push(...getMediaForRole(eid, "happy"));
    }
    if (happyMediaList.length === 0) {
      happyMediaList.push(...getMediaForRole(null, "general"));
    }

    const artworks = songs.map((s) => ({ kind: "art", url: s.artworkUrl })).filter((x) => x.url);
    const tileSources = [
      ...happyMediaList.map((m) => ({ kind: m.kind, item: m })),
      ...artworks,
    ];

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
        <p class="kicker">Chapter 05 · Brighter Days</p>
        <div class="mosaic-stage" id="mosaic-stage">
          <div class="mosaic-grid">${tiles}</div>
          ${heroMarkup ? `<div class="mosaic-hero-frame">${heroMarkup}</div>` : ""}
        </div>
        <h2 class="hero-display" style="font-size:clamp(26px,7vw,36px);margin-top:12px">${esc(happy.headline || "Moments that felt light")}</h2>
        <p class="punchline">${esc(happy.joy_story || happy.mood_story || "")}</p>
      </div>`;

    setTimeout(() => document.getElementById("mosaic-stage")?.classList.add("zoomed"), 950);
    runEntranceProgress(1700);
  } else {
    // Slide 7: Golden Unrelated Quote + 2026 Aura Archetype Card
    const arch = slides.aura_archetype || {};
    const quote = slides.golden_quote || {};
    trackId = arch.track_id || quote.track_id || trackId;
    const traits = (arch.traits || []).slice(0, 3).join("  ·  ");
    stage.innerHTML = `
      <div class="archetype-wrap">
        <div class="aura-emblem"></div>
        <p class="kicker">Your 2026 Aura Archetype</p>
        <h1 class="hero-display" style="font-size:clamp(30px,8vw,44px)">${esc(arch.title || "The Quiet Phoenix")}</h1>
        <p class="punchline">${esc(arch.description || "")}</p>
        ${quote.quote ? `<p class="punchline" style="color:#9a9a9a;font-size:13px;font-style:italic">“${esc(quote.quote)}”</p>` : ""}
        <div class="traits-line">${esc(traits)}</div>
        <button id="pin-aura-btn" type="button" class="pin-btn">Pin to My Aura Page</button>
      </div>`;

    document.getElementById("pin-aura-btn")?.addEventListener("click", pinToAuraPage);
    runEntranceProgress(1400);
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
  const dur = 950;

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
  const dur = 1450;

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
  const { stats, slides } = state.data;
  const arch = slides.aura_archetype || {};
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#141414";
  ctx.fillRect(0, 0, 1080, 1920);

  const gTop = ctx.createRadialGradient(540, 0, 40, 540, 0, 620);
  gTop.addColorStop(0, "rgba(91, 91, 255, 0.7)");
  gTop.addColorStop(0.5, "rgba(200, 255, 77, 0.35)");
  gTop.addColorStop(1, "rgba(20, 20, 20, 0)");
  ctx.fillStyle = gTop;
  ctx.fillRect(0, 0, 1080, 720);

  const gBot = ctx.createRadialGradient(540, 1920, 40, 540, 1920, 620);
  gBot.addColorStop(0, "rgba(200, 255, 77, 0.55)");
  gBot.addColorStop(0.5, "rgba(155, 92, 255, 0.3)");
  gBot.addColorStop(1, "rgba(20, 20, 20, 0)");
  ctx.fillStyle = gBot;
  ctx.fillRect(0, 1200, 1080, 720);

  ctx.fillStyle = "#9a9a9a";
  ctx.font = "700 28px sans-serif";
  ctx.fillText("AURACHIEVE WRAPPED · 2026", 96, 220);

  ctx.fillStyle = "#c8ff4d";
  ctx.font = "800 84px sans-serif";
  wrapText(ctx, arch.title || "2026 Aura Explorer", 96, 360, 888, 96);

  ctx.fillStyle = "#f3f3f3";
  ctx.font = "500 40px sans-serif";
  wrapText(ctx, arch.description || "", 96, 660, 888, 56);

  ctx.fillStyle = "#c8ff4d";
  ctx.font = "700 32px sans-serif";
  ctx.fillText((arch.traits || []).slice(0, 3).join("  ·  "), 96, 1060);

  ctx.fillStyle = "#ffffff";
  ctx.font = "800 52px sans-serif";
  ctx.fillText(`${stats.totalJournalEntries} Entries · ${stats.longestJournalingStreak}d Streak`, 96, 1580);
  if (stats.topSongs?.[0]) {
    ctx.fillStyle = "#9a9a9a";
    ctx.font = "600 32px sans-serif";
    ctx.fillText(`#1 Track: ${stats.topSongs[0].trackName} — ${stats.topSongs[0].artistName}`, 96, 1660);
  }

  canvas.toBlob(async (blob) => {
    if (!blob) return;
    const file = new File([blob], "aurachieve-wrapped-2026.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "My 2026 AurAchieve Wrapped" });
        return;
      } catch {}
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "aurachieve-wrapped-2026.png";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Saved 2026 Wrapped story card!");
  });
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text).split(" ");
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
}
