const CONFIG = {
  endpoint: "https://fra.cloud.appwrite.io/v1",
  projectId: "6800a2680008a268a6a3",
  databaseId: "682b4f5d001a3ccf8ada",
  wrappedCollectionId: "wrapped_2026",
};

const DEMO_DATA = {
  stats: {
    totalJournalEntries: 42,
    longestJournalingStreak: 11,
    busiestMonth: { month: "October", count: 14 },
    mostActiveTimeOfDay: { label: "Late Night (9pm-5am UTC)", count: 19 },
    totalHabitsCompleted: 128,
    auraPointsEarned: 2450,
    topSongs: [
      {
        trackId: "1571175892",
        trackName: "Beautiful Mistakes",
        artistName: "Maroon 5 & Megan Thee Stallion",
        artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/69/20/10/692010ef-8e2d-0137-b060-ff4fa420062a/21UMGIM44927.rgb.jpg/100x100bb.jpg",
        previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/28/af/66/28af66c6-a078-c347-0bfb-aeb424d71073/mzaf_6961760642750253209.plus.aac.p.m4a",
        count: 9,
      },
    ],
  },
  slides: {
    intro_hook: {
      headline: "42 nights you refused to stay quiet.",
      stat_callout: "42 entries · 128 habits · 2,450 Aura",
      tagline: "You turned late-night overthinking into actual momentum.",
      track_id: "1571175892",
    },
    numbers_pulse: {
      headline: "October was your main-character month.",
      busiest_month_note: "14 entries in October alone — something clicked and you didn't look back.",
      streak_note: "Your longest streak hit 11 straight days.",
      time_of_day_note: "Most active: Late Night — when the world finally shut up.",
      track_id: "1571175892",
    },
    core_obsessions: {
      headline: "What lived rent-free in your head",
      themes: [
        { title: "Shipping Before Ready", insight: "You stopped waiting for perfection and started pushing code.", track_id: "1571175892" },
        { title: "Protecting Your Peace", insight: "Saying no to noise became your highest-ROI habit.", track_id: "1571175892" },
        { title: "Stacking Small Wins", insight: "128 habit check-ins proved consistency beats hype.", track_id: "1571175892" },
      ],
      track_id: "1571175892",
    },
    vibe_arc: {
      headline: "Your 2026 Plot Twist",
      early_2026: "Started the year figuring out what actually mattered.",
      mid_2026: "Hit turbulence, kept showing up anyway.",
      late_2026: "Closed December calmer, sharper, and dangerously consistent.",
      summary: "Less chaos, more deliberate moves.",
      track_id: "1571175892",
    },
    soundtrack_era: {
      headline: "Your 2026 Main Character Anthem",
      top_track_id: "1571175892",
      top_track_name: "Beautiful Mistakes",
      top_artist_name: "Maroon 5 & Megan Thee Stallion",
      mood_story: "Whenever this track showed up, you were processing big transitions with surprising optimism.",
      runner_up_note: "Saved 9 times across your favorite 2026 entries.",
      track_id: "1571175892",
    },
    golden_quote: {
      headline: "Line of the Year",
      quote: "I don't need a new year to start over; I just need to keep the promise I made tonight.",
      date: "2026-10-18",
      context: "Written after a 2am reflection that kicked off your longest streak.",
      track_id: "1571175892",
    },
    aura_archetype: {
      title: "The Midnight Architect",
      description: "You do your best thinking after everyone else logs off, turning messy drafts into real breakthroughs. A little stubborn, wildly resilient, and allergic to standing still.",
      traits: ["Late-Night Builder", "Streak Keeper", "Quiet Comeback"],
      track_id: "1571175892",
    },
  },
};

const state = {
  data: null,
  slideIndex: 0,
  muted: false,
  currentTrackId: null,
};

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

window.addEventListener("DOMContentLoaded", () => {
  const { Client, Account, Databases } = window.Appwrite;
  const client = new Client().setEndpoint(CONFIG.endpoint).setProject(CONFIG.projectId);
  const account = new Account(client);
  const databases = new Databases(client);

  const authView = document.getElementById("auth-view");
  const storyView = document.getElementById("story-view");
  const authError = document.getElementById("auth-error");
  const audioEl = document.getElementById("bg-audio");
  const audioToggle = document.getElementById("audio-toggle");

  const showStory = (wrapped) => {
    state.data = wrapped;
    state.slideIndex = 0;
    authView.hidden = true;
    storyView.hidden = false;
    renderSlide();
  };

  const loadUserWrapped = async () => {
    const user = await account.get();
    const doc = await databases.getDocument(CONFIG.databaseId, CONFIG.wrappedCollectionId, user.$id);
    showStory({ stats: JSON.parse(doc.statsJson), slides: JSON.parse(doc.slidesJson) });
  };

  account.get().then(loadUserWrapped).catch(() => {});

  document.getElementById("login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    authError.hidden = true;
    try {
      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value;
      await account.createEmailPasswordSession(email, password);
      await loadUserWrapped();
    } catch (err) {
      authError.textContent = err?.message || "Could not load your 2026 Wrapped yet.";
      authError.hidden = false;
    }
  });

  document.getElementById("demo-btn").addEventListener("click", () => showStory(DEMO_DATA));

  document.getElementById("logout-btn").addEventListener("click", async () => {
    audioEl.pause();
    try { await account.deleteSession("current"); } catch {}
    storyView.hidden = true;
    authView.hidden = false;
  });

  audioToggle.addEventListener("click", () => {
    state.muted = !state.muted;
    audioEl.muted = state.muted;
    audioToggle.textContent = state.muted ? "🔇" : "🔊";
  });

  document.getElementById("prev-btn").addEventListener("click", () => {
    if (state.slideIndex > 0) {
      state.slideIndex -= 1;
      renderSlide();
    }
  });

  document.getElementById("next-btn").addEventListener("click", () => {
    if (state.slideIndex < 6) {
      state.slideIndex += 1;
      renderSlide();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (storyView.hidden) return;
    if (e.key === "ArrowRight" && state.slideIndex < 6) { state.slideIndex += 1; renderSlide(); }
    if (e.key === "ArrowLeft" && state.slideIndex > 0) { state.slideIndex -= 1; renderSlide(); }
  });
});

function updateTrackForSlide(trackId) {
  const audioEl = document.getElementById("bg-audio");
  const np = document.getElementById("now-playing");
  const songs = state.data?.stats?.topSongs || [];
  const song = songs.find((s) => s.trackId === trackId) || songs[0];

  if (!song || !song.previewUrl) {
    np.hidden = true;
    return;
  }

  np.hidden = false;
  document.getElementById("np-art").src = song.artworkUrl || "";
  document.getElementById("np-track").textContent = song.trackName;
  document.getElementById("np-artist").textContent = song.artistName;

  if (state.currentTrackId !== song.trackId) {
    state.currentTrackId = song.trackId;
    audioEl.src = song.previewUrl;
    audioEl.muted = state.muted;
    audioEl.play().catch(() => {});
  }
}

function renderSlide() {
  const { stats, slides } = state.data;
  const idx = state.slideIndex;

  const progress = document.getElementById("progress-bar");
  progress.innerHTML = Array.from({ length: 7 }, (_, i) => `<div class="progress-seg ${i <= idx ? "active" : ""}"></div>`).join("");
  document.getElementById("slide-counter").textContent = `${idx + 1} / 7`;

  const stage = document.getElementById("slide-stage");
  let trackId = "";

  if (idx === 0) {
    const s = slides.intro_hook;
    trackId = s.track_id;
    stage.innerHTML = `
      <span class="slide-kicker">01 · The Reveal</span>
      <h2 class="slide-title">${esc(s.headline)}</h2>
      <div class="stat-grid">
        <div class="stat-box"><div class="stat-val">${esc(stats.totalJournalEntries)}</div><div class="stat-lbl">2026 Entries</div></div>
        <div class="stat-box"><div class="stat-val">${esc(stats.totalHabitsCompleted)}</div><div class="stat-lbl">Habits Completed</div></div>
        <div class="stat-box"><div class="stat-val">${esc(stats.longestJournalingStreak)}d</div><div class="stat-lbl">Longest Streak</div></div>
        <div class="stat-box"><div class="stat-val">${esc(stats.auraPointsEarned)}</div><div class="stat-lbl">Aura Points</div></div>
      </div>
      <p class="slide-body">${esc(s.tagline)}</p>`;
  } else if (idx === 1) {
    const s = slides.numbers_pulse;
    trackId = s.track_id;
    stage.innerHTML = `
      <span class="slide-kicker">02 · Your Rhythm</span>
      <h2 class="slide-title">${esc(s.headline)}</h2>
      <div class="theme-card"><h3>Busiest Month: ${esc(stats.busiestMonth?.month)} (${esc(stats.busiestMonth?.count)})</h3><p>${esc(s.busiest_month_note)}</p></div>
      <div class="theme-card"><h3>Longest Streak: ${esc(stats.longestJournalingStreak)} days</h3><p>${esc(s.streak_note)}</p></div>
      <div class="theme-card"><h3>Peak Hour: ${esc(stats.mostActiveTimeOfDay?.label)}</h3><p>${esc(s.time_of_day_note)}</p></div>`;
  } else if (idx === 2) {
    const s = slides.core_obsessions;
    trackId = s.track_id;
    stage.innerHTML = `
      <span class="slide-kicker">03 · Core Obsessions</span>
      <h2 class="slide-title">${esc(s.headline)}</h2>
      ${(s.themes || []).map((t) => `<div class="theme-card"><h3>${esc(t.title)}</h3><p>${esc(t.insight)}</p></div>`).join("")}`;
  } else if (idx === 3) {
    const s = slides.vibe_arc;
    trackId = s.track_id;
    stage.innerHTML = `
      <span class="slide-kicker">04 · Vibe Arc</span>
      <h2 class="slide-title">${esc(s.headline)}</h2>
      <div class="theme-card"><h3>Early 2026</h3><p>${esc(s.early_2026)}</p></div>
      <div class="theme-card"><h3>Mid 2026</h3><p>${esc(s.mid_2026)}</p></div>
      <div class="theme-card"><h3>Late 2026</h3><p>${esc(s.late_2026)}</p></div>
      <p class="slide-body">${esc(s.summary)}</p>`;
  } else if (idx === 4) {
    const s = slides.soundtrack_era;
    trackId = s.top_track_id || s.track_id;
    stage.innerHTML = `
      <span class="slide-kicker">05 · Soundtrack Era</span>
      <h2 class="slide-title">${esc(s.headline)}</h2>
      <div class="theme-card"><h3>${esc(s.top_track_name)}</h3><p>${esc(s.top_artist_name)}</p></div>
      <p class="slide-body">${esc(s.mood_story)}</p>
      <p class="slide-body" style="color:var(--muted)">${esc(s.runner_up_note)}</p>`;
  } else if (idx === 5) {
    const s = slides.golden_quote;
    trackId = s.track_id;
    stage.innerHTML = `
      <span class="slide-kicker">06 · Golden Quote</span>
      <h2 class="slide-title">${esc(s.headline)}</h2>
      <div class="quote-card">
        <p class="quote-text">"${esc(s.quote)}"</p>
        <div class="stat-lbl">${esc(s.date)}</div>
      </div>
      <p class="slide-body">${esc(s.context)}</p>`;
  } else {
    const s = slides.aura_archetype;
    trackId = s.track_id;
    stage.innerHTML = `
      <span class="slide-kicker">07 · Your 2026 Aura Card</span>
      <div class="archetype-card">
        <h2 class="slide-title" style="color:var(--gold)">${esc(s.title)}</h2>
        <p class="slide-body" style="margin-top:10px">${esc(s.description)}</p>
        <div class="trait-row">${(s.traits || []).map((t) => `<span class="trait-pill">${esc(t)}</span>`).join("")}</div>
      </div>`;
  }

  updateTrackForSlide(trackId);
}
