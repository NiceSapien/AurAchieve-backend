const CONFIG = {
  endpoint: "https://fra.cloud.appwrite.io/v1",
  projectId: "6800a2680008a268a6a3",
  databaseId: "682b4f5d001a3ccf8ada",
  wrappedCollectionId: "wrapped_2026",
};

const TINA_TURNER_THE_BEST = {
  trackId: "697409668",
  trackName: "The Best",
  artistName: "Tina Turner",
  artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Features125/v4/91/a9/3d/91a93dd8-b591-6aab-21b7-da5669f61a9c/dj.glozlwoq.jpg/300x300bb.jpg",
  previewUrl: "/thebest.mp3",
  peakStartSec: 0,
  count: 1,
};

const JUSTIN_SONGS = [
  { trackId: "1146195725", trackName: "White Ferrari", artistName: "Frank Ocean", artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/bb/45/68/bb4568f3-68cd-619d-fbcb-4e179916545d/BlondCover-Final.jpg/300x300bb.jpg", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/b6/94/4d/b6944d5f-b66c-ef53-6fd5-8f0aaa92846c/mzaf_16355860049074950110.plus.aac.p.m4a", count: 8 },
  { trackId: "1440818666", trackName: "Ribs", artistName: "Lorde", artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/96/a5/09/96a50916-169b-724c-b722-b8c474406352/13UAAIM68691.rgb.jpg/300x300bb.jpg", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/13/8c/1a/138c1a93-5fdf-f1a3-c288-c0fd8d7c8d2f/mzaf_12940840614985303434.plus.aac.p.m4a", count: 7 },
  { trackId: "635016640", trackName: "Sweater Weather", artistName: "The Neighbourhood", artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/28/71/00/287100fb-5c31-0195-5343-e6b3625886d0/886443969834.jpg/300x300bb.jpg", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/8c/37/20/8c372047-2727-8054-9411-0e4867643dd8/mzaf_10169659262182214119.plus.aac.p.m4a", count: 6 },
  { trackId: "1217977755", trackName: "Apocalypse", artistName: "Cigarettes After Sex", artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/b3/5e/0f/b35e0fbe-2370-fc48-0f0c-977525e93bf2/720841214601_Cover.jpg/300x300bb.jpg", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/b1/43/b0/b143b0ee-863a-8f7c-3c56-a67110ef1591/mzaf_10438092015459317290.plus.aac.p.m4a", count: 5 },
  { trackId: "1806531961", trackName: "The Night We Met", artistName: "Lord Huron", artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/55/41/4a/55414a18-861a-79d1-e575-5bf8cf205dbe/886445056839_Cover.jpg/300x300bb.jpg", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/64/b4/f3/64b4f3e5-d4f9-ec10-e6af-b6c26bde9b47/mzaf_8621887946764980860.plus.aac.p.m4a", count: 5 },
  { trackId: "1776748883", trackName: "Glimpse of Us", artistName: "Joji", artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/d0/2a/43/d02a433a-3ab8-9a94-b07d-1dc599b64966/93624864387.jpg/300x300bb.jpg", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/0c/53/c2/0c53c240-300a-5ddf-fc86-3a54e1b73a78/mzaf_13555682862214742934.plus.aac.p.m4a", count: 4 },
  { trackId: "1256607810", trackName: "Motion Sickness", artistName: "Phoebe Bridgers", artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/20/4c/6e/204c6ef3-8e95-4cee-2256-202ca62aebed/60220.jpg/300x300bb.jpg", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/88/0d/3c/880d3c6d-70f6-4628-a1dc-5b07ef90421c/mzaf_7359776133976251843.plus.aac.p.m4a", count: 4 },
  { trackId: "997914096", trackName: "Space Song", artistName: "Beach House", artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/09/e0/d5/09e0d559-0682-f0f0-5e0c-3cd11e3114fd/beachhouse_depressioncherry_2400_300.jpg/300x300bb.jpg", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/41/61/14/416114cc-282e-4c76-2808-a3eb9c3f973d/mzaf_6665874998714897722.plus.aac.p.m4a", count: 4 },
  { trackId: "1494022968", trackName: "Good News", artistName: "Mac Miller", artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/23/39/38/23393826-762f-ec76-dc1e-9344f647c958/093624905981.jpg/300x300bb.jpg", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/55/80/7d/55807d1d-19d4-481c-0b36-24120ad3623b/mzaf_16364320153408868703.plus.aac.p.m4a", count: 3 },
  { trackId: "1122782281", trackName: "Sparks", artistName: "Coldplay", artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/f5/93/8c/f5938c49-964c-31d1-4b33-78b634f71fb7/190295978075.jpg/300x300bb.jpg", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/47/db/ce/47dbce82-d89c-0897-0da7-26d06ae7e2f2/mzaf_14852507599380441353.plus.aac.p.m4a", count: 3 },
  { trackId: "251499791", trackName: "505", artistName: "Arctic Monkeys", artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/82/90/14/829014ad-a301-62ab-bee6-f4cca4457411/mzi.hozudery.jpg/300x300bb.jpg", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/d1/0d/ab/d10dabc8-cceb-e718-401f-01516b009460/mzaf_13845311225859403599.plus.aac.p.m4a", count: 3 },
  { trackId: "1657869393", trackName: "Kill Bill", artistName: "SZA", artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/bd/3b/a9/bd3ba9fb-9609-144f-bcfe-ead67b5f6ab3/196589564931.jpg/300x300bb.jpg", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/45/2b/ea/452bead6-c7f5-82d4-f5f7-ec876014b4cc/mzaf_2905911853279084717.plus.aac.p.m4a", count: 3 },
  { trackId: "1658650499", trackName: "Snooze", artistName: "SZA", artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/62/93/13/6293132e-20ff-67ab-3d1f-96bb6797a6ba/196589564955.jpg/300x300bb.jpg", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/b3/9b/ca/b39bca57-2627-1aec-77af-cbf551205394/mzaf_4430383240210492712.plus.aac.p.m4a", count: 2 },
  { trackId: "1438243871", trackName: "3 Nights", artistName: "Dominic Fike", artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/2d/37/18/2d3718e9-8620-b603-d3cc-f34ce817070d/886447290170.jpg/300x300bb.jpg", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/31/28/5d/31285d79-7d42-fb6b-c4bc-3a3e0758d4a4/mzaf_357422864828218768.plus.aac.p.m4a", count: 2 },
  { trackId: "1640463908", trackName: "Delilah (pull me out of this)", artistName: "Fred again.. & Delilah Montagu", artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/b0/9c/b7/b09cb72c-cca9-5d66-bc9d-a9b5e5f86b22/5054197236389.jpg/300x300bb.jpg", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/b7/52/49/b75249d5-f30c-15bd-b6b6-2b2592a8273f/mzaf_16220054371150220513.plus.aac.p.m4a", count: 2 },
  { trackId: "1674217008", trackName: "Midnight City", artistName: "M83", artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/73/c6/ed/73c6edb3-924c-27f0-28f8-1470906d6780/cover.jpg/300x300bb.jpg", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/74/a2/d3/74a2d361-c6bb-9880-a8d1-d999833d2891/mzaf_15783493292556356203.plus.aac.p.m4a", count: 2 },
  { trackId: "1739659142", trackName: "BIRDS OF A FEATHER", artistName: "Billie Eilish", artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/92/9f/69/929f69f1-9977-3a44-d674-11f70c852d1b/24UMGIM36186.rgb.jpg/300x300bb.jpg", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/34/31/d3/3431d34e-847f-5d66-df83-0bce688d997e/mzaf_18106743962423782018.plus.aac.p.m4a", count: 2 },
  { trackId: "1022164261", trackName: "Riptide", artistName: "Vance Joy", artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/7a/1c/65/7a1c6571-34e9-bb77-32be-90c72ba003c0/075679920355.jpg/300x300bb.jpg", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/1e/de/ea/1edeea50-c0f4-9d95-f0b8-b23a1af561db/mzaf_6343110017276582270.plus.aac.p.m4a", count: 2 },
  { trackId: "1445949267", trackName: "Sunflower", artistName: "Post Malone & Swae Lee", artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/4b/30/2c/4b302cb6-7a14-5464-4e97-0577e9d0be49/18UMGIM82277.rgb.jpg/300x300bb.jpg", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/98/f0/d6/98f0d67e-f8bf-762d-cac7-1c6b3b6b35dd/mzaf_4543283896248560946.plus.aac.p.m4a", count: 2 },
  { trackId: "1440892167", trackName: "Passionfruit", artistName: "Drake", artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/18/9d/b8/189db80b-bfa8-89d1-1514-5fcb7e5cf8f4/00602557611526.rgb.jpg/300x300bb.jpg", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/3d/b7/73/3db773ac-bade-82c1-c570-4a699945d1f6/mzaf_13103071700695768982.plus.aac.p.m4a", count: 2 },
  { trackId: "1440903307", trackName: "All The Stars", artistName: "Kendrick Lamar, SZA", artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music112/v4/4d/16/55/4d165549-3d11-86dc-fcbf-be7fe0bcadfb/18UMGIM00002.rgb.jpg/300x300bb.jpg", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/ea/8b/2c/ea8b2cf4-95f2-b0b3-ffc5-10f4611bf98f/mzaf_6758805407695014001.plus.aac.p.m4a", count: 2 },
  TINA_TURNER_THE_BEST,
];

const JUSTIN_MEDIA = [
  { entryId: "j_fond_1", fileId: "j_img_dublin", kind: "image", role: "fond_before", url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/82/Darkey_Kelly%E2%80%99s_pub%2C_Dublin_2026.jpg/960px-Darkey_Kelly%E2%80%99s_pub%2C_Dublin_2026.jpg" },
  { entryId: "j_fond_2", fileId: "j_img_edinburgh", kind: "image", role: "fond_before", url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/15/Sunset_at_Edinburgh_Castle.jpg/960px-Sunset_at_Edinburgh_Castle.jpg" },
  { entryId: "j_heavy_1", fileId: "j_img_london_rain", kind: "image", role: "heavy", url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/Heavy_rain_on_the_Euston_Road_-_geograph.org.uk_-_5976167.jpg/960px-Heavy_rain_on_the_Euston_Road_-_geograph.org.uk_-_5976167.jpg" },
  { entryId: "j_turn_1", fileId: "j_img_glencoe", kind: "image", role: "shift", url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/44/Glencoe_Lochan_reflections_3_20211022.jpg/960px-Glencoe_Lochan_reflections_3_20211022.jpg" },
  { entryId: "j_grow_1", fileId: "j_img_lakedistrict", kind: "image", role: "growth", url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/38/Buttermere%2C_Derwent%2C_Lake_District%2C_England_-_49656086753.jpg/960px-Buttermere%2C_Derwent%2C_Lake_District%2C_England_-_49656086753.jpg" },
  { entryId: "j_happy_1", fileId: "j_img_cornwall", kind: "image", role: "happy", url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/Crackin_Cornish_Coast_%28208137151%29.jpeg/960px-Crackin_Cornish_Coast_%28208137151%29.jpeg" },
  { entryId: "j_happy_2", fileId: "j_img_moher", kind: "image", role: "happy", url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/13/Ireland_Cliffs_of_Moher_BW_2025-09-11_14-27-51.jpg/960px-Ireland_Cliffs_of_Moher_BW_2025-09-11_14-27-51.jpg" },
  { entryId: "j_happy_3", fileId: "j_vid_coast", kind: "video", role: "happy", url: "https://videos.pexels.com/video-files/17169505/17169505-hd_1080_1920_30fps.mp4" },
];

// 25-Slide Deeply Personal 2026 Preview for Justin (19)
const DEMO_DATA = {
  userId: "demo_justin",
  stats: {
    firstName: "Justin",
    totalJournalEntries: 54,
    totalWordsWritten: 11420,
    longestJournalingStreak: 16,
    busiestMonth: { month: "September", count: 15 },
    mostActiveTimeOfDay: { label: "Late Night", count: 29 },
    totalHabitsCompleted: 164,
    firstEntry: { entryId: "j_fond_1", date: "2026-01-11", time: "01:18 UTC", title: "Frozen Sidewalks" },
    closingSong: TINA_TURNER_THE_BEST,
    mediaFiles: JUSTIN_MEDIA,
    topSongs: JUSTIN_SONGS,
  },
  slides: {
    overview_title: "From losing Chloe at 19 to finding Callum, Oliver, Liam, and your own footing",
    closing_summary: "You outgrew what broke you and started building a life that actually fits.",
    slides: [
      { type: "hook", mood_tone: "neutral", kicker: "Put on your headphones", headline: "Buckle up,\nJustin.", body: "Fifty-four entries. Nineteen years old. Every person, town, and late night that shaped your 2026.", track_id: "1440818666" },
      { type: "year_overview", mood_tone: "shift", kicker: "2026 Overview", headline: "11,420 words lived.", body: "From driving around with Chloe in January to starting over at uni with Callum, Oliver, and Liam.", track_id: "1146195725" },
      { type: "chapter_morph", mood_tone: "fond_before", kicker: "January · Before It Broke", headline: "Parked with Chloe in the frost.", body: "Back in January, eating cold chips in your car while Chloe hijacked the aux, you genuinely thought those nights were forever.", date_label: "2026-01-11", entry_id: "j_fond_1", track_id: "635016640" },
      { type: "chapter_story", mood_tone: "fond_before", kicker: "February · Good Memories", headline: "1:30 AM at the all-night café.", body: "You wrote about how easy it was to laugh with Chloe and Alfie at that corner booth after terrible shifts.", entry_id: "j_fond_2", track_id: "1739659142" },
      { type: "chapter_story", mood_tone: "fond_before", kicker: "Early March · The High Before", headline: "Mapping out a July coast trip.", body: "Half your notes in early March were playlists and coastal stops you and Chloe swore you'd hit once exams ended.", track_id: "1217977755" },
      { type: "chapter_story", mood_tone: "heavy", kicker: "April · The Crack", headline: "When Chloe's texts turned polite.", body: "For two weeks you kept rereading old threads with Alfie at 2am, trying to guess the exact night Chloe checked out.", track_id: "1806531961" },
      { type: "chapter_story", mood_tone: "heavy", kicker: "April 19 · The Breakup", headline: "Walking home alone in the rain.", body: "After Chloe ended it outside the train station, you wrote 900 words just so the quiet in your room wouldn't swallow you.", entry_id: "j_heavy_1", track_id: "1776748883" },
      { type: "chapter_story", mood_tone: "heavy", kicker: "May · Turning 19", headline: "A birthday only Charlotte remembered right.", body: "Turning nineteen weeks after Chloe left felt hollow—your sister Charlotte turning up with a supermarket cake was the one bright spot.", track_id: "1256607810" },
      { type: "chapter_story", mood_tone: "heavy", kicker: "June · The Comparison Trap", headline: "Watching Alfie and old classmates move on.", body: "Half your feed was summer jobs and interrailing trips while you felt stuck at home refreshing shifts at noon.", track_id: "997914096" },
      { type: "chapter_story", mood_tone: "heavy", kicker: "July · Running on Empty", headline: "Three nights staring at the ceiling.", body: "You finally told Charlotte on July 14 that you weren't fine—and stopping the act was the first real breath you took.", track_id: "1494022968" },
      { type: "chapter_story", mood_tone: "shift", kicker: "August · Packing Up", headline: "Saying goodbye to Alfie at the coach stop.", body: "Two suitcases, a half-taped box of books, and Alfie pulling you into a hug before you left for a city where nobody knew you.", track_id: "1122782281" },
      { type: "chapter_story", mood_tone: "shift", kicker: "September · New Campus", headline: "Paths where nobody knew about April.", body: "Nobody in this new city knew who Chloe was or how bad spring felt. For the first time, you got to start fresh.", entry_id: "j_turn_1", track_id: "251499791" },
      { type: "chapter_story", mood_tone: "shift", kicker: "September 18 · 6AM Track", headline: "Mr. Davies's 6AM rule.", body: "You dragged yourself onto the running track before sunrise with Liam just to prove you could keep one small promise.", track_id: "1657869393" },
      { type: "chapter_story", mood_tone: "growth", kicker: "October · Building Again", headline: "Four straight nights shipping with Freya.", body: "Over cheap coffee with your lab partner Freya, you finished the project you'd abandoned back in May.", entry_id: "j_grow_1", track_id: "1658650499" },
      { type: "chapter_story", mood_tone: "growth", kicker: "October · Boundary Check", headline: "You didn't text Chloe back at midnight.", body: "When Chloe's name lit up your lock screen six months later, you read it, locked your phone, and went back to sleep.", track_id: "1438243871" },
      { type: "chapter_story", mood_tone: "growth", kicker: "October · Finding Your Crew", headline: "Tuesdays with Callum, Oliver, and Liam.", body: "What started as cramming maths with Callum, Oliver, and Liam turned into the weekly routine that kept you grounded.", track_id: "1640463908" },
      { type: "chapter_story", mood_tone: "growth", kicker: "November · Real Confidence", headline: "Pitching in Dr. Gallagher's seminar.", body: "You presented your build in front of forty people—voice shaking for the first thirty seconds, steady by the end.", track_id: "1674217008" },
      { type: "top_list", mood_tone: "growth", kicker: "Your 2026 Rotation", headline: "Top 5 tracks that carried you", items: [], track_id: "1146195725" },
      { type: "chapter_story", mood_tone: "happy", kicker: "November · Pure Joy", headline: "Screaming lyrics next to Callum and Oliver.", body: "Zero thoughts about spring—just lungs out in a packed crowd with Callum, Oliver, and Freya under stage lights.", entry_id: "j_happy_2", track_id: "1022164261" },
      { type: "chapter_story", mood_tone: "happy", kicker: "November · Spontaneous Drive", headline: "Liam's battered Corsa to Cornwall.", body: "Skipping a Sunday study block with Liam and Callum just to watch the sky turn orange over the Atlantic.", entry_id: "j_happy_1", track_id: "1445949267" },
      { type: "chapter_story", mood_tone: "happy", kicker: "November 28 · Golden Hour", headline: "Sunset on the cliffs with the whole crew.", body: "You wrote: 'Watching Oliver argue about music while Freya and Alfie laughed on FaceTime—I'm not wishing for another month.'", entry_id: "j_happy_3", track_id: "1440892167" },
      { type: "mosaic_zoom", mood_tone: "happy", kicker: "The Brighter Half", headline: "Proof that life got light again.", body: "Every campus walk, cliffside drive with Callum and Oliver, and song that made the second half of 2026 yours.", entry_ids: ["j_happy_1", "j_happy_2", "j_happy_3"], track_id: "1440903307" },
      { type: "chapter_story", mood_tone: "happy", kicker: "December · Line of the Year", headline: "“I stopped asking why Chloe left and started noticing who showed up.”", body: "Written after Sunday roast with Charlotte and Alfie—finally at peace with being 19 and unfinished.", track_id: "1146195725" },
      { type: "toast_2027", mood_tone: "happy", kicker: "AurAchieve Wrapped 2026", headline: "Here's to 2027.", body: "Write On.", track_id: TINA_TURNER_THE_BEST.trackId },
      {
        type: "closing_reflection",
        mood_tone: "happy",
        kicker: "What 2026 Taught You",
        headline: "Simply the best ahead.",
        body: "Nineteen wasn't supposed to be neat—it showed you who stays.",
        traits: [
          "The good nights with Chloe before April were still real.",
          "People like Charlotte and Alfie carry you further than pride ever will.",
          "New cities give you space to meet your Callum, Oliver, and Liam.",
          "Keeping promises at 6AM beats waiting to feel motivated.",
        ],
        track_id: TINA_TURNER_THE_BEST.trackId,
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
  slideMediaMap: new Map(),
  mosaicMediaMap: new Map(),
  signedParams: null,
  slideIndex: 0,
  direction: "up",
  muted: false,
  currentTrackId: null,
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

// Supports dynamic slides[] (5-25) and legacy docs, stripping vibe_quiz and ensuring toast_2027 + Tina Turner finale
function normalizeSlidesPayload(raw) {
  let list = [];
  if (Array.isArray(raw?.slides?.slides) && raw.slides.slides.length > 0) {
    list = raw.slides.slides.filter((s) => s && s.type !== "vibe_quiz");
  } else {
    const s = raw?.slides || {};
    const stats = raw?.stats || {};
    list.push({
      type: "hook",
      mood_tone: "neutral",
      kicker: "Put on your headphones",
      headline: `Buckle up, ${stats.firstName || "friend"}.`,
      body: s.intro_hook?.tagline || "From heavy nights to brighter days.",
      track_id: s.intro_hook?.track_id || "",
    });
    list.push({
      type: "year_overview",
      mood_tone: "shift",
      kicker: "The Full Year",
      headline: `${(stats.totalWordsWritten || stats.totalJournalEntries || 0).toLocaleString()} words lived`,
      body: s.turning_point?.shift_story || s.vibe_arc?.summary || "",
      track_id: s.turning_point?.track_id || "",
    });
    if (s.heavy_chapters) {
      list.push({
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
    if (s.core_obsessions?.themes?.length) {
      list.push({
        type: "top_list",
        mood_tone: "growth",
        kicker: "How You Grew",
        headline: s.core_obsessions.headline || "What defined 2026",
        items: s.core_obsessions.themes.map((t) => ({ title: t.title, sub: t.insight, track_id: t.track_id })),
        track_id: s.core_obsessions.track_id || "",
      });
    }
    if (s.happy_moments) {
      list.push({
        type: "mosaic_zoom",
        mood_tone: "happy",
        kicker: "Brighter Days",
        headline: s.happy_moments.headline,
        body: s.happy_moments.joy_story,
        entry_ids: s.happy_moments.entry_ids,
        track_id: s.happy_moments.track_id,
      });
    }
    list.push({
      type: "closing_reflection",
      mood_tone: "happy",
      kicker: "What 2026 Taught You",
      headline: s.golden_quote?.headline || "Take these lessons forward.",
      body: s.aura_archetype?.description || "",
      quote: s.golden_quote?.quote || "",
      traits: s.aura_archetype?.traits || [],
      track_id: TINA_TURNER_THE_BEST.trackId,
    });
  }

  // Ensure toast_2027 is always the second-to-last slide playing Tina Turner's "The Best"
  const toastIdx = list.findIndex((s) => s.type === "toast_2027");
  const closingIdx = list.findIndex((s) => s.type === "closing_reflection");
  if (toastIdx < 0) {
    const toast = {
      type: "toast_2027",
      mood_tone: "happy",
      kicker: "AurAchieve Wrapped 2026",
      headline: "Here's to 2027.",
      body: "Write On.",
      track_id: TINA_TURNER_THE_BEST.trackId,
    };
    if (closingIdx >= 0) list.splice(closingIdx, 0, toast);
    else list.push(toast);
  } else {
    list[toastIdx].track_id = TINA_TURNER_THE_BEST.trackId;
  }
  return list.slice(0, 25);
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

function resolveMediaSrc(item) {
  if (!item) return "";
  if (item.url && item.url.startsWith("https://")) return item.url;
  if (!state.signedParams || !item.fileId) return "";
  const { u, t } = state.signedParams;
  return `/api/media?u=${encodeURIComponent(u)}&t=${encodeURIComponent(t)}&f=${encodeURIComponent(item.fileId)}`;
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
  assignCappedSlideMedia(state.slidesList, wrapped.stats?.mediaFiles || []);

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

  // Preload every unique song audio preview (including Tina Turner "The Best") & artwork
  const seenAudio = new Set();
  for (const s of songs) {
    if (s.previewUrl && !seenAudio.has(s.trackId)) {
      seenAudio.add(s.trackId);
      tasks.push(async () => {
        try {
          const timeout = s.trackId === TINA_TURNER_THE_BEST.trackId ? 18000 : 7000;
          const r = await fetchWithTimeout(s.previewUrl, timeout);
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

  // Preload photos & videos used in the Wrapped
  const seenMedia = new Set();
  for (const m of mediaFiles.slice(0, 14)) {
    const mUrl = resolveMediaSrc(m);
    if (!mUrl || seenMedia.has(m.fileId)) continue;
    seenMedia.add(m.fileId);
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

  const storyView = document.getElementById("story-view");
  const slideStage = document.getElementById("slide-stage");
  slideStage.addEventListener("scroll", () => updateScrollReveals(slideStage), { passive: true });

  let touchStartX = 0;
  storyView.addEventListener("touchstart", (e) => {
    state.touchStartY = e.touches[0].clientY;
    touchStartX = e.touches[0].clientX;
  }, { passive: true });

  storyView.addEventListener("touchend", (e) => {
    const dy = state.touchStartY - e.changedTouches[0].clientY;
    const dx = Math.abs(touchStartX - e.changedTouches[0].clientX);
    if (Math.abs(dy) < 40 || Math.abs(dy) < dx) return;
    const atTop = slideStage.scrollTop <= 4;
    const atBottom = slideStage.scrollTop + slideStage.clientHeight >= slideStage.scrollHeight - 4;
    if (dy > 0 && atBottom) goSlide(state.slideIndex + 1);
    else if (dy < 0 && atTop) goSlide(state.slideIndex - 1);
  }, { passive: true });

  storyView.addEventListener("wheel", (e) => {
    if (state.wheelLock || Math.abs(e.deltaY) < 30) return;
    const atTop = slideStage.scrollTop <= 4;
    const atBottom = slideStage.scrollTop + slideStage.clientHeight >= slideStage.scrollHeight - 4;
    if ((e.deltaY > 0 && !atBottom) || (e.deltaY < 0 && !atTop)) return;
    state.wheelLock = true;
    if (e.deltaY > 0) goSlide(state.slideIndex + 1);
    else goSlide(state.slideIndex - 1);
    setTimeout(() => { state.wheelLock = false; }, 650);
  }, { passive: true });
}

function updateScrollReveals(stage) {
  if (!stage) return;
  const rect = stage.getBoundingClientRect();
  const hasOverflow = stage.scrollHeight > stage.clientHeight + 8;
  stage.querySelectorAll(".scroll-reveal").forEach((el) => {
    if (!hasOverflow) {
      el.setAttribute("data-pos", "in");
      return;
    }
    const r = el.getBoundingClientRect();
    if (r.bottom < rect.top + 10) el.setAttribute("data-pos", "above");
    else if (r.top > rect.bottom - 10) el.setAttribute("data-pos", "below");
    else el.setAttribute("data-pos", "in");
  });
}

function animateSlideParts(stage) {
  if (!stage || stage.querySelector(".toast-2027-stage")) return;
  const parts = stage.querySelectorAll(
    ".headphones-cue, .kicker, .turning-media-frame, .morph-media-row, .odometer-date, .hero-display, .tally-reaction, .tally-num, .punchline, .hairline-row, .mosaic-stage, .lesson-item",
  );
  parts.forEach((el, i) => {
    el.classList.add("scroll-reveal");
    el.setAttribute("data-pos", "in");
    el.classList.add("slide-part-enter");
    el.style.setProperty("--part-delay", `${Math.min(i * 55, 385)}ms`);
    el.addEventListener("animationend", () => {
      el.classList.remove("slide-part-enter");
      updateScrollReveals(stage);
    }, { once: true });
  });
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
  const dir = target > state.slideIndex ? "up" : "down";
  state.direction = dir;
  state.slideIndex = target;

  clearTimeout(state._navTimer);
  const stage = document.getElementById("slide-stage");
  if (stage && stage.innerHTML) {
    stage.classList.remove("slide-enter-up", "slide-enter-down", "slide-enter-smooth");
    stage.classList.add(dir === "up" ? "slide-leave-up" : "slide-leave-down");
    state._navTimer = setTimeout(() => renderSlide(), 190);
  } else {
    renderSlide();
  }
}

function getSongsList() {
  const top = state.data?.stats?.topSongs || [];
  const all = state.data?.stats?.allSavedSongs || [];
  const first = state.data?.stats?.firstSong ? [state.data.stats.firstSong] : [];
  const merged = [TINA_TURNER_THE_BEST];
  for (const s of [...top, ...all, ...first]) {
    if (s && s.trackId !== TINA_TURNER_THE_BEST.trackId && !merged.some((x) => x.trackId === s.trackId)) {
      merged.push(s);
    }
  }
  return merged;
}

function assignUniqueSlideTracks(slidesList) {
  const pool = getSongsList().filter((s) => s.previewUrl && s.trackId !== TINA_TURNER_THE_BEST.trackId).map((s) => s.trackId);
  if (pool.length <= 1) return;

  const entrySongs = state.data?.stats?.entrySongs || {};
  const poolSet = new Set(pool);
  const usageCount = new Map(pool.map((id) => [id, 0]));
  const bumpUse = (id) => usageCount.set(id, (usageCount.get(id) || 0) + 1);
  const locked = new Array(slidesList.length).fill(false);

  // Pass 1: Lock entry-backed slides to their own entry's song(s) before general slides pick tracks
  for (let i = 0; i < slidesList.length; i += 1) {
    const slide = slidesList[i];
    if (slide.type === "toast_2027" || slide.type === "closing_reflection") {
      slide.track_id = TINA_TURNER_THE_BEST.trackId;
      locked[i] = true;
      continue;
    }

    const eids = [slide.entry_id, ...(Array.isArray(slide.entry_ids) ? slide.entry_ids : [])].filter(Boolean);
    const entryCandidates = [];
    for (const eid of eids) {
      for (const tid of entrySongs[eid] || []) {
        if (poolSet.has(tid) && !entryCandidates.includes(tid)) entryCandidates.push(tid);
      }
    }

    if (entryCandidates.length > 0) {
      const keepExisting = slide.track_id && entryCandidates.includes(slide.track_id)
        && ((usageCount.get(slide.track_id) || 0) === 0 || entryCandidates.every((c) => (usageCount.get(c) || 0) > 0));
      const chosen = keepExisting
        ? slide.track_id
        : (entryCandidates.find((c) => (usageCount.get(c) || 0) === 0) || entryCandidates[0]);
      slide.track_id = chosen;
      bumpUse(chosen);
      locked[i] = true;
    } else if (eids.length > 0 && slide.track_id && poolSet.has(slide.track_id) && (usageCount.get(slide.track_id) || 0) === 0) {
      bumpUse(slide.track_id);
      locked[i] = true;
    }
  }

  // Pass 2: Assign remaining slides balancing usage and avoiding adjacent repeats
  for (let i = 0; i < slidesList.length; i += 1) {
    if (locked[i]) continue;
    const slide = slidesList[i];
    const prev = i > 0 ? slidesList[i - 1].track_id : "";
    const nextLocked = i + 1 < slidesList.length && locked[i + 1] ? slidesList[i + 1].track_id : "";
    const distinctNeighbor = (id) => id !== prev && id !== nextLocked;
    const req = slide.track_id;

    if (req && poolSet.has(req) && distinctNeighbor(req) && (usageCount.get(req) || 0) === 0) {
      bumpUse(req);
    } else {
      const next = [...pool]
        .filter((id) => distinctNeighbor(id))
        .sort((a, b) => {
          const diff = (usageCount.get(a) || 0) - (usageCount.get(b) || 0);
          if (diff !== 0) return diff;
          if (req) {
            if (a === req && b !== req) return -1;
            if (b === req && a !== req) return 1;
          }
          return 0;
        })[0]
        || pool.find((id) => id !== prev)
        || pool[0];
      slide.track_id = next;
      bumpUse(next);
    }
  }
}

function assignCappedSlideMedia(slidesList, mediaFiles) {
  state.slideMediaMap.clear();
  state.mosaicMediaMap.clear();
  if (!Array.isArray(mediaFiles) || mediaFiles.length === 0) return;

  const MAX_USES = 2;
  const useCount = new Map();
  const canUse = (fileId) => (useCount.get(fileId) || 0) < MAX_USES;
  const markUsed = (fileId) => useCount.set(fileId, (useCount.get(fileId) || 0) + 1);

  slidesList.forEach((slide, idx) => {
    if (slide.type === "mosaic_zoom" || !slide.entry_id) return;
    const match = mediaFiles.find((m) => m.entryId === slide.entry_id && canUse(m.fileId));
    if (match) {
      state.slideMediaMap.set(idx, match);
      markUsed(match.fileId);
    }
  });

  slidesList.forEach((slide, idx) => {
    if (slide.type !== "mosaic_zoom") return;
    const picked = [];
    const seenIds = new Set();
    const preferredIds = Array.isArray(slide.entry_ids) ? slide.entry_ids : [];

    for (const eid of preferredIds) {
      for (const m of mediaFiles.filter((x) => x.entryId === eid)) {
        if (!seenIds.has(m.fileId) && canUse(m.fileId)) {
          seenIds.add(m.fileId);
          picked.push(m);
          markUsed(m.fileId);
        }
      }
    }
    for (const m of mediaFiles) {
      if (picked.length >= 12) break;
      if (m.role === "heavy") continue;
      if (!seenIds.has(m.fileId) && canUse(m.fileId)) {
        seenIds.add(m.fileId);
        picked.push(m);
        markUsed(m.fileId);
      }
    }
    state.mosaicMediaMap.set(idx, picked);
  });
}

function clearSlideTimers() {
  clearTimeout(state.settleTimer);
  clearTimeout(state._autoAdvanceTimer);
  clearTimeout(state._navTimer);
  if (Array.isArray(state._toastTimers)) {
    state._toastTimers.forEach((id) => clearTimeout(id));
  }
  state._toastTimers = [];
  cancelAnimationFrame(state._fallbackRaf);
  const spotlight = document.getElementById("toast-spotlight");
  if (spotlight) spotlight.classList.remove("lit");
  const audioEl = document.getElementById("bg-audio");
  if (audioEl) {
    audioEl.ontimeupdate = null;
    audioEl.onended = null;
  }
}

function playSongById(trackId, { shouldLoop = false, onEnded } = {}) {
  const audioEl = document.getElementById("bg-audio");
  const pillText = document.getElementById("track-pill-text");
  const eq = document.getElementById("eq-bars");
  const fill = document.getElementById("razor-progress-fill");
  const track = document.querySelector(".razor-progress-track");
  const songs = getSongsList();
  const song = songs.find((s) => s.trackId === trackId) || songs[0];

  audioEl.loop = Boolean(shouldLoop);
  track.classList.remove("faded");

  if (!song) {
    pillText.textContent = "AurAchieve · 2026";
    eq.classList.remove("playing");
    return false;
  }

  pillText.textContent = `${song.trackName} • ${song.artistName}`;
  const src = state.audioBlobUrls.get(song.trackId) || song.previewUrl;
  if (!src) {
    eq.classList.remove("playing");
    return false;
  }

  eq.classList.add("playing");
  audioEl.ontimeupdate = () => {
    if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
      const pct = Math.min(100, (audioEl.currentTime / audioEl.duration) * 100);
      fill.style.transition = "width 0.2s linear";
      fill.style.width = `${pct}%`;
    }
  };
  audioEl.onended = () => {
    fill.style.width = "100%";
    if (typeof onEnded === "function") {
      onEnded();
    } else {
      eq.classList.remove("playing");
    }
  };

  if (state.currentTrackId !== song.trackId) {
    state.currentTrackId = song.trackId;
    fill.style.transition = "none";
    fill.style.width = "0%";
    audioEl.src = src;
    audioEl.muted = state.muted;
    const startSec = Number(song.peakStartSec) || 0;
    if (startSec > 0) {
      const applySeek = () => {
        if (Number.isFinite(audioEl.duration) && audioEl.duration > startSec + 5) {
          try { audioEl.currentTime = startSec; } catch {}
        }
      };
      if (audioEl.readyState >= 1) applySeek();
      else audioEl.addEventListener("loadedmetadata", applySeek, { once: true });
    }
    audioEl.play().catch(() => {});
  }
  return true;
}

function renderMediaTag(item, cls = "") {
  if (!item) return "";
  const url = state.mediaBlobUrls.get(item.fileId) || resolveMediaSrc(item);
  if (!url) return "";
  if (item.kind === "video") {
    return `<video class="${cls}" src="${esc(url)}" autoplay muted loop playsinline webkit-playsinline></video>`;
  }
  return `<img class="${cls}" src="${esc(url)}" alt="2026 memory" />`;
}

function runEntranceProgress(settleMs = 1350, fallbackAdvanceMs = 0, onAdvance = null) {
  const bottomChrome = document.getElementById("bottom-chrome");
  const fill = document.getElementById("razor-progress-fill");
  const track = document.querySelector(".razor-progress-track");

  clearTimeout(state.settleTimer);
  bottomChrome.setAttribute("data-settled", "false");
  track.classList.remove("faded");

  state.settleTimer = setTimeout(() => {
    bottomChrome.setAttribute("data-settled", "true");
  }, settleMs);

  if (fallbackAdvanceMs > 0 && typeof onAdvance === "function") {
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / fallbackAdvanceMs);
      fill.style.transition = "none";
      fill.style.width = `${p * 100}%`;
      if (p < 1) {
        state._fallbackRaf = requestAnimationFrame(tick);
      } else {
        onAdvance();
      }
    };
    state._fallbackRaf = requestAnimationFrame(tick);
  }
}

function renderSlide() {
  clearSlideTimers();
  const stats = state.data.stats;
  const idx = state.slideIndex;
  const total = state.slidesList.length;
  const slide = state.slidesList[idx];

  const appEl = document.getElementById("app");
  appEl.setAttribute(
    "data-slide",
    slide.type === "toast_2027" ? "toast-dark" : String(idx % SLIDE_PALETTES.length),
  );
  document.getElementById("back-btn").disabled = idx === 0;
  document.getElementById("next-btn").hidden = idx === total - 1;

  const stage = document.getElementById("slide-stage");
  stage.className = "slide-stage";
  void stage.offsetWidth;
  const enterCls = slide.type === "closing_reflection" && state.direction === "up"
    ? "slide-enter-smooth"
    : (state.direction === "up" ? "slide-enter-up" : "slide-enter-down");
  stage.className = `slide-stage ${enterCls}`;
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
        <div class="headphones-cue">🎧 Put on your headphones</div>
        <h1 class="hero-display">${esc(headline).replace(/\n/g, "<br />")}</h1>
        <p class="punchline">${esc(slide.body || "")}</p>
      </div>`;
    runEntranceProgress(1300);
  } else if (slide.type === "year_overview") {
    const targetNum = stats.totalWordsWritten || stats.totalJournalEntries || 0;
    const unitLabel = stats.totalWordsWritten ? "words written across 2026" : "entries written in 2026";
    stage.innerHTML = `
      <div class="turning-wrap">
        <p class="kicker">${esc(slide.kicker || "2026 Overview")}</p>
        <h2 class="hero-display" style="font-size:clamp(28px,7.5vw,38px)">${esc(slide.headline || "Your 2026 Overview")}</h2>
        <div class="tally-reaction" id="tally-reaction">Nice</div>
        <div class="tally-num" id="tally-num" style="color:#89a8ff">0</div>
        <p class="punchline">${esc(unitLabel)} — ${esc(slide.body || "")}</p>
      </div>`;
    animateTallyCounter(targetNum);
    runEntranceProgress(1500);
  } else if (slide.type === "chapter_morph") {
    const media = state.slideMediaMap.get(idx) || null;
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
    const media = state.slideMediaMap.get(idx) || null;
    stage.innerHTML = `
      <div class="turning-wrap">
        <p class="kicker">${esc(slide.kicker || "2026 Chapter")}</p>
        ${media ? `<div class="turning-media-frame">${renderMediaTag(media)}</div>` : ""}
        <h2 class="hero-display" style="font-size:clamp(28px,7.8vw,42px)">${esc(slide.headline || "")}</h2>
        <p class="punchline">${esc(slide.body || "")}</p>
      </div>`;
    runEntranceProgress(1250);
  } else if (slide.type === "top_list") {
    const useSongs = (!slide.items || slide.items.length === 0) && songs.length >= 2;
    const rows = useSongs
      ? songs.filter((s) => s.trackId !== TINA_TURNER_THE_BEST.trackId).slice(0, 5).map((s) => ({
          title: s.trackName,
          sub: `${s.artistName} · saved ${s.count}×`,
          trackId: s.trackId,
        }))
      : (slide.items || []).slice(0, 5).map((it) => ({ title: it.title, sub: it.sub, trackId: it.track_id || trackId }));

    stage.innerHTML = `
      <div>
        <p class="kicker">${esc(slide.kicker || "2026 Soundtrack")}</p>
        <h2 class="hero-display" style="font-size:clamp(28px,7.5vw,38px)">${esc(slide.headline || "What carried you")}</h2>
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
    const happyMediaList = state.mosaicMediaMap.get(idx) || [];
    const artworks = songs
      .filter((s) => s.trackId !== TINA_TURNER_THE_BEST.trackId && s.artworkUrl)
      .map((s) => ({ kind: "art", url: s.artworkUrl }));
    const tileSources = [...happyMediaList.map((m) => ({ kind: m.kind, item: m })), ...artworks];
    const hasVisualMosaic = tileSources.length >= 2;

    const tiles = hasVisualMosaic
      ? tileSources.slice(0, 24).map((src, i) => {
          const delay = ((i % 6) + Math.floor(i / 6)) * 55;
          const inner = src.kind === "art" ? `<img src="${esc(src.url)}" alt="" />` : renderMediaTag(src.item);
          return `<div class="mosaic-tile" style="animation-delay:${delay}ms">${inner}</div>`;
        }).join("")
      : "";

    const heroMedia = happyMediaList[0];
    const heroArt = artworks[0]?.url;
    const heroMarkup = heroMedia
      ? renderMediaTag(heroMedia)
      : (heroArt ? `<img src="${esc(heroArt)}" alt="Top soundtrack cover" />` : "");

    stage.innerHTML = `
      <div>
        <p class="kicker">${esc(slide.kicker || "Brighter Days")}</p>
        ${hasVisualMosaic ? `
          <div class="mosaic-stage" id="mosaic-stage">
            <div class="mosaic-grid">${tiles}</div>
            ${heroMarkup ? `<div class="mosaic-hero-frame">${heroMarkup}</div>` : ""}
          </div>` : (heroMarkup ? `<div class="turning-media-frame" style="margin-bottom:14px">${heroMarkup}</div>` : "")}
        <h2 class="hero-display" style="font-size:clamp(26px,7vw,36px);margin-top:12px">${esc(slide.headline || "Moments that felt light")}</h2>
        <p class="punchline">${esc(slide.body || "")}</p>
      </div>`;

    if (hasVisualMosaic) {
      setTimeout(() => document.getElementById("mosaic-stage")?.classList.add("zoomed"), 900);
    }
    runEntranceProgress(1600);
  } else if (slide.type === "toast_2027") {
    // Second-to-last slide: fade dark -> top spotlight + "This was 2026." -> back to normal ->
    // "Here's to 2027." -> longer "Write On." -> 4s hold on "This was 2026 in [Name]'s life." -> smooth final transition
    const name = stats.firstName || "friend";
    const spotlight = document.getElementById("toast-spotlight");
    stage.innerHTML = `
      <div class="toast-2027-stage" id="toast-2027-stage">
        <div class="toast-phrase p0">This was 2026.</div>
        <div class="toast-phrase p1">${esc(slide.headline || "Here's to 2027.")}</div>
        <div class="toast-phrase p2">${esc(slide.body || "Write On.")}</div>
        <div class="toast-phrase p3">
          <span>This was 2026 in ${esc(name)}'s life.</span>
          <span class="toast-brand-sub">AurAchieve Wrapped 2026</span>
        </div>
      </div>`;

    state._toastTimers = [
      setTimeout(() => spotlight?.classList.add("lit"), 750),
      setTimeout(() => {
        spotlight?.classList.remove("lit");
        appEl.setAttribute("data-slide", "toast");
      }, 3750),
    ];

    runEntranceProgress(11300, 15300, () => {
      document.getElementById("toast-2027-stage")?.classList.add("exiting");
      state._autoAdvanceTimer = setTimeout(() => goSlide(idx + 1), 750);
    });
    playSongById(TINA_TURNER_THE_BEST.trackId, { shouldLoop: false });
    return;
  } else {
    // Final slide: What 2026 Taught You (continues Tina Turner "The Best", then goes silent at end)
    const lessons = Array.isArray(slide.traits) ? slide.traits.slice(0, 4) : [];
    stage.innerHTML = `
      <div class="archetype-wrap">
        <p class="kicker">${esc(slide.kicker || "What 2026 Taught You")}</p>
        <h1 class="hero-display" style="font-size:clamp(28px,7.8vw,40px)">${esc(slide.headline || "Take these into 2027.")}</h1>
        <p class="punchline">${esc(slide.body || "")}</p>
        ${lessons.length ? `
          <div class="lessons-list">
            ${lessons.map((l, i) => `<div class="lesson-item"><span class="lesson-num">0${i + 1}</span><span>${esc(l)}</span></div>`).join("")}
          </div>` : ""}
      </div>`;
    animateSlideParts(stage);
    runEntranceProgress(1400);
    playSongById(TINA_TURNER_THE_BEST.trackId, { shouldLoop: false });
    return;
  }

  animateSlideParts(stage);
  const hasAudio = playSongById(trackId, {
    shouldLoop: false,
    onEnded: () => goSlide(idx + 1),
  });
  if (!hasAudio) {
    state._autoAdvanceTimer = setTimeout(() => goSlide(idx + 1), 7000);
  }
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

async function shareCurrentStory() {
  await document.fonts.ready;
  await Promise.all([
    document.fonts.load('800 80px "Syne"').catch(() => {}),
    document.fonts.load('700 28px "Space Grotesk"').catch(() => {}),
    document.fonts.load('500 40px "Space Grotesk"').catch(() => {}),
  ]);

  const idx = state.slideIndex;
  const slide = state.slidesList[idx] || {};
  const palette = SLIDE_PALETTES[idx % SLIDE_PALETTES.length];
  const songs = getSongsList();
  const song = songs.find((s) => s.trackId === slide.track_id) || songs[0];

  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext("2d");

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

  let curY = 250;
  ctx.fillStyle = "#9a9a9a";
  ctx.font = '700 28px "Space Grotesk", sans-serif';
  wrapText(ctx, String(slide.kicker || "AURACHIEVE WRAPPED · 2026").toUpperCase(), 96, curY, 888, 38);

  curY += 110;
  ctx.fillStyle = palette.accent;
  ctx.font = '800 80px "Syne", sans-serif';
  curY = wrapText(ctx, slide.headline || "2026", 96, curY, 888, 90);

  if (slide.body) {
    curY += 70;
    ctx.fillStyle = "#f3f3f3";
    ctx.font = '500 40px "Space Grotesk", sans-serif';
    curY = wrapText(ctx, slide.body, 96, curY, 888, 56, 1460);
  }

  if (Array.isArray(slide.traits) && slide.traits.length && curY < 1440) {
    curY += 64;
    ctx.fillStyle = palette.accent;
    ctx.font = '600 30px "Space Grotesk", sans-serif';
    for (const item of slide.traits.slice(0, 4)) {
      if (curY > 1540) break;
      curY = wrapText(ctx, `• ${item}`, 96, curY, 888, 42, 1550) + 52;
    }
  }

  ctx.fillStyle = "#ffffff";
  ctx.font = '700 32px "Space Grotesk", sans-serif';
  wrapText(ctx, `AurAchieve Wrapped 2026 · ${state.slidesList.length} Chapters`, 96, 1660, 888, 40);
  if (song) {
    ctx.fillStyle = "#9a9a9a";
    ctx.font = '500 28px "Space Grotesk", sans-serif';
    wrapText(ctx, `♪ ${song.trackName} — ${song.artistName}`, 96, 1718, 888, 36);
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
    showToast("Saved story card!");
  });
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxY = 1860) {
  const words = String(text).split(/\s+/).filter(Boolean);
  let line = "";
  let curY = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      if (curY > maxY) return curY;
      ctx.fillText(line, x, curY);
      line = w;
      curY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line && curY <= maxY) ctx.fillText(line, x, curY);
  return curY;
}
