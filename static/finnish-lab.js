/* ============================================================================
   FINNISH LEARNING LAB — CALM CHATGPT-STYLE EDITION (v57.0)
   Top: [☰]  [ Chat | Study ]  [+]
   Bottom Capsule: [+] (Camera / Photo / PDF) | [🌐 Live] | [🎙️] | [⬆️]
   100% Silent Written Replies by Default • Mobile, iPad & PC Friendly
   ============================================================================ */
(function () {
  "use strict";

  const DB = window.FinnishLabDB;
  const CURR = window.FinnishLabCurriculum;

  /* ---------- ILOVEFINLAND NORDIC BRAND SVG ICONS (SUBTLE, UNIFORM ACROSS ALL DEVICES) ---------- */
  const ICO = {
    listen: `<svg class="fl-svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.5 8.5a5 5 0 0 1 0 7"></path><path d="M18.8 5.5a9.2 9.2 0 0 1 0 13"></path></svg>`,
    wave: `<svg class="fl-svg fl-audio-pulse" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"><line x1="4" y1="10" x2="4" y2="14"></line><line x1="9" y1="6" x2="9" y2="18"></line><line x1="14" y1="4" x2="14" y2="20"></line><line x1="19" y1="8" x2="19" y2="16"></line></svg>`,
    slow: `<svg class="fl-svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"></circle><polyline points="12 7 12 12 15.5 14"></polyline></svg>`,
    stop: `<svg class="fl-svg" width="13" height="13" viewBox="0 0 24 24" fill="#38bdf8"><rect x="5" y="5" width="14" height="14" rx="3"></rect></svg>`,
    explain: `<svg class="fl-svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.91 5.81a2 2 0 0 1-1.28 1.28L3 12l5.81 1.91a2 2 0 0 1 1.28 1.28L12 21l1.91-5.81a2 2 0 0 1 1.28-1.28L21 12l-5.81-1.91a2 2 0 0 1-1.28-1.28L12 3Z"></path></svg>`,
    cards: `<svg class="fl-svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`,
    save: `<svg class="fl-svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"></path></svg>`,
    trash: `<svg class="fl-svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path></svg>`,
    flame: `<svg class="fl-svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#7dd3fc" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"></path></svg>`,
    live: `<svg class="fl-svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"></path><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"></path><circle cx="12" cy="12" r="2"></circle><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"></path><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"></path></svg>`,
    mic: `<svg class="fl-svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="22"></line></svg>`,
    plus: `<svg class="fl-svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>`,
    send: `<svg class="fl-svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg>`,
    headphones: `<svg class="fl-svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#7dd3fc" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"></path><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path></svg>`,
    book: `<svg class="fl-svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#7dd3fc" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>`,
    file: `<svg class="fl-svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#7dd3fc" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>`,
    zap: `<svg class="fl-svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#7dd3fc" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>`,
  };

  function loadMistakeBank() {
    try {
      const raw = localStorage.getItem("fl_mistake_bank_v1");
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function saveMistakeBank(list) {
    try {
      localStorage.setItem("fl_mistake_bank_v1", JSON.stringify((list || []).slice(0, 60)));
    } catch (e) {}
  }

  const state = {
    activeTab: "chat", // "chat" | "walk" | "notebook"
    notebookLevel: "A1", // "A1" | "A2"
    notebookTableId: "olla",
    showSpokenTable: false,
    quizSource: "mixed", // "mixed" | "podcast" | "a1" | "a2" | "mistakes"
    quizInputMode: "mc", // "mc" | "type"
    podcastTotalDur: 0,
    podcastCurSec: 0,
    mode: "chat", // legacy alias synced with activeTab
    studyTool: null,
    podcastEpisodeId: "pod_cafe",
    podcastAudioUrl: null,
    podcastLoading: false,
    podcastShowScript: false,
    podcastSlow: false,
    lessonStep: 1,
    helperTab: "homework", // homework | lookup | practice
    practiceSkill: "writing",
    drawerOpen: false,
    drawerTab: "chats", // chats | flashcards | notes | settings
    plusMenuOpen: false,
    focusMode: false,
    sidePanelOpen: false,
    status: null,
    conversations: [],
    activeConvId: null,
    pendingAttachments: [], // { id, name, mime_type, data_base64, previewUrl }
    hwAttachments: [],
    isRecording: false,
    mediaRecorder: null,
    mediaChunks: [],
    recordStartMs: 0,
    recordTimer: null,
    isLiveTranslating: false,
    livePanelOpen: false,
    chatRailOpen: true,
    liveRecognition: null,
    liveInterimText: "",
    liveStream: null,
    liveChunkRecorder: null,
    liveChunkTimer: null,
    liveAudioCtx: null,
    liveVadInterval: null,
    liveForceCutFn: null,
    podcastRecallMode: false,
    weakQuizQueue: [],
    isSending: false,
    selectedGrammarId: "olla",
    currentReading: null,
    currentListening: null,
    listeningShowTranscript: false,
    flashcards: [],
    flashcardFlipped: false,
    notes: [],
    cropTarget: null,
    isStudentRoute: window.location.pathname === "/finnish-student" || window.location.pathname.startsWith("/finnish-student/"),
    role: "admin", // admin | student | guest
    roleLoaded: false,
    studentEnabled: true,
    inviteCode: "suomi2026",
    mistakeStreak: 0,
    sessionMediaMap: {}, // In-memory RAM cache: att.id -> { mime_type, data_base64, refLabel }
    userEmail: "",
    userName: "",
    adminUsers: [],
    emailDeliveryConfigured: false,
    autoSyncTimer: null,
    customPodcastEpisodes: [],
    podcastEpisodeId: "pod_seasons",
    podcastCreating: false,
    podcastPlaying: false,
    podcastPaused: false,
    podcastItemIdx: 0,
    podcastPhase: "",
    podcastLoop: true,
    podcastSpeed: 0.75,
    podcastTimer: null,
    podcastShowScript: true,
    extractingCards: false,
    speakingMsgId: null,
    gameTab: "street", // street (School Finnish Practice) | speak
    streetIdx: 0,
    streetScore: 0,
    streetFeedback: null,
    speakPhraseIdx: 0,
    speakRecording: false,
    speakRecorder: null,
    speakResult: null,
    knownAppVersion: null,
    cardSearch: "",
  };

  const SCHOOL_FINNISH_QUESTIONS = [
    {
      topic: "Verb 'olla' (to be)",
      promptFi: "Minä ___ opiskelija Suomessa.",
      promptEn: "I am a student in Finland.",
      answer: "olen",
      fullFi: "Minä olen opiskelija Suomessa.",
      fullEn: "I am a student in Finland.",
      tip: "'Minä' (I) always takes the -n ending: olen.",
      opts: ["olen (am — I)", "olet (are — you)", "on (is — he/she)"],
    },
    {
      topic: "Verb 'olla' (plural)",
      promptFi: "Me ___ tänään kurssilla.",
      promptEn: "We are in class today.",
      answer: "olemme",
      fullFi: "Me olemme tänään kurssilla.",
      fullEn: "We are in class today.",
      tip: "Standard school Finnish for 'me' (we) takes -mme: olemme.",
      opts: ["olemme (are — we)", "olette (are — you pl.)", "ovat (are — they)"],
    },
    {
      topic: "Questions (-ko / -kö)",
      promptFi: "___ sinä suomea?",
      promptEn: "Do you speak Finnish?",
      answer: "Puhutko",
      fullFi: "Puhutko sinä suomea?",
      fullEn: "Do you speak Finnish?",
      tip: "Back vowel 'u' in 'puhut' takes '-ko' -> Puhutko.",
      opts: ["Puhutko (Do you speak?)", "Puhutkö (wrong harmony)", "Puhuu (speaks)"],
    },
    {
      topic: "Questions (-ko / -kö)",
      promptFi: "___ sinä kahvia?",
      promptEn: "Do you drink coffee?",
      answer: "Juotko",
      fullFi: "Juotko sinä kahvia?",
      fullEn: "Do you drink coffee?",
      tip: "'Juot' has back vowels (u, o), so attach '-ko': Juotko.",
      opts: ["Juotko (Do you drink?)", "Juotkö (wrong harmony)", "Juon (I drink)"],
    },
    {
      topic: "Local Cases (-ssa / -ssä)",
      promptFi: "Minä asun ___.",
      promptEn: "I live in Pori.",
      answer: "Porissa",
      fullFi: "Minä asun Porissa.",
      fullEn: "I live in Pori.",
      tip: "'In' a city uses the inessive ending -ssa/-ssä (Pori -> Porissa).",
      opts: ["Porissa (in Pori)", "Porista (from Pori)", "Poriin (to Pori)"],
    },
    {
      topic: "Local Cases (-sta / -stä)",
      promptFi: "Olen kotoisin ___.",
      promptEn: "I am originally from Finland.",
      answer: "Suomesta",
      fullFi: "Olen kotoisin Suomesta.",
      fullEn: "I am originally from Finland.",
      tip: "'From' uses the elative ending -sta/-stä (Suomi -> Suomesta).",
      opts: ["Suomesta (from Finland)", "Suomessa (in Finland)", "Suomeen (to Finland)"],
    },
    {
      topic: "Local Cases (Illative -Vn)",
      promptFi: "Menen nyt ___.",
      promptEn: "I am going to the store now.",
      answer: "kauppaan",
      fullFi: "Menen nyt kauppaan.",
      fullEn: "I am going to the store now.",
      tip: "Movement 'into' doubles the final vowel + n: kauppa -> kauppaan.",
      opts: ["kauppaan (to the store)", "kaupassa (in the store)", "kaupasta (from the store)"],
    },
    {
      topic: "Everyday Vocabulary",
      promptFi: "Anteeksi, voitko ___?",
      promptEn: "Excuse me, can you repeat?",
      answer: "toistaa",
      fullFi: "Anteeksi, voitko toistaa?",
      fullEn: "Excuse me, can you repeat?",
      tip: "'Toistaa' means 'to repeat' — super useful in Finnish class!",
      opts: ["toistaa (to repeat)", "nukkua (to sleep)", "syödä (to eat)"],
    },
    {
      topic: "Days & Time",
      promptFi: "Tänään on maanantai. Huomenna on ___.",
      promptEn: "Today is Monday. Tomorrow is Tuesday.",
      answer: "tiistai",
      fullFi: "Huomenna on tiistai.",
      fullEn: "Tomorrow is Tuesday.",
      tip: "Weekdays start lowercase in Finnish: maanantai, tiistai, keskiviikko.",
      opts: ["tiistai (Tuesday)", "perjantai (Friday)", "sunnuntai (Sunday)"],
    },
    {
      topic: "Seasons & Weather",
      promptFi: "Ulkona sataa ___.",
      promptEn: "It is snowing outside.",
      answer: "lunta",
      fullFi: "Ulkona sataa lunta.",
      fullEn: "It is snowing outside.",
      tip: "'Sataa lunta' = it is snowing (partitive of 'lumi' is 'lunta').",
      opts: ["lunta (snow)", "aurinko (sun)", "tuoli (chair)"],
    },
    {
      topic: "Everyday Objects",
      promptFi: "Kirjoitan ___ vihkoon.",
      promptEn: "I write with a pen into the notebook.",
      answer: "kynällä",
      fullFi: "Kirjoitan kynällä vihkoon.",
      fullEn: "I write with a pen into the notebook.",
      tip: "Using a tool ('with a pen') takes -lla/-llä: kynä -> kynällä.",
      opts: ["kynällä (with a pen)", "kynässä (in a pen)", "kynästä (from a pen)"],
    },
    {
      topic: "Polite Requests",
      promptFi: "___ yhden kahvin, kiitos.",
      promptEn: "Could I have one coffee, please.",
      answer: "Saisinko",
      fullFi: "Saisinko yhden kahvin, kiitos.",
      fullEn: "Could I have one coffee, please.",
      tip: "'Saisinko' is the polite school & everyday way to ask for something.",
      opts: ["Saisinko (Could I have)", "Olenko (Am I)", "Asunko (Do I live)"],
    },
  ];

  const SPEAK_PHRASES = [
    { fi: "Hyvää huomenta, opettaja!", en: "Good morning, teacher!", focus: "Long 'ää' in hyvää" },
    { fi: "Mitä sinulle kuuluu?", en: "How are you?", focus: "Double 'uu' in kuuluu" },
    { fi: "Saisinko yhden kahvin, kiitos?", en: "Could I have one coffee, please?", focus: "Clear 'y' in yhden" },
    { fi: "Anteeksi, voitko toistaa hitaasti?", en: "Excuse me, can you repeat slowly?", focus: "Double 'ee' in anteeksi" },
    { fi: "Tänään on kylmä talvipäivä.", en: "Today is a cold winter day.", focus: "Crisp 'ä' and 'y'" },
    { fi: "Minä asun Porissa ja opiskelen suomea.", en: "I live in Pori and study Finnish.", focus: "Steady 1st-syllable stress" },
  ];

  /* ---------- WARM ENCOURAGING COACH MODE (FUN LIGHT BANTER, ZERO HARSHNESS) ---------- */
  function isRoastEnabled() {
    return DB.getSettings().roastMode !== false;
  }

  function getRoastLine(isMistake) {
    if (!isMistake) {
      state.mistakeStreak = 0;
      return "";
    }
    state.mistakeStreak = (state.mistakeStreak || 0) + 1;
    if (state.mistakeStreak === 1) return "😊 Close one! Finnish endings are sneaky — check the tip below!";
    if (state.mistakeStreak === 2) return "💪 Almost got it! One quick look at the rule and you'll ace the next one.";
    return "🌟 Keep going! Every mistake locks the right Finnish pattern into memory.";
  }

  /* ---------- INDIVIDUAL PER-USER FRIEND MEMORY (ISOLATED BY EMAIL!) ---------- */
  function getUserMemoryKey() {
    const em = (state.userEmail || "guest").trim().toLowerCase();
    return `fl_friend_mem_${em}`;
  }

  function getUserMemoryList() {
    try {
      const raw = localStorage.getItem(getUserMemoryKey());
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function saveUserMemoryList(list) {
    try {
      localStorage.setItem(getUserMemoryKey(), JSON.stringify((list || []).slice(0, 15)));
    } catch (_) {}
  }

  function capturePersonalMemory(msg) {
    const t = (msg || "").trim();
    if (!t || t.length < 5 || t.length > 240) return;
    const patterns = [
      /\b(?:i am in|i'm in|i live in|living in|staying in|in pori|in helsinki|in tampere|in turku|in oulu|in espoo)\b/i,
      /\b(?:my name is|call me)\s+([a-zäöåA-ZÄÖÅ\s-]{2,24})/i,
      /\b(?:i work|my job|i am a|i'm a|i love|i like|my wife|my husband|my kids|my family|my class|class at|feel sleepy|tired|happy|stressed|today i)\b/i,
    ];
    for (const re of patterns) {
      if (re.test(t)) {
        const mem = getUserMemoryList();
        const clean = t.slice(0, 130);
        if (!mem.some((x) => x.toLowerCase() === clean.toLowerCase())) {
          mem.unshift(clean);
          saveUserMemoryList(mem);
        }
        break;
      }
    }
  }

  function detectMistakeInReply(replyText, mode, userPrompt) {
    const low = String(replyText || "").toLowerCase();
    const uLow = String(userPrompt || "").toLowerCase();
    const isPracticeOrCheck =
      mode === "homework_check" ||
      mode === "practice" ||
      /\b(correct|right|wrong|check my|my answer|did i say|is it|true or false)\b/i.test(uLow);
    if (!isPracticeOrCheck) return false;
    const mistakeRe = /\b(not quite|incorrect|wrong|mistake|mistakes|should be|instead of|correction:|almost right|small error|grammar error|väärin)\b/i;
    const praiseOnlyRe = /\b(perfect!|100% correct|spot on|exact match|no mistakes|oikein!)\b/i;
    if (praiseOnlyRe.test(low) && !mistakeRe.test(low)) {
      state.mistakeStreak = 0;
      return false;
    }
    return mistakeRe.test(low);
  }

  /* ---------- FULL A1 FINNISH BOOK 20+ MIN WALK & LISTEN LIBRARY (32-36 ITEMS EACH, LOOP ON BY DEFAULT) ---------- */
  const PODCAST_EPISODES =
    Array.isArray(window.FINNISH_A1_BOOK_EPISODES) && window.FINNISH_A1_BOOK_EPISODES.length
      ? window.FINNISH_A1_BOOK_EPISODES
      : [{ id: "pod_today_a1", title: "Today's A1 Words", duration: "~15 min", dynamicToday: true, items: [] }];

  const _audioMemCache = new Map();
  let _activeAudioEl = null;

  /* ---------- HELPERS ---------- */
  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderMarkdownLite(md) {
    let h = esc(md || "");
    h = h.replace(/\$\\rightarrow\$/g, "→").replace(/\$\\leftarrow\$/g, "←").replace(/\$\\leftrightarrow\$/g, "↔");
    h = h.replace(/^###\s+(.+)$/gm, "<h3>$1</h3>");
    h = h.replace(/^##\s+(.+)$/gm, "<h3>$1</h3>");
    // Convert BOTH "* item" and "- item" markdown bullets FIRST so "*" bullets never collide with italics!
    h = h.replace(/^\s*[*-]\s+(.+)$/gm, "<div style='padding-left:12px;'>• $1</div>");
    h = h.replace(/\*\*([^*\n]+?)\*\*/g, "<strong>$1</strong>");
    h = h.replace(/\*([^*\n]+?)\*/g, "<em>$1</em>");
    h = h.replace(/`([^`]+)`/g, "<code style='background:#061428;padding:1px 5px;border-radius:4px;color:#7dd3fc;'>$1</code>");
    // Strip any leftover unmatched stray asterisks so raw "*" never leaks into UI bubbles
    h = h.replace(/\*/g, "");
    h = h.replace(/\n/g, "<br/>");
    return h;
  }

  function toast(msg, type) {
    if (typeof window.showToast === "function") {
      window.showToast(msg, type || "info");
      return;
    }
    const el = document.createElement("div");
    el.textContent = msg;
    el.style.cssText =
      "position:fixed;top:64px;right:16px;z-index:2000;background:#0f1b2e;color:#fff;border:1px solid #38bdf8;padding:10px 14px;border-radius:12px;font-size:0.84rem;box-shadow:0 8px 24px rgba(0,0,0,0.5);";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3500);
  }

  function downloadTextFile(filename, text) {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* ---------- WARM HUMAN NEURAL VOICE (GEMINI TTS + CACHED WAV + LIVE STOP) ---------- */
  function stopActiveAudio(skipRender) {
    if (_activeAudioEl) {
      try { _activeAudioEl.onended = null; _activeAudioEl.pause(); _activeAudioEl.currentTime = 0; } catch (_) {}
      _activeAudioEl = null;
    }
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    const wasSpeaking = Boolean(state.speakingMsgId);
    state.speakingMsgId = null;
    if (wasSpeaking && !skipRender) {
      renderActiveView();
      renderSidePanel();
    }
  }

  /* ---------- SMART BROWSER VOICE SELECTOR (onvoiceschanged + Best fi-FI) ---------- */
  let _cachedSpeechVoices = [];
  function refreshSpeechVoices() {
    if (!("speechSynthesis" in window)) return [];
    try {
      const list = window.speechSynthesis.getVoices() || [];
      if (list.length) _cachedSpeechVoices = list;
    } catch (_) {}
    return _cachedSpeechVoices;
  }
  if ("speechSynthesis" in window) {
    refreshSpeechVoices();
    try {
      window.speechSynthesis.onvoiceschanged = () => { refreshSpeechVoices(); };
    } catch (_) {}
  }

  function pickBestFinnishVoice() {
    const voices = refreshSpeechVoices();
    const fiVoices = voices.filter((v) => {
      const lang = (v.lang || "").toLowerCase();
      const name = (v.name || "").toLowerCase();
      return lang.startsWith("fi") || name.includes("finnish") || name.includes("suomi") || /\b(satu|noora|selma|harri)\b/i.test(name);
    });
    if (!fiVoices.length) return null;
    const score = (v) => {
      const n = (v.name || "").toLowerCase();
      let s = 0;
      if (n.includes("enhanced") || n.includes("premium") || n.includes("neural") || n.includes("natural")) s += 50;
      if (n.includes("satu")) s += 40;
      if (n.includes("noora") || n.includes("selma")) s += 38;
      if (n.includes("harri")) s += 25;
      if (v.localService) s += 5;
      if ((v.lang || "").toLowerCase() === "fi-fi") s += 10;
      return s;
    };
    return fiVoices.slice().sort((a, b) => score(b) - score(a))[0];
  }

  function pickBestEnglishVoice() {
    const voices = refreshSpeechVoices();
    const enVoices = voices.filter((v) => (v.lang || "").toLowerCase().startsWith("en"));
    if (!enVoices.length) return null;
    const score = (v) => {
      const n = (v.name || "").toLowerCase();
      let s = 0;
      if (n.includes("enhanced") || n.includes("premium") || n.includes("neural") || n.includes("natural")) s += 40;
      if (n.includes("samantha") || n.includes("aria") || n.includes("daniel") || n.includes("karen")) s += 25;
      return s;
    };
    return enVoices.slice().sort((a, b) => score(b) - score(a))[0];
  }

  function fallbackBrowserSpeak(text, slow, msgId, customRate) {
    // CRITICAL SILENT CLASSROOM GUARD: Never speak out loud while Live Classroom mode is ON!
    if (state.isLiveTranslating) { stopActiveAudio(true); return; }
    if (!("speechSynthesis" in window)) { stopActiveAudio(); return; }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "fi-FI";
      utter.rate = typeof customRate === "number" ? customRate : (slow ? 0.75 : 1.0);
      const bestFi = pickBestFinnishVoice();
      if (bestFi) utter.voice = bestFi;
      utter.onend = () => { if (state.speakingMsgId === msgId) stopActiveAudio(); };
      utter.onerror = () => { if (state.speakingMsgId === msgId) stopActiveAudio(); };
      window.speechSynthesis.speak(utter);
    } catch (_) {
      stopActiveAudio();
    }
  }

  async function playEdgeNeuralClip(cleanText, rateNum, msgId, onDone) {
    if (state.isLiveTranslating) return false;
    const key = `edge|fi|${Number(rateNum).toFixed(2)}|${cleanText}`;
    let audioUrl = _audioMemCache.get(key) || null;
    if (!audioUrl) {
      try {
        const res = await flApi("/api/finnish-lab/edge-tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: cleanText, lang: "fi", rate: rateNum }),
        });
        if (res && res.ok && res.audio_url) {
          audioUrl = res.audio_url;
          _audioMemCache.set(key, audioUrl);
        }
      } catch (_) {
        audioUrl = null;
      }
    }
    if (!audioUrl || state.isLiveTranslating) return false;
    if (msgId && state.speakingMsgId !== msgId) return true; // cancelled while fetching
    try {
      const el = new Audio(audioUrl);
      el.setAttribute("playsinline", "");
      el.playsInline = true;
      _activeAudioEl = el;
      el.onended = () => {
        if (!msgId || state.speakingMsgId === msgId) stopActiveAudio();
        if (typeof onDone === "function") onDone();
      };
      el.onerror = () => {
        if (!state.isLiveTranslating) fallbackBrowserSpeak(cleanText, rateNum < 0.9, msgId, rateNum);
      };
      await el.play();
      return true;
    } catch (_) {
      return false;
    }
  }

  window.flSpeakFi = async function (text, rate) {
    // CRITICAL SILENT CLASSROOM GUARD
    if (state.isLiveTranslating) return;
    const clean = cleanTtsText(text);
    if (!clean) return;
    const rateNum = typeof rate === "number" ? rate : 1.0;
    stopActiveAudio(true);
    const tid = "flsp_" + Date.now();
    state.speakingMsgId = tid;
    const ok = await playEdgeNeuralClip(clean, rateNum, tid);
    if (!ok && !state.isLiveTranslating && state.speakingMsgId === tid) {
      fallbackBrowserSpeak(clean, rateNum < 0.9, tid, rateNum);
    }
  };

  const _audioInflight = new Map();

  function cleanTtsText(text) {
    return (text || "")
      .replace(/[*_`#>]/g, "")
      .replace(/[\u{1F300}-\u{1FAFF}]/gu, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 1200);
  }

  function prewarmFinnishAudio(_text) {}

  async function speakFinnish(text, slow, msgId) {
    // CRITICAL SILENT CLASSROOM GUARD: Never speak out loud when Live mode is active!
    if (state.isLiveTranslating) {
      toast("🔇 Silent Classroom Live mode is ON — audio is muted.", "info");
      return;
    }
    const targetId = msgId || ("tts_" + Date.now());
    if (msgId && state.speakingMsgId === msgId) {
      stopActiveAudio();
      return;
    }
    const clean = cleanTtsText(text);
    if (!clean) return;

    stopActiveAudio(true);
    state.speakingMsgId = targetId;
    renderActiveView();
    renderSidePanel();

    const rateNum = slow ? 0.75 : 1.0;
    const playedNeural = await playEdgeNeuralClip(clean, rateNum, targetId);
    if (playedNeural) return;
    if (state.speakingMsgId !== targetId || state.isLiveTranslating) return;

    // Clean fallback to best available fi-FI browser voice ONLY if server edge-tts is unreachable
    if ("speechSynthesis" in window) {
      fallbackBrowserSpeak(clean, slow, targetId, rateNum);
      return;
    }
    if (state.speakingMsgId === targetId) {
      stopActiveAudio();
    }
  }

  function getAllPodcastEpisodes() {
    const sortedBuiltins = [...PODCAST_EPISODES].sort((a, b) => {
      if (a.dynamicToday) return -1;
      if (b.dynamicToday) return 1;
      const na = parseInt(String(a.title || ""), 10) || 99;
      const nb = parseInt(String(b.title || ""), 10) || 99;
      return na - nb;
    });
    return [...(state.customPodcastEpisodes || []), ...sortedBuiltins];
  }

  let _walkAudioEl = null;
  function getWalkAudioEl() {
    if (!_walkAudioEl) {
      _walkAudioEl = new Audio();
      _walkAudioEl.setAttribute("playsinline", "");
      _walkAudioEl.playsInline = true;
      _walkAudioEl.preload = "auto";
    }
    return _walkAudioEl;
  }

  function saveWalkResumeState() {
    try {
      localStorage.setItem(
        "fl_walk_resume_v1",
        JSON.stringify({
          episodeId: state.podcastEpisodeId,
          itemIdx: state.podcastItemIdx || 0,
          speed: state.podcastSpeed || 0.75,
        })
      );
    } catch (_) {}
  }

  function loadWalkResumeState() {
    try {
      const raw = localStorage.getItem("fl_walk_resume_v1");
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d && d.episodeId && getAllPodcastEpisodes().some((x) => x.id === d.episodeId)) {
        state.podcastEpisodeId = d.episodeId;
      }
      if (d && typeof d.itemIdx === "number" && d.itemIdx >= 0) {
        state.podcastItemIdx = d.itemIdx;
      }
      if (d && typeof d.speed === "number" && d.speed >= 0.65 && d.speed <= 1.2) {
        state.podcastSpeed = d.speed;
      }
    } catch (_) {}
  }

  function fmtMmSs(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  }

  function updateWalkProgressDom(curSec, durSec) {
    state.podcastCurSec = curSec || 0;
    if (durSec && isFinite(durSec)) state.podcastTotalDur = durSec;
    const total = state.podcastTotalDur || 0;
    const pct = total > 0 ? Math.min(100, Math.max(0, (state.podcastCurSec / total) * 100)) : 0;
    const fill = document.getElementById("fl-walk-progress-fill");
    const curEl = document.getElementById("fl-walk-time-cur");
    const durEl = document.getElementById("fl-walk-time-dur");
    if (fill) fill.style.width = `${pct.toFixed(1)}%`;
    if (curEl) curEl.textContent = fmtMmSs(state.podcastCurSec);
    if (durEl && total > 0) durEl.textContent = fmtMmSs(total);
  }

  function updateWalkActiveCardHighlight(newIdx) {
    if (state.podcastItemIdx === newIdx) return;
    state.podcastItemIdx = newIdx;
    saveWalkResumeState();
    const ep = getAllPodcastEpisodes().find((x) => x.id === state.podcastEpisodeId) || PODCAST_EPISODES[0];
    const items = getPodcastItems(ep);
    const cur = items[newIdx];
    const nowTitle = document.getElementById("fl-walk-now-fi");
    const nowEn = document.getElementById("fl-walk-now-en");
    const nowCounter = document.getElementById("fl-walk-now-counter");
    const miniFi = document.getElementById("fl-mini-now-fi");
    const miniEn = document.getElementById("fl-mini-now-en");
    if (cur) {
      if (nowTitle) nowTitle.textContent = `🇫🇮 ${cur.fi}`;
      if (nowEn) nowEn.textContent = `🇬🇧 ${cur.en}`;
      if (nowCounter) nowCounter.textContent = `Phrase ${newIdx + 1} of ${items.length}`;
      if (miniFi) miniFi.textContent = cur.fi;
      if (miniEn) miniEn.textContent = cur.en;
    }
    let activeRow = null;
    document.querySelectorAll("[data-fl-pod-row]").forEach((row) => {
      const rIdx = Number(row.getAttribute("data-fl-pod-row"));
      const isAct = rIdx === newIdx;
      row.classList.toggle("is-active-walk", isAct);
      if (isAct) activeRow = row;
    });
    if (activeRow && activeRow.scrollIntoView) {
      try { activeRow.scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (_) {}
    }
  }

  function setupWalkMediaSession(ep, items) {
    if (!("mediaSession" in navigator)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: ep.title || "Walk & Listen Finnish",
        artist: "ILoveFinland Finnish Lab • Noora Neural (fi-FI)",
        album: "Beginner Walk & Listen Course",
        artwork: [{ src: "/assets/ilf-heart.png", sizes: "512x512", type: "image/png" }],
      });
      const aud = getWalkAudioEl();
      navigator.mediaSession.setActionHandler("play", () => {
        if (state.isLiveTranslating) return;
        aud.play().catch(() => {});
        state.podcastPlaying = true;
        state.podcastPaused = false;
        renderActiveView();
      });
      navigator.mediaSession.setActionHandler("pause", () => {
        aud.pause();
        state.podcastPaused = true;
        renderActiveView();
      });
      navigator.mediaSession.setActionHandler("seekbackward", (d) => {
        const step = (d && d.seekOffset) || 10;
        aud.currentTime = Math.max(0, (aud.currentTime || 0) - step);
      });
      navigator.mediaSession.setActionHandler("seekforward", (d) => {
        const step = (d && d.seekOffset) || 10;
        aud.currentTime = Math.min(aud.duration || 9999, (aud.currentTime || 0) + step);
      });
      navigator.mediaSession.setActionHandler("previoustrack", () => {
        const offs = state.podcastItemOffsets || [];
        if (offs.length) {
          const prevIdx = (state.podcastItemIdx - 1 + items.length) % items.length;
          aud.currentTime = offs[prevIdx] || 0;
          updateWalkActiveCardHighlight(prevIdx);
        }
      });
      navigator.mediaSession.setActionHandler("nexttrack", () => {
        const offs = state.podcastItemOffsets || [];
        if (offs.length) {
          const nextIdx = (state.podcastItemIdx + 1) % items.length;
          aud.currentTime = offs[nextIdx] || 0;
          updateWalkActiveCardHighlight(nextIdx);
        }
      });
    } catch (_) {}
  }

  function stopPodcastPlayback(skipRender) {
    state.podcastPlaying = false;
    state.podcastPaused = false;
    state.podcastLoading = false;
    state.podcastPhase = "";
    if (state.podcastTimer) {
      clearTimeout(state.podcastTimer);
      state.podcastTimer = null;
    }
    if (_walkAudioEl) {
      try { _walkAudioEl.pause(); } catch (_) {}
    }
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    if (!skipRender) renderActiveView();
  }

  async function createCustomPodcastEpisode(topicStr, attachments) {
    const topic = (topicStr || "").trim();
    const atts = Array.isArray(attachments) ? attachments : [];
    if (!topic && !atts.length) {
      toast("Pick a preset, type a topic, or upload a homework photo!", "warning");
      return;
    }
    stopPodcastPlayback(true);
    state.podcastCreating = true;
    renderActiveView();
    try {
      const res = await flApi("/api/finnish-lab/podcast-topic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: topic || "Homework Photo Vocabulary & Grammar",
          level: DB.getSettings().level || "A1",
          count: 34,
          attachments: atts.map((a) => ({ mime_type: a.mime_type, data_base64: a.data_base64 })),
        }),
      });
      const ep = {
        id: "pod_custom_" + Date.now(),
        title: "✨ " + (res.title || topic || "Homework Course"),
        duration: res.duration || "~12–15 min",
        items: res.items || [],
      };
      state.customPodcastEpisodes.unshift(ep);
      state.miniPlayerDismissed = false;
    state.podcastEpisodeId = ep.id;
    markChapterStudied(ep.id);
      state.podcastItemIdx = 0;
      state.podcastShowScript = true;
      toast(`Created "${ep.title}" (${ep.items.length} items)! Tap Play to walk & listen 🎧`, "success");
    } catch (err) {
      toast(err.message || "Could not create Walk & Listen course.", "error");
    } finally {
      state.podcastCreating = false;
      renderActiveView();
    }
  }

  async function extractAndSaveFlashcards(payload) {
    if (state.extractingCards) return;
    state.extractingCards = true;
    toast("⏳ Extracting Finnish vocabulary into Flashcards...", "info");
    try {
      const res = await flApi("/api/finnish-lab/extract-flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const cards = res.cards || [];
      if (!cards.length) {
        toast("No new Finnish vocabulary found to save.", "warning");
        return;
      }
      const existingSet = new Set((state.flashcards || []).map((c) => (c.fi || "").toLowerCase()));
      let added = 0;
      for (const c of cards) {
        if (!existingSet.has((c.fi || "").toLowerCase())) {
          await DB.addFlashcard({ fi: c.fi, en: c.en, example: c.example || "" });
          existingSet.add((c.fi || "").toLowerCase());
          added++;
        }
      }
      state.flashcards = await DB.listFlashcards();
      scheduleAutoSync();
      toast(`⭐ Saved ${added || cards.length} words to Flashcards & Walk & Listen!`, "success");
      renderActiveView();
    } catch (err) {
      toast(err.message || "Could not extract flashcards.", "error");
    } finally {
      state.extractingCards = false;
    }
  }

  function getPodcastItems(ep) {
    if (!ep) return [];
    if (ep.dynamicToday) {
      const saved = (state.flashcards || []).map((c) => ({ fi: c.fi, en: c.en }));
      const todayPack = (CURR && typeof CURR.getTodayVocabPack === "function")
        ? (CURR.getTodayVocabPack().words || []).map((w) => ({ fi: w.fi, en: w.en }))
        : [];
      const fallbackCore = (PODCAST_EPISODES.find((p) => p.id === "pod_olla_q")?.items || []);
      const seen = new Set();
      const merged = [];
      for (const it of [...saved, ...todayPack, ...fallbackCore]) {
        const k = String(it.fi || "").trim().toLowerCase();
        if (k && !seen.has(k)) {
          seen.add(k);
          merged.push({ fi: it.fi, en: it.en });
          if (merged.length >= 34) break;
        }
      }
      return merged;
    }
    if (ep.dynamic) {
      return (state.flashcards || []).slice(0, 30).map((c) => ({ fi: c.fi, en: c.en }));
    }
    return ep.items || [];
  }

  function getStudiedChapters() {
    try {
      const raw = localStorage.getItem("fl_studied_chapters_v1");
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function markChapterStudied(epId) {
    if (!epId) return;
    try {
      const list = getStudiedChapters();
      if (!list.includes(epId)) {
        list.push(epId);
        localStorage.setItem("fl_studied_chapters_v1", JSON.stringify(list));
      }
    } catch (_) {}
  }

  function getActivePodcastItems(ep) {
    const all = getPodcastItems(ep);
    if (all.length <= 24) return all;
    const ck = state.podcastChunk || "p1";
    if (ck === "p1") return all.slice(0, 20);
    if (ck === "p2") return all.slice(20, 40);
    if (ck === "p3") return all.slice(40);
    return all;
  }

  function advanceToNextChapterOrChunk() {
    const allEps = getAllPodcastEpisodes();
    const queue = Array.isArray(state.podcastQueue) ? state.podcastQueue : [];
    // 1. Custom Multi-Chapter Queue (e.g. 01 + 05)
    if (queue.length > 1) {
      const qIdx = queue.indexOf(state.podcastEpisodeId);
      const nextQIdx = qIdx >= 0 ? qIdx + 1 : 0;
      if (nextQIdx < queue.length) {
        const nextId = queue[nextQIdx];
        state.podcastEpisodeId = nextId;
        state.podcastItemIdx = 0;
        state.podcastTrackKey = "";
        generateAndPlayPodcast(nextId, 0);
        return;
      }
      if (state.podcastLoop) {
        const firstId = queue[0];
        state.podcastEpisodeId = firstId;
        state.podcastItemIdx = 0;
        state.podcastTrackKey = "";
        generateAndPlayPodcast(firstId, 0);
        return;
      }
      state.podcastPlaying = false;
      state.podcastPaused = false;
      renderActiveView();
      toast("Completed your custom chapter queue!", "success");
      return;
    }

    // 2. Continuous Auto-Next (when Loop is OFF): Words -> Phrases -> Sentences -> Next Chapter
    const curEp = allEps.find((x) => x.id === state.podcastEpisodeId) || allEps[0];
    const fullLen = getPodcastItems(curEp).length;
    const ck = state.podcastChunk || "p1";
    if (fullLen > 24 && ck === "p1") {
      state.podcastChunk = "p2";
      state.podcastItemIdx = 0;
      state.podcastTrackKey = "";
      generateAndPlayPodcast(curEp.id, 0);
      return;
    }
    if (fullLen > 40 && ck === "p2") {
      state.podcastChunk = "p3";
      state.podcastItemIdx = 0;
      state.podcastTrackKey = "";
      generateAndPlayPodcast(curEp.id, 0);
      return;
    }
    const idx = allEps.findIndex((x) => x.id === curEp.id);
    const nextEp = allEps[(idx + 1) % allEps.length];
    if (nextEp) {
      state.podcastEpisodeId = nextEp.id;
      state.podcastChunk = ck === "all" ? "all" : "p1";
      state.podcastItemIdx = 0;
      state.podcastTrackKey = "";
      toast(`Continuing to ${nextEp.title}`, "info");
      generateAndPlayPodcast(nextEp.id, 0);
    }
  }

  function speakUtteranceAsync(text, lang, rate) {
    return new Promise((resolve) => {
      if (!state.podcastPlaying || state.isLiveTranslating || !("speechSynthesis" in window)) {
        resolve(false);
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(cleanTtsText(text));
        u.lang = lang;
        u.rate = rate;
        const matched = lang.toLowerCase().startsWith("fi") ? pickBestFinnishVoice() : pickBestEnglishVoice();
        if (matched) u.voice = matched;
        u.onend = () => resolve(true);
        u.onerror = () => resolve(true);
        window.speechSynthesis.speak(u);
      } catch (_) {
        resolve(true);
      }
    });
  }

  function waitPodcastMs(ms) {
    return new Promise((resolve) => {
      if (!state.podcastPlaying) { resolve(false); return; }
      state.podcastTimer = setTimeout(() => {
        state.podcastTimer = null;
        resolve(Boolean(state.podcastPlaying));
      }, ms);
    });
  }

  // Passive Memorization Course ($0 Free Neural edge-tts MP3 + HTML5 <audio playsinline> + MediaSession Lock-Screen Audio)
  // Clean fallback to Smart fi-FI Browser SpeechSynthesis ONLY if server TTS is unreachable!
  async function generateAndPlayPodcast(epId, startIndex) {
    if (state.isLiveTranslating) {
      toast("🔇 Stop Silent Classroom Live mode first before playing audio.", "warning");
      return;
    }
    const ep = getAllPodcastEpisodes().find((x) => x.id === epId) || PODCAST_EPISODES[0];
    const items = getActivePodcastItems(ep);
    if (!items.length) {
      toast("Save a few flashcards first to play your personal Walk & Listen course!", "warning");
      return;
    }

    const fiSpeed = Number(state.podcastSpeed) || 0.85;
    const fiVoice = state.podcastVoice || "fi-FI-NooraNeural";
    const audioMode = state.podcastRecallMode ? "recall" : "normal";
    const chunkKey = state.podcastChunk || "p1";
    const targetIdx = typeof startIndex === "number" ? Math.max(0, Math.min(items.length - 1, startIndex)) : (state.podcastItemIdx || 0);

    // If same track + chunk + voice + speed + mode is already loaded in HTML5 <audio>, seek & resume instantaneously!
    const trackKey = `${ep.id}|${chunkKey}|${fiVoice}|${fiSpeed.toFixed(2)}|${audioMode}|${items.length}`;
    if (state.podcastTrackKey === trackKey && state.podcastAudioUrl && _walkAudioEl && _walkAudioEl.src) {
      const aud = getWalkAudioEl();
      const offs = state.podcastItemOffsets || [];
      if (typeof startIndex === "number" && offs[targetIdx] != null) {
        aud.currentTime = offs[targetIdx];
      }
      aud.loop = Boolean(state.podcastLoop);
      state.podcastPlaying = true;
      state.podcastPaused = false;
      state.podcastItemIdx = targetIdx;
      setupWalkMediaSession(ep, items);
      aud.play().catch(() => {});
      renderActiveView();
      return;
    }

    stopActiveAudio(true);
    stopPodcastPlayback(true);

    // Unlock HTML5 <audio> synchronously inside the user tap gesture so iPhone/iPad Safari
    // still allows playback after a 10-20s neural MP3 build without falling back to browser TTS.
    const audPrime = getWalkAudioEl();
    try {
      audPrime.src = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
      const p = audPrime.play();
      if (p && typeof p.then === "function") {
        p.then(() => { try { audPrime.pause(); } catch (_) {} }).catch(() => {});
      }
    } catch (_) {}

    state.miniPlayerDismissed = false;
    state.podcastEpisodeId = ep.id;
    markChapterStudied(ep.id);
    state.podcastItemIdx = targetIdx;
    state.podcastLoading = true;
    const shortVoice = fiVoice.includes("Selma") ? "Selma (Native FI)" : "Noora (Native FI)";
    state.podcastPhase = state.podcastRecallMode
      ? `Preparing Recall Audio (${shortVoice})...`
      : `Preparing Native Finnish Audio (${shortVoice})...`;
    DB.touchStudyStreak("listening");
    renderActiveView();

    // Priority 1: Seamless server-side edge-tts MP3 track (works on iPhone/iPad Lock Screen!)
    let apiRes = null;
    try {
      apiRes = await flApi("/api/finnish-lab/walk-listen-audio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: ep.title, items, rate: fiSpeed, mode: audioMode, voice: fiVoice }),
        timeoutMs: 90000,
      });
    } catch (_) {
      apiRes = null;
    }

    if (apiRes && apiRes.ok && apiRes.audio_url && !state.isLiveTranslating) {
      state.podcastLoading = false;
      state.podcastTrackKey = trackKey;
      state.podcastAudioUrl = apiRes.audio_url;
      state.podcastItemOffsets = apiRes.item_offsets || [];
      state.podcastVoiceLabel = apiRes.voice || fiVoice;
      state.podcastPlaying = true;
      state.podcastPaused = false;
      state.podcastPhase = `Native Finnish Audio (${shortVoice} • ${fiSpeed.toFixed(2)}×)`;

      const aud = getWalkAudioEl();
      const hasMultiQueue = Array.isArray(state.podcastQueue) && state.podcastQueue.length > 1;
      aud.src = apiRes.audio_url;
      aud.loop = Boolean(state.podcastLoop && !hasMultiQueue);
      aud.onloadedmetadata = () => {
        const offs = state.podcastItemOffsets || [];
        if (targetIdx > 0 && offs[targetIdx] != null) {
          aud.currentTime = offs[targetIdx];
        }
        updateWalkProgressDom(aud.currentTime || 0, aud.duration || apiRes.total_duration || 0);
      };
      aud.ontimeupdate = () => {
        const offs = state.podcastItemOffsets || [];
        const t = aud.currentTime || 0;
        updateWalkProgressDom(t, aud.duration || apiRes.total_duration || 0);
        if (!offs.length) return;
        let found = 0;
        for (let i = 0; i < offs.length; i++) {
          if (t + 0.15 >= offs[i]) found = i;
          else break;
        }
        updateWalkActiveCardHighlight(found);
      };
      aud.onended = () => {
        if (!aud.loop) {
          advanceToNextChapterOrChunk();
        }
      };
      setupWalkMediaSession(ep, items);
      try {
        await aud.play();
      } catch (_) {
        // NEVER discard the real native Finnish MP3 on iOS NotAllowedError — keep it loaded for 1-tap instant play!
        state.podcastPaused = true;
        state.podcastPhase = "Native Finnish MP3 ready — tap Play";
        toast("Native Finnish audio ready — tap ▶ to play.", "info");
      }
      renderActiveView();
      return;
    }

    // Priority 2: Fallback Passive Memorization Loop (Smart fi-FI Browser Voice)
    state.podcastLoading = false;
    state.podcastAudioUrl = null;
    state.podcastVoiceLabel = "Browser fi-FI Fallback";
    if (!("speechSynthesis" in window)) {
      toast("Audio playback unavailable on this device.", "error");
      renderActiveView();
      return;
    }

    state.podcastPlaying = true;
    state.podcastPaused = false;
    renderActiveView();
    const runId = Date.now();
    state._podcastRunId = runId;

    while (state.podcastPlaying && state._podcastRunId === runId && !state.isLiveTranslating) {
      const it = items[state.podcastItemIdx];
      if (!it) break;
      const spd = Number(state.podcastSpeed) || 0.75;

      state.podcastPhase = `🇫🇮 Slow Finnish (${spd.toFixed(2)}×)`;
      renderActiveView();
      await speakUtteranceAsync(it.fi, "fi-FI", spd);
      if (!state.podcastPlaying || state._podcastRunId !== runId) break;
      await waitPodcastMs(400);
      if (!state.podcastPlaying || state._podcastRunId !== runId) break;

      state.podcastPhase = "🇬🇧 English meaning";
      renderActiveView();
      await speakUtteranceAsync(`means ${it.en}`, "en-US", 0.95);
      if (!state.podcastPlaying || state._podcastRunId !== runId) break;

      state.podcastPhase = "🧠 Memorize pause...";
      renderActiveView();
      await waitPodcastMs(1250);
      if (!state.podcastPlaying || state._podcastRunId !== runId) break;

      state.podcastPhase = `🔁 Repeat Finnish (${spd.toFixed(2)}×)`;
      renderActiveView();
      await speakUtteranceAsync(it.fi, "fi-FI", spd);
      if (!state.podcastPlaying || state._podcastRunId !== runId) break;

      await waitPodcastMs(850);
      if (!state.podcastPlaying || state._podcastRunId !== runId) break;

      if (state.podcastItemIdx + 1 < items.length) {
        state.podcastItemIdx += 1;
      } else if (state.podcastLoop) {
        state.podcastItemIdx = 0;
      } else {
        stopPodcastPlayback();
        toast("🎉 Completed Walk & Listen session!", "success");
        break;
      }
    }
  }

  function exportWalkAndListenGoodnotes(epId, format) {
    const ep = getAllPodcastEpisodes().find((x) => x.id === epId) || PODCAST_EPISODES[0];
    const items = getPodcastItems(ep);
    if (!items.length) {
      toast("No items in this episode to export yet.", "warning");
      return;
    }
    const today = DB.todayStr();
    if (format === "md") {
      let md = `# 🎧 Walk & Listen Study Sheet — ${ep.title} (${today})\n\n| # | Finnish (Suomi) | English Meaning |\n|---|---|---|\n`;
      items.forEach((it, idx) => {
        md += `| ${idx + 1} | **${it.fi}** | ${it.en} |\n`;
      });
      downloadTextFile(`walk-listen-${ep.id}-${today}.md`, md);
      toast("⬇️ Exported Walk & Listen Markdown sheet for Goodnotes!", "success");
      return;
    }
    const win = window.open("", "_blank", "width=880,height=760");
    if (!win) {
      toast("Pop-up blocked — use Markdown export or allow pop-ups.", "warning");
      return;
    }
    const rows = items
      .map((it, i) => `<tr><td>${i + 1}</td><td><strong>${esc(it.fi)}</strong></td><td>${esc(it.en)}</td></tr>`)
      .join("");
    win.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(ep.title)} — Goodnotes Study Sheet</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, "Inter", sans-serif; color: #0A192F; padding: 26px; max-width: 860px; margin: 0 auto; }
        h1 { color: #003580; font-size: 20px; border-bottom: 3px solid #003580; padding-bottom: 8px; }
        table { width: 100%; border-collapse: collapse; margin-top: 14px; font-size: 13.5px; }
        th { background: #0A192F; color: #fff; padding: 9px; text-align: left; }
        td { border: 1px solid #CBD5E1; padding: 8px 10px; }
        @media print { .no-print { display: none; } }
      </style></head><body>
      <div class="no-print" style="text-align:right;margin-bottom:12px;">
        <button onclick="window.print()" style="background:#003580;color:#fff;border:none;padding:8px 16px;border-radius:8px;font-weight:700;cursor:pointer;">🖨️ Print / Save PDF to Goodnotes</button>
      </div>
      <h1>🎧 ${esc(ep.title)} (${items.length} Items • ${today})</h1>
      <table><thead><tr><th>#</th><th>Finnish (Suomi)</th><th>English Meaning</th></tr></thead><tbody>${rows}</tbody></table>
    </body></html>`);
    win.document.close();
  }

  /* ---------- SECURE API CLIENT ---------- */
  async function flApi(path, opts) {
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timeoutMs = (opts && opts.timeoutMs) ? opts.timeoutMs : 35000;
    const fetchOpts = Object.assign({}, opts || {});
    delete fetchOpts.timeoutMs;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const res = await fetch(
        path,
        Object.assign({ credentials: "same-origin", signal: controller ? controller.signal : undefined }, fetchOpts)
      );
      const data = await res.json().catch(() => ({ error: "BAD_RESPONSE", message: "Unexpected server response." }));
      if (!res.ok) {
        if (res.status === 401) {
          document.getElementById("studio-shell")?.classList.add("hidden");
          document.getElementById("signin-gate")?.classList.remove("hidden");
        }
        const err = new Error(data.message || data.error || `HTTP ${res.status}`);
        err.code = data.error || `HTTP_${res.status}`;
        throw err;
      }
      if (data.usage && state.status) state.status.usage = data.usage;
      return data;
    } catch (e) {
      if (e && e.name === "AbortError") {
        const err = new Error("Request timed out. Please try again — your data is safe.");
        err.code = "API_TIMEOUT";
        throw err;
      }
      throw e;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function refreshStatus() {
    try {
      state.status = await flApi("/api/finnish-lab/status");
    } catch (_) {
      state.status = { ok: false, usage: { used: 0, limit: 60, remaining: 60 } };
    }
  }

  async function refreshRole() {
    try {
      const r = await flApi("/api/finnish-lab/role");
      state.role = r.role || "guest";
      state.userEmail = r.email || "";
      state.userName = r.name || "";
      if (state.userEmail && DB.setActiveUser) {
        DB.setActiveUser(state.userEmail);
      }
      state.studentEnabled = r.student_enabled !== false;
      state.emailDeliveryConfigured = Boolean(r.email_delivery_configured);
      if (r.invite_code) state.inviteCode = r.invite_code;
      if (state.role === "admin") {
        await refreshAdminUsers();
      }
    } catch (_) {
      state.role = "guest";
    } finally {
      state.roleLoaded = true;
    }
  }

  async function refreshAdminUsers() {
    if (state.role !== "admin") return;
    try {
      const res = await flApi("/api/finnish-lab/admin/users");
      state.adminUsers = res.users || [];
      state.emailDeliveryConfigured = Boolean(res.email_delivery_configured);
    } catch (_) {}
  }

  async function autoPullSync() {
    if (state.role === "guest" || !state.userEmail) return;
    try {
      const r = await flApi("/api/finnish-lab/sync");
      if (r && r.has_snapshot && r.snapshot) {
        if (Array.isArray(r.snapshot.userMemory) && r.snapshot.userMemory.length) {
          const merged = Array.from(new Set([...getUserMemoryList(), ...r.snapshot.userMemory])).slice(0, 15);
          saveUserMemoryList(merged);
        }
        const cloudConvs = (r.snapshot.conversations || []).length;
        const localConvs = (state.conversations || []).length;
        // Import if cloud has conversations or local is empty
        if (cloudConvs > 0 && cloudConvs >= localConvs) {
          await DB.importAllData(r.snapshot);
          await loadAllData();
          renderActiveView();
        } else if (localConvs > cloudConvs) {
          scheduleAutoSync();
        }
      }
    } catch (_) {}
  }

  function scheduleAutoSync() {
    if (state.role === "guest" || !state.userEmail) return;
    if (state.autoSyncTimer) clearTimeout(state.autoSyncTimer);
    state.autoSyncTimer = setTimeout(async () => {
      try {
        const snap = await DB.exportAllData();
        snap.userMemory = getUserMemoryList();
        await flApi("/api/finnish-lab/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ snapshot: snap }),
        });
      } catch (_) {}
    }, 1800);
  }

  async function refreshAuthAndSync() {
    await refreshRole();
    await loadAllData();
    if (state.role !== "guest") {
      await Promise.all([refreshStatus(), autoPullSync()]);
    }
    renderActiveView();
  }

  /* ---------- AUDIO RECORDING (ATTACHES CLEANLY INTO INPUT BAR) ---------- */
  let _recAudioCtx = null;
  let _recRafId = null;

  function stopRecVisualizer() {
    if (_recRafId) { cancelAnimationFrame(_recRafId); _recRafId = null; }
    if (_recAudioCtx) { try { _recAudioCtx.close(); } catch (_) {} _recAudioCtx = null; }
  }

  async function startRecording() {
    if (state.isRecording) return;
    if (state.isLiveTranslating) stopLiveTranslation();
    stopActiveAudio(true);
    stopPodcastPlayback(true);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      toast("Microphone not supported here. You can type or attach an audio file.", "warning");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/mp4")
        ? "audio/mp4"
        : "audio/webm";
      const rec = new MediaRecorder(stream, { mimeType });
      state.mediaRecorder = rec;
      state.mediaChunks = [];
      state.isRecording = true;
      state.recordStartMs = Date.now();
      rec._cancelRecording = false;

      rec.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) state.mediaChunks.push(ev.data); };
      rec.onstop = async () => {
        stopRecVisualizer();
        stream.getTracks().forEach((t) => t.stop());
        clearInterval(state.recordTimer);
        state.isRecording = false;
        const wasCancelled = Boolean(rec._cancelRecording);
        const cleanMime = (rec.mimeType || "audio/webm").split(";")[0];
        const blob = new Blob(state.mediaChunks, { type: cleanMime });
        if (wasCancelled || blob.size < 600) {
          renderActiveView();
          return;
        }
        // Send spoken audio directly to Bilingual Voice Coach straight in Chat!
        await sendChatVoiceCoachAudio(blob, cleanMime);
      };

      rec.start();
      state.recordTimer = setInterval(() => {
        const sec = Math.floor((Date.now() - state.recordStartMs) / 1000);
        const mm = String(Math.floor(sec / 60)).padStart(2, "0");
        const ss = String(sec % 60).padStart(2, "0");
        document.querySelectorAll(".fl-rec-timer").forEach((el) => { el.textContent = `${mm}:${ss}`; });
      }, 300);
      renderActiveView();

      // Live 16-bar real-time voice waveform visualizer inside Chat composer
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          const ctx = new AC();
          if (ctx.state === "suspended") await ctx.resume().catch(() => {});
          if (ctx.state === "running") {
            const src = ctx.createMediaStreamSource(stream);
            const analyser = ctx.createAnalyser();
            analyser.fftSize = 64;
            src.connect(analyser);
            _recAudioCtx = ctx;
            const freqData = new Uint8Array(analyser.frequencyBinCount);
            const animateBars = () => {
              if (!state.isRecording) return;
              analyser.getByteFrequencyData(freqData);
              const bars = document.querySelectorAll("#fl-live-wave-bars span");
              for (let i = 0; i < bars.length; i++) {
                const v = freqData[i % freqData.length] || 0;
                const h = Math.max(5, Math.min(28, Math.round(5 + (v / 255) * 24)));
                bars[i].style.height = `${h}px`;
              }
              _recRafId = requestAnimationFrame(animateBars);
            };
            _recRafId = requestAnimationFrame(animateBars);
          }
        }
      } catch (_) {}
    } catch (_) {
      toast("Microphone permission denied.", "error");
    }
  }

  function stopRecording(cancel) {
    if (state.mediaRecorder && state.isRecording) {
      if (cancel) state.mediaRecorder._cancelRecording = true;
      else primeVcAudio(); // Unlock iOS Safari audio synchronously inside the Send tap!
      try { state.mediaRecorder.stop(); } catch (_) {}
    }
  }

  async function sendChatVoiceCoachAudio(audioBlob, cleanMime) {
    if (!audioBlob || audioBlob.size < 600) return;
    state.isSending = true;
    state.sendingLabel = "Listening & checking your Finnish...";
    renderActiveView();
    scrollChatsToBottom(true);
    try {
      const b64 = await blobToBase64(audioBlob);
      const conv = await ensureActiveConv("Finnish Chat");
      const settings = DB.getSettings();
      const hist = (conv.messages || [])
        .filter((m) => !m.isLiveSubtitle && !m.isError)
        .slice(-4)
        .map((m) => ({ role: m.role, text: (m.text || "").slice(0, 280) }));

      const res = await flApi("/api/finnish-lab/voice-coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: "",
          attachments: [{ mime_type: cleanMime || "audio/webm", data_base64: b64 }],
          history: hist,
          level: settings.level || "A1",
          voice: state.podcastVoice || "fi-FI-NooraNeural",
        }),
        timeoutMs: 45000,
      });
      state.isSending = false;
      state.sendingLabel = "";
      if (res && res.ok) {
        const heard = res.heard || "(Spoken Finnish)";
        const reply = res.display_text || "Nice try! Try saying that once more slowly.";
        conv.messages.push({ id: DB.uid("msg"), role: "user", text: heard, isVoiceTurn: true, at: new Date().toISOString() });
        conv.messages.push({
          id: DB.uid("msg"),
          role: "assistant",
          text: reply,
          finnishTts: reply,
          isVoiceCoach: true,
          coachAudioUrl: res.audio_url || "",
          at: new Date().toISOString(),
        });
        await DB.saveConversation(conv);
        scheduleAutoSync();
        renderActiveView();
        scrollChatsToBottom(true);
        // Automatically talk back in English + Native Finnish (unless Silent Live is active)
        if (res.audio_url && !state.isLiveTranslating) {
          playVcAudioUrl(res.audio_url);
        }
      } else {
        toast((res && res.message) || "Could not process voice. Please try again.", "error");
        renderActiveView();
      }
    } catch (err) {
      state.isSending = false;
      state.sendingLabel = "";
      toast((err && err.message) || "Voice Coach error. Please try again.", "error");
      renderActiveView();
    }
  }

  /* ---------- SMART SCENARIO-AWARE LIVE LISTEN & STANDBY 15s BUFFER (v117.0) ---------- */
  async function sendLiveAudioChunk(blobOrBlobs, cleanMime, isTeacherAsked) {
    const rawList = Array.isArray(blobOrBlobs) ? blobOrBlobs : [blobOrBlobs];
    const validBlobs = rawList.filter((b) => b && b.size >= 1400);
    if (!validBlobs.length) {
      if (isTeacherAsked) {
        toast("No classroom audio buffered yet — wait 2–3 seconds and tap again.", "info");
      }
      return;
    }
    try {
      state.liveCapturing = Boolean(isTeacherAsked);
      const attachments = [];
      for (const b of validBlobs.slice(-2)) {
        const b64 = await blobToBase64(b);
        attachments.push({ mime_type: cleanMime, data_base64: b64 });
      }
      const conv = await ensureActiveConv("Live Class Subtitles");
      const settings = DB.getSettings();

      const recentLiveHistory = [];
      for (const m of (conv.messages || []).filter((x) => x.isLiveSubtitle).slice(-3)) {
        recentLiveHistory.push({
          role: m.role,
          text: (m.text || "").slice(0, 240),
          attachments: [],
        });
      }

      state.liveInterimText = isTeacherAsked
        ? "Analyzing teacher's question (last 15s)..."
        : "Translating teacher silently...";
      renderLiveBannerOnly();
      if (isTeacherAsked) renderActiveView();

      const promptMsg = isTeacherAsked
        ? "URGENT CLASSROOM QUESTION: The Finnish teacher just called on the student in this last 15-second audio clip (clips are in chronological order). " +
          "Focus on the MOST RECENT question or instruction addressed to the student. " +
          "Transcribe what the teacher asked in Finnish, translate to clear English, and give 3 natural, ready-to-say A1 Finnish answers specifically answering that exact question. " +
          "If truly only silence or room noise with zero speech, reply ONLY [SILENCE]."
        : "Listen carefully to this live Finnish classroom audio clip (the teacher may be across the room). " +
          "Transcribe what was said in Finnish, translate to English, and give 2-3 ready short A1 Finnish replies. " +
          "If truly only silence or room noise with zero speech, reply ONLY [SILENCE].";

      const resp = await flApi("/api/finnish-lab/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: promptMsg,
          mode: "live_translate",
          level: settings.level || "A1",
          roast_mode: false,
          history: recentLiveHistory,
          attachments,
        }),
      });
      state.liveCapturing = false;
      const reply = (resp && resp.reply ? resp.reply : "").trim();
      if (!reply || reply.toUpperCase().includes("[SILENCE]")) {
        if (state.isLiveTranslating) {
          state.liveInterimText =
            (state.liveMode || "standby") === "standby"
              ? "Standby active • 15s buffer ready (0 quota used)"
              : "Listening live...";
          renderLiveBannerOnly();
        }
        if (isTeacherAsked) {
          toast("Heard only room noise in the last 15s — try tapping again right after she speaks.", "info");
          renderActiveView();
        }
        return;
      }
      conv.messages.push({
        id: DB.uid("msg"),
        role: "assistant",
        text: reply,
        isLiveSubtitle: true,
        isTeacherQuestion: Boolean(isTeacherAsked),
        finnishTts: resp.finnish_tts || "",
        at: new Date().toISOString(),
      });
      await DB.saveConversation(conv);
      scheduleAutoSync();
      if (state.isLiveTranslating) {
        state.liveInterimText =
          (state.liveMode || "standby") === "standby"
            ? "Standby active • 15s buffer ready (0 quota used)"
            : "Listening live...";
      }
      renderActiveView();
      renderSidePanel();
      const trEl = document.getElementById("fl-live-transcript");
      if (trEl) trEl.scrollTop = trEl.scrollHeight;
      scrollChatsToBottom(false);
    } catch (err) {
      state.liveCapturing = false;
      if (state.isLiveTranslating) {
        state.liveInterimText = `${(err && err.message ? err.message : "Retrying...").slice(0, 60)}`;
        renderLiveBannerOnly();
      }
      if (isTeacherAsked) renderActiveView();
    }
  }

  async function startRollingLiveListen() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      toast("Microphone not supported in this browser.", "error");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      state.liveStream = stream;
      state.isLiveTranslating = true;
      state.liveRingBuffer = [];
      const isStandby = (state.liveMode || "standby") === "standby";
      state.liveInterimText = isStandby
        ? "Standby active • 15s buffer ready (0 quota used)"
        : "Listening live...";
      renderActiveView();

      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/mp4")
        ? "audio/mp4"
        : "audio/webm";
      const cleanMime = mimeType.split(";")[0];

      // Smart VAD with iOS Safari AudioContext.resume() fix
      let analyser = null;
      let freqBuf = null;
      let vadReady = false;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          const ctx = new AC();
          if (ctx.state === "suspended") {
            await ctx.resume().catch(() => {});
          }
          if (ctx.state === "running") {
            const src = ctx.createMediaStreamSource(stream);
            analyser = ctx.createAnalyser();
            analyser.fftSize = 512;
            src.connect(analyser);
            freqBuf = new Uint8Array(analyser.frequencyBinCount);
            state.liveAudioCtx = ctx;
            vadReady = true;
          }
        }
      } catch (_) {}

      const getVolume = () => {
        if (!vadReady || !analyser || !freqBuf) return 15;
        analyser.getByteTimeDomainData(freqBuf);
        let sum = 0;
        for (let i = 0; i < freqBuf.length; i++) {
          const d = freqBuf[i] - 128;
          sum += d * d;
        }
        return Math.sqrt(sum / freqBuf.length);
      };

      const recordOneUtterance = () => {
        if (!state.isLiveTranslating || !state.liveStream) return;
        const chunks = [];
        let rec;
        try {
          rec = new MediaRecorder(state.liveStream, { mimeType });
        } catch (_) {
          rec = new MediaRecorder(state.liveStream);
        }
        state.liveChunkRecorder = rec;
        let heardSpeech = !vadReady;
        let speechStartMs = heardSpeech ? Date.now() : 0;
        let lastLoudMs = Date.now();
        const chunkStartMs = Date.now();
        let peakVol = 0;
        let flushAsTeacherAsked = false;

        rec.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
        rec.onstop = () => {
          const blob = new Blob(chunks, { type: cleanMime });
          const curMode = state.liveMode || "standby";
          if (flushAsTeacherAsked) {
            const prevClip = state.liveRingBuffer.length ? state.liveRingBuffer[state.liveRingBuffer.length - 1] : null;
            const payloadClips = prevClip ? [prevClip, blob] : [blob];
            state.liveRingBuffer = [];
            sendLiveAudioChunk(payloadClips, cleanMime, true);
            return;
          }
          if (curMode === "standby") {
            // Keep rolling last 2 complete 7s clips in RAM (zero API calls!)
            if (blob.size >= 1200) {
              state.liveRingBuffer.push(blob);
              if (state.liveRingBuffer.length > 2) state.liveRingBuffer.shift();
            }
            return;
          }
          // Live Subtitles mode: send when audible speech detected
          if (heardSpeech || peakVol > 0.45 || !vadReady) {
            sendLiveAudioChunk(blob, cleanMime, false);
          }
        };
        rec.start();

        const cutAndRestart = (forceSend, asTeacherAsked) => {
          if (state.liveVadInterval) {
            clearInterval(state.liveVadInterval);
            state.liveVadInterval = null;
          }
          if (forceSend) heardSpeech = true;
          if (asTeacherAsked) flushAsTeacherAsked = true;
          if (rec.state === "recording") {
            try { rec.stop(); } catch (_) {}
          }
          if (state.isLiveTranslating) recordOneUtterance();
        };
        state.liveForceCutFn = () => cutAndRestart(true, false);
        state.liveTeacherAskedFn = () => cutAndRestart(true, true);

        if (state.liveVadInterval) clearInterval(state.liveVadInterval);
        state.liveVadInterval = setInterval(() => {
          if (!state.isLiveTranslating || rec.state !== "recording") {
            clearInterval(state.liveVadInterval);
            state.liveVadInterval = null;
            return;
          }
          const now = Date.now();
          const elapsed = now - chunkStartMs;
          const curMode = state.liveMode || "standby";

          if (curMode === "standby") {
            // Clean 7-second rolling ring buffer segments (zero API calls, ~14-21s memory)
            if (elapsed >= 7000) {
              cutAndRestart(false, false);
            }
            return;
          }

          const vol = getVolume();
          if (vol > peakVol) peakVol = vol;
          if (vol > 0.55) {
            if (!heardSpeech) {
              heardSpeech = true;
              speechStartMs = now;
              state.liveInterimText = "Hearing teacher...";
              renderLiveBannerOnly();
            }
            lastLoudMs = now;
          }
          const silenceAfterSpeech = heardSpeech ? now - lastLoudMs : 0;
          const speechDur = heardSpeech ? now - speechStartMs : 0;

          // Gentle 10-second rolling window for 15-45 min classes (stays safely inside free RPM)
          const shouldCutForPause = vadReady && heardSpeech && speechDur >= 1800 && silenceAfterSpeech >= 1500;
          const shouldCutMaxSpeech = heardSpeech && speechDur >= 10000;
          const shouldFallbackCut = !vadReady && elapsed >= 10000;
          const shouldResetSilent = vadReady && !heardSpeech && elapsed >= 10000;

          if (shouldCutForPause || shouldCutMaxSpeech || shouldFallbackCut || shouldResetSilent) {
            cutAndRestart(false, false);
          }
        }, 200);
      };

      recordOneUtterance();
    } catch (_) {
      toast("Microphone permission denied.", "error");
      stopLiveTranslation();
    }
  }

  function isTeacherQuestionOrName(fiText) {
    const raw = String(fiText || "").trim();
    if (raw.length < 3) return false;
    const low = raw.toLowerCase();
    if (raw.includes("?")) return true;
    const myName = ((DB.getSettings().userName || "").trim().split(/\s+/)[0] || "").toLowerCase();
    if (myName.length >= 3 && low.includes(myName)) return true;
    if (/\b(mikä|mitä|missä|mistä|mihin|milloin|miksi|kuka|kenen|ketä|kuinka|paljonko|miten|millainen|minkä|minkälainen|kerro|vastaa|sano)\b/i.test(low)) {
      return true;
    }
    if (/\b[a-zäöå]{2,}(ko|kö)\b/i.test(low)) {
      return true;
    }
    return false;
  }

  async function acquireLiveWakeLock() {
    try {
      if (navigator.wakeLock && typeof navigator.wakeLock.request === "function") {
        state.liveWakeLock = await navigator.wakeLock.request("screen");
      }
    } catch (_) {}
  }

  function releaseLiveWakeLock() {
    try {
      if (state.liveWakeLock) {
        state.liveWakeLock.release().catch(() => {});
        state.liveWakeLock = null;
      }
    } catch (_) {}
  }

  function toggleLiveTranslation() {
    if (state.isLiveTranslating) {
      stopLiveTranslation();
      return;
    }
    if (state.isRecording) stopRecording();
    // CRITICAL: Mute & cancel all audio before entering Silent Classroom Live mode!
    stopActiveAudio(true);
    stopPodcastPlayback(true);
    state.livePanelOpen = true;
    state.liveMode = "subtitles";
    state.liveLastHeard = "";
    state.liveLastAutoSentAt = 0;
    acquireLiveWakeLock();

    // On iOS / iPadOS / Safari where continuous webkitSpeechRecognition pauses, use hands-free rolling MediaRecorder
    const ua = navigator.userAgent || "";
    const isIOSOrSafari =
      /iPad|iPhone|iPod/.test(ua) ||
      (navigator.maxTouchPoints > 1 && /Mac/i.test(ua)) ||
      (/Safari/.test(ua) && !/Chrome|Chromium|Edg/.test(ua));
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (isIOSOrSafari || !SR) {
      startRollingLiveListen();
      return;
    }

    try {
      const rec = new SR();
      rec.lang = "fi-FI";
      rec.continuous = true;
      rec.interimResults = true;
      state.liveRecognition = rec;
      state.isLiveTranslating = true;
      state.liveInterimText = "Hands-free listening silently (0 quota until a question is heard)…";

      state.liveTeacherAskedFn = () => {
        const txt = (state.liveLastHeard || "").trim();
        if (!txt) {
          toast("Still listening — wait for the teacher to speak.", "info");
          return;
        }
        state.liveInterimText = "Answering silently…";
        renderLiveBannerOnly();
        sendMessage(txt, { mode: "quick_class", silentLive: true });
      };

      rec.onresult = (ev) => {
        let interim = "";
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const transcript = (ev.results[i][0].transcript || "").trim();
          if (!transcript) continue;
          if (ev.results[i].isFinal && transcript.length > 2) {
            state.liveLastHeard = transcript;
            const now = Date.now();
            if (isTeacherQuestionOrName(transcript) && now - (state.liveLastAutoSentAt || 0) > 3500) {
              state.liveLastAutoSentAt = now;
              state.liveInterimText = "Question detected — preparing silent A1/A2 answer…";
              renderLiveBannerOnly();
              sendMessage(transcript, { mode: "quick_class", silentLive: true });
            } else {
              state.liveInterimText = `Heard (0 quota): "${transcript}"`;
              renderLiveBannerOnly();
            }
          } else {
            interim += transcript + " ";
          }
        }
        if (interim.trim()) {
          state.liveLastHeard = interim.trim();
          state.liveInterimText = `Listening: "${interim.trim()}"`;
          renderLiveBannerOnly();
        }
      };

      rec.onerror = (ev) => {
        if (ev.error === "not-allowed") {
          toast("Microphone permission denied.", "error");
          stopLiveTranslation();
        } else if (ev.error !== "no-speech") {
          stopLiveTranslation();
          startRollingLiveListen();
        }
      };

      rec.onend = () => {
        if (state.isLiveTranslating) {
          try {
            rec.start();
          } catch (_) {
            setTimeout(() => {
              if (state.isLiveTranslating && state.liveRecognition) {
                try { state.liveRecognition.start(); } catch (__) {}
              }
            }, 350);
          }
        }
      };

      rec.start();
      renderActiveView();
    } catch (_) {
      startRollingLiveListen();
    }
  }

  function stopLiveTranslation() {
    state.isLiveTranslating = false;
    state.liveInterimText = "";
    releaseLiveWakeLock();
    if (state.liveVadInterval) {
      clearInterval(state.liveVadInterval);
      state.liveVadInterval = null;
    }
    if (state.liveChunkTimer) {
      clearTimeout(state.liveChunkTimer);
      state.liveChunkTimer = null;
    }
    if (state.liveChunkRecorder) {
      try {
        if (state.liveChunkRecorder.state === "recording") state.liveChunkRecorder.stop();
      } catch (_) {}
      state.liveChunkRecorder = null;
    }
    if (state.liveAudioCtx) {
      try { state.liveAudioCtx.close(); } catch (_) {}
      state.liveAudioCtx = null;
    }
    if (state.liveStream) {
      try { state.liveStream.getTracks().forEach((t) => t.stop()); } catch (_) {}
      state.liveStream = null;
    }
    if (state.liveRecognition) {
      try { state.liveRecognition.onend = null; state.liveRecognition.stop(); } catch (_) {}
      state.liveRecognition = null;
    }
    renderActiveView();
  }

  function renderLiveBannerOnly() {
    const el = document.getElementById("fl-live-interim");
    if (el) el.textContent = state.liveInterimText || "Listening silently for Finnish...";
  }

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const res = String(reader.result || "");
        resolve(res.includes(",") ? res.split(",")[1] : res);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  function compressImageDataUrl(dataUrl, maxDim, quality) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        try {
          let w = img.width || 1;
          let h = img.height || 1;
          if (w > maxDim || h > maxDim) {
            const scale = maxDim / Math.max(w, h);
            w = Math.max(1, Math.round(w * scale));
            h = Math.max(1, Math.round(h * scale));
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          const out = canvas.toDataURL("image/jpeg", quality);
          resolve(out);
        } catch (_) {
          resolve(dataUrl);
        }
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  }

  async function fileToAttachment(file) {
    if (!file) return null;
    if (file.size > 18 * 1024 * 1024) {
      toast("File exceeds 18 MB limit.", "error");
      return null;
    }
    const rawB64 = await blobToBase64(file);
    let mime = file.type || "image/jpeg";
    if (mime.startsWith("image/")) {
      // Keep textbook & handwritten notes razor-sharp for accurate Finnish OCR
      const rawUrl = `data:${mime};base64,${rawB64}`;
      const compressedUrl = await compressImageDataUrl(rawUrl, 1600, 0.88);
      const thumbUrl = await compressImageDataUrl(compressedUrl, 800, 0.80);
      const compB64 = compressedUrl.includes(",") ? compressedUrl.split(",")[1] : rawB64;
      return {
        id: DB.uid("att"),
        name: file.name || "photo.jpg",
        mime_type: "image/jpeg",
        data_base64: compB64,
        previewUrl: compressedUrl,
        thumbUrl,
      };
    }
    return { id: DB.uid("att"), name: file.name || "file", mime_type: mime, data_base64: rawB64, previewUrl: null };
  }

  function compactAttachmentsForStorage(atts) {
    return (atts || []).map((a) => {
      const m = a.mime_type || "";
      if (m.startsWith("audio/")) {
        // Never bloat phone storage with raw audio clips after Gemini replies
        return { id: a.id, name: a.name || "Audio clip", mime_type: m, refLabel: a.refLabel || "" };
      }
      if (m.startsWith("image/")) {
        // Keep only a lightweight ~25 KB thumbnail in IndexedDB history
        const thumb = a.thumbUrl || a.previewUrl || null;
        return { id: a.id, name: a.name || "Photo", mime_type: "image/jpeg", previewUrl: thumb, refLabel: a.refLabel || "" };
      }
      // PDFs / other docs: keep metadata badge only in local history
      return { id: a.id, name: a.name || "Document", mime_type: m, refLabel: a.refLabel || "" };
    });
  }

  /* ---------- DATA & CONVERSATION ---------- */
  async function loadAllData() {
    const [convs, cards, notes] = await Promise.all([
      DB.listConversations(),
      DB.listFlashcards(),
      DB.listNotes(),
    ]);
    state.conversations = convs;
    state.flashcards = cards;
    state.notes = notes;
    if (!state.activeConvId && convs.length > 0) state.activeConvId = convs[0].id;
    if (!state.currentReading) state.currentReading = CURR.SAMPLE_READINGS[0];
    if (!state.currentListening) state.currentListening = CURR.SAMPLE_LISTENING[0];
  }

  function getActiveConv() {
    return state.conversations.find((c) => c.id === state.activeConvId) || null;
  }

  async function ensureActiveConv(title) {
    let conv = getActiveConv();
    if (!conv) {
      conv = await DB.saveConversation({ title: title || "Finnish Chat", kind: "chat", messages: [] });
      state.conversations.unshift(conv);
      state.activeConvId = conv.id;
    }
    return conv;
  }

  async function sendMessage(text, opts) {
    if (state.isSending && !(opts && opts.silentLive)) return;
    const options = opts || {};
    const msgText = (text || "").trim();
    const atts = options.attachments ? options.attachments.slice() : state.pendingAttachments.slice();
    if (!msgText && atts.length === 0) return;

    const hasAudio = atts.some((a) => (a.mime_type || "").startsWith("audio/"));
    const hasImageOrPdf = atts.some((a) => (a.mime_type || "").startsWith("image/") || a.mime_type === "application/pdf");

    let mode = options.mode;
    if (!mode) {
      if (hasAudio && hasImageOrPdf) mode = "teacher_recording";
      else if (hasAudio) mode = "teacher_recording";
      else mode = "quick_answer";
    }

    const aiPrompt =
      msgText ||
      (hasAudio && hasImageOrPdf
        ? "Listen carefully to the attached audio AND read the attached question paper/photo. Answer the questions based on what is heard and shown, with simple Finnish answers and English meanings."
        : hasAudio
        ? "Transcribe the Finnish audio, translate into clear English, explain simply, and suggest a short A1 Finnish answer."
        : "Read this photo/PDF, translate it to English, and help me understand and answer it.");

    const conv = await ensureActiveConv(msgText ? msgText.slice(0, 42) : hasAudio ? "Audio & Questions" : "Photo Question");
    const settings = DB.getSettings();

    // Assign sequential labels (Picture #1, Picture #2, PDF #1, Audio #1) & cache in RAM for follow-ups
    let picCount = 0, pdfCount = 0, audCount = 0;
    for (const m of conv.messages || []) {
      for (const a of m.attachments || []) {
        const mt = a.mime_type || "";
        if (mt.startsWith("image/")) picCount++;
        else if (mt === "application/pdf") pdfCount++;
        else if (mt.startsWith("audio/")) audCount++;
      }
    }
    const newRefLabels = [];
    for (const a of atts) {
      const mt = a.mime_type || "";
      if (mt.startsWith("image/")) {
        picCount++;
        a.refLabel = `Picture #${picCount}`;
      } else if (mt === "application/pdf") {
        pdfCount++;
        a.refLabel = `PDF #${pdfCount}`;
      } else if (mt.startsWith("audio/")) {
        audCount++;
        a.refLabel = `Audio #${audCount}`;
      } else {
        a.refLabel = a.name || "File";
      }
      newRefLabels.push(a.refLabel);
      if ((mt.startsWith("image/") || mt === "application/pdf") && a.data_base64) {
        state.sessionMediaMap[a.id] = { mime_type: mt, data_base64: a.data_base64, refLabel: a.refLabel };
      }
    }

    const aiPromptWithRefs = newRefLabels.length
      ? `[Attached: ${newRefLabels.join(", ")}]\n${aiPrompt}`
      : aiPrompt;

    // Build history and re-attach earlier photos/PDFs from RAM cache (or saved thumbnail fallback) so Gemini sees "1st picture" etc.!
    let historyMediaAttached = 0;
    const history = options.silentLive
      ? []
      : (conv.messages || []).slice(-10).map((m) => {
          const histAtts = [];
          const labels = [];
          for (const a of (m.attachments || []).slice(0, 2)) {
            if (a.refLabel) labels.push(a.refLabel);
            const mt = a.mime_type || "";
            if (historyMediaAttached >= 4) continue;
            const cached = a.id ? state.sessionMediaMap[a.id] : null;
            if (cached && cached.data_base64) {
              histAtts.push({ mime_type: cached.mime_type, data_base64: cached.data_base64 });
              historyMediaAttached++;
            } else if (mt.startsWith("image/") && a.previewUrl && a.previewUrl.startsWith("data:image/")) {
              const b64 = a.previewUrl.includes(",") ? a.previewUrl.split(",")[1] : "";
              if (b64) {
                histAtts.push({ mime_type: "image/jpeg", data_base64: b64 });
                historyMediaAttached++;
              }
            }
          }
          const prefix = labels.length ? `[Attached: ${labels.join(", ")}]\n` : "";
          return {
            role: m.role,
            text: prefix + (m.text || ""),
            attachments: histAtts,
          };
        });

    const userMsg = {
      id: DB.uid("msg"),
      role: "user",
      text: options.silentLive ? `🌐 ${msgText}` : (msgText || (hasAudio && hasImageOrPdf ? "🎙️ Audio + 📄 Question Paper" : hasAudio ? "🎙️ Audio Clip" : "📷 Photo / PDF")),
      attachments: compactAttachmentsForStorage(atts),
      at: new Date().toISOString(),
    };
    conv.messages.push(userMsg);
    if (conv.messages.length === 1 && msgText) conv.title = msgText.slice(0, 44);
    if (!options.keepAttachments) state.pendingAttachments = [];
    await DB.saveConversation(conv);

    state.isSending = true;
    renderActiveView();
    renderSidePanel();
    scrollChatsToBottom();

    try {
      capturePersonalMemory(msgText);
      const userMemory = getUserMemoryList();
      const resp = await flApi("/api/finnish-lab/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: aiPromptWithRefs,
          mode,
          level: settings.level || "A1",
          roast_mode: isRoastEnabled(),
          user_name: (state.userName || "").replace(/\s*\(Admin\)/i, "").trim(),
          user_memory: userMemory,
          history,
          attachments: atts.map((a) => ({ mime_type: a.mime_type, data_base64: a.data_base64 })),
        }),
      });

      const roastBanner = detectMistakeInReply(resp.reply, mode, msgText) ? getRoastLine(true) : "";
      conv.messages.push({
        id: DB.uid("msg"),
        role: "assistant",
        text: resp.reply,
        roastBanner,
        finnishTts: resp.finnish_tts || "",
        at: new Date().toISOString(),
      });
      await DB.saveConversation(conv);
      DB.touchStudyStreak();
      scheduleAutoSync();
      // Silently pre-warm Finnish human voice in background so tapping Sound plays in 0ms!
      prewarmFinnishAudio(resp.finnish_tts || resp.reply);
    } catch (err) {
      conv.messages.push({
        id: DB.uid("msg"),
        role: "assistant",
        text: `⚠️ **${err.code || "Error"}:** ${err.message}`,
        isError: true,
        at: new Date().toISOString(),
      });
      await DB.saveConversation(conv);
    } finally {
      state.isSending = false;
      renderActiveView();
      renderSidePanel();
      scrollChatsToBottom();
    }
  }

  function scrollChatsToBottom(instant) {
    setTimeout(() => {
      const stage = document.getElementById("fl-chat-stage");
      if (stage) {
        stage.scrollTo({ top: stage.scrollHeight, behavior: instant ? "auto" : "smooth" });
      }
      document.querySelectorAll(".fl-side-messages").forEach((el) => { el.scrollTop = el.scrollHeight; });
      updateScrollDownButton();
    }, 45);
  }

  function updateScrollDownButton() {
    const btn = document.getElementById("fl-scroll-down-btn");
    const stage = document.getElementById("fl-chat-stage");
    if (!btn || !stage || state.mode !== "chat") {
      if (btn) btn.classList.add("hidden");
      return;
    }
    const distFromBottom = stage.scrollHeight - (stage.scrollTop + stage.clientHeight);
    btn.classList.toggle("hidden", distFromBottom < 120);
  }

  /* ---------- CROP / ROTATE MODAL ---------- */
  function openCropModal(listName, idx) {
    const list = listName === "hw" ? state.hwAttachments : state.pendingAttachments;
    const att = list[idx];
    if (!att || !att.previewUrl) return;
    state.cropTarget = { listName, idx, angle: 0, cropMargin: 0 };
    renderCropModal();
  }

  function renderCropModal() {
    let modal = document.getElementById("fl-crop-modal");
    if (!state.cropTarget) { if (modal) modal.remove(); return; }
    const list = state.cropTarget.listName === "hw" ? state.hwAttachments : state.pendingAttachments;
    const att = list[state.cropTarget.idx];
    if (!att) return;
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "fl-crop-modal";
      modal.className = "fl-modal-backdrop";
      document.body.appendChild(modal);
    }
    modal.innerHTML = `
      <div class="fl-modal-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <strong style="color:#fff;">✂️ Rotate &amp; Crop</strong>
          <button type="button" class="fl-btn sm" id="fl-crop-close">✕</button>
        </div>
        <div style="text-align:center;background:#030d1d;padding:10px;border-radius:10px;margin-bottom:10px;">
          <canvas id="fl-crop-canvas" style="max-width:100%;max-height:320px;border-radius:6px;"></canvas>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px;">
          <button type="button" class="fl-btn sm" id="fl-crop-rot-l">↺ -90°</button>
          <button type="button" class="fl-btn sm" id="fl-crop-rot-r">↻ +90°</button>
          <label style="font-size:0.78rem;color:#cbd5e1;margin-left:auto;">Crop: <input type="range" id="fl-crop-range" min="0" max="25" value="${state.cropTarget.cropMargin}" /></label>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" class="fl-btn" id="fl-crop-cancel">Cancel</button>
          <button type="button" class="fl-btn primary" id="fl-crop-apply">✓ Apply</button>
        </div>
      </div>
    `;
    const canvas = document.getElementById("fl-crop-canvas");
    const img = new Image();
    img.onload = () => drawCropped(canvas, img, state.cropTarget.angle, state.cropTarget.cropMargin);
    img.src = att.previewUrl;
    document.getElementById("fl-crop-close").onclick = () => { state.cropTarget = null; renderCropModal(); };
    document.getElementById("fl-crop-cancel").onclick = () => { state.cropTarget = null; renderCropModal(); };
    document.getElementById("fl-crop-rot-l").onclick = () => { state.cropTarget.angle = (state.cropTarget.angle + 270) % 360; drawCropped(canvas, img, state.cropTarget.angle, state.cropTarget.cropMargin); };
    document.getElementById("fl-crop-rot-r").onclick = () => { state.cropTarget.angle = (state.cropTarget.angle + 90) % 360; drawCropped(canvas, img, state.cropTarget.angle, state.cropTarget.cropMargin); };
    document.getElementById("fl-crop-range").oninput = (e) => { state.cropTarget.cropMargin = Number(e.target.value); drawCropped(canvas, img, state.cropTarget.angle, state.cropTarget.cropMargin); };
    document.getElementById("fl-crop-apply").onclick = () => {
      const dataUrl = canvas.toDataURL("image/jpeg", 0.88);
      att.previewUrl = dataUrl;
      att.mime_type = "image/jpeg";
      att.data_base64 = dataUrl.split(",")[1];
      state.cropTarget = null;
      renderCropModal();
      renderActiveView();
    };
  }

  function drawCropped(canvas, img, angle, marginPct) {
    const ctx = canvas.getContext("2d");
    const sx = (img.width * marginPct) / 100;
    const sy = (img.height * marginPct) / 100;
    const sw = Math.max(20, img.width - sx * 2);
    const sh = Math.max(20, img.height - sy * 2);
    const rad = (angle * Math.PI) / 180;
    const swap = angle === 90 || angle === 270;
    canvas.width = swap ? sh : sw;
    canvas.height = swap ? sw : sh;
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(rad);
    ctx.drawImage(img, sx, sy, sw, sh, -sw / 2, -sh / 2, sw, sh);
    ctx.restore();
  }

  /* ---------- MAIN RENDER (EXACT SCREENSHOT-1 CALM STYLE) ---------- */
  function renderStudentGate() {
    return `
      <div class="fl-student-gate">
        <div style="font-size:2.4rem;">🇫🇮</div>
        <h1 style="margin:0;font-size:1.35rem;color:#fff;">Finnish Learning Lab</h1>
        <p style="margin:0;font-size:0.86rem;color:#94a3b8;line-height:1.5;">
          Enter your family &amp; friends invite code once to start learning Finnish. Your phone will remember you automatically.
        </p>
        <input type="text" id="fl-student-code-input" class="fl-input" placeholder="Invite code (e.g. suomi2026)" autocomplete="off" style="text-align:center;font-size:1rem;letter-spacing:0.04em;" />
        <button type="button" id="fl-student-login-btn" class="fl-btn primary" style="width:100%;padding:11px;">Unlock Finnish Lab →</button>
        <div id="fl-student-gate-err" style="font-size:0.8rem;color:#fca5a5;min-height:18px;"></div>
      </div>
    `;
  }

  function renderActiveView() {
    const root = document.getElementById("finnish-lab-root");
    if (!root) return;

    if (state.isStudentRoute) {
      if (!state.roleLoaded) {
        root.innerHTML = `<div class="fl-student-gate"><div style="font-size:2rem;">🇫🇮</div><div style="color:#94a3b8;">Loading Finnish Learning Lab...</div></div>`;
        return;
      }
      if (state.role === "guest") {
        root.innerHTML = renderStudentGate();
        const doUnlock = async () => {
          const inp = document.getElementById("fl-student-code-input");
          const errEl = document.getElementById("fl-student-gate-err");
          const btn = document.getElementById("fl-student-login-btn");
          const code = (inp?.value || "").trim();
          if (!code) { if (errEl) errEl.textContent = "Please enter the invite code."; return; }
          if (btn) { btn.disabled = true; btn.textContent = "Checking..."; }
          if (errEl) errEl.textContent = "";
          try {
            await flApi("/api/finnish-lab/student/login", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ code }),
            });
            await refreshRole();
            await refreshStatus();
            renderActiveView();
          } catch (err) {
            if (errEl) errEl.textContent = err.message || "Invalid invite code.";
            if (btn) { btn.disabled = false; btn.textContent = "Unlock Finnish Lab →"; }
          }
        };
        root.querySelector("#fl-student-login-btn")?.addEventListener("click", doUnlock);
        root.querySelector("#fl-student-code-input")?.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); doUnlock(); } });
        return;
      }
    }

    const settings = DB.getSettings();
    const prog = DB.getProgress();
    const dueCount = state.flashcards.filter((c) => (c.dueAt || 0) <= Date.now()).length;
    // Normalize legacy 3-tab IDs into the clean 2-tab (Chat | Study) model
    if (state.activeTab === "walk") {
      state.activeTab = "study";
      state.studySubTab = "walk";
    } else if (state.activeTab === "notebook") {
      state.activeTab = "study";
      state.studySubTab = "notebook";
    }
    const activeTab = state.activeTab === "study" ? "study" : "chat";
    const studySubTab = state.studySubTab === "notebook" ? "notebook" : "walk";
    const showMiniPlayer =
      !state.miniPlayerDismissed &&
      ((activeTab === "study" && studySubTab === "walk") || state.podcastPlaying || state.podcastPaused);

    const allEps = getAllPodcastEpisodes();
    const curEp = allEps.find((x) => x.id === state.podcastEpisodeId) || allEps[0];
    const curItems = getPodcastItems(curEp);
    const activeIdx = Math.min(Math.max(0, state.podcastItemIdx || 0), Math.max(0, curItems.length - 1));
    const curWalkItem = curItems[activeIdx] || { fi: "Hyvää huomenta", en: "Good morning" };

    const firstName = (state.userName || "").trim().split(/\s+/)[0] || "";
    const railVisible = Boolean(state.chatRailOpen && activeTab === "chat");

    root.innerHTML = `
      <div class="fl3-app-frame ${activeTab === "chat" ? "is-chat-mode" : ""} ${showMiniPlayer ? "has-mini-player" : ""}">
        ${
          railVisible
            ? `<aside class="fl3-chat-rail" aria-label="Recent Finnish Chats">
                <div class="fl3-rail-head">
                  <button type="button" class="fl3-rail-new-btn" id="fl-new-chat-top" style="flex:1;margin:0;">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    <span>New chat</span>
                  </button>
                  <button type="button" class="fl3-icon-btn" id="fl-toggle-rail" title="Hide chat sidebar" aria-label="Hide chat sidebar">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"></rect><line x1="9" y1="3" x2="9" y2="21"></line></svg>
                  </button>
                </div>

                <div class="fl3-rail-section-label">Recents</div>
                <div class="fl3-rail-list">
                  ${
                    state.conversations.length
                      ? state.conversations
                          .slice(0, 20)
                          .map(
                            (c) => `
                          <div class="fl3-rail-item ${c.id === state.activeConvId ? "active" : ""}" data-fl-select-conv="${esc(c.id)}">
                            <span class="fl3-rail-item-title">${esc(c.title || "Finnish Chat")}</span>
                            <button type="button" class="fl3-rail-del" data-fl-del-conv="${esc(c.id)}" title="Delete chat" aria-label="Delete chat">✕</button>
                          </div>
                        `
                          )
                          .join("")
                      : `<div style="padding:8px 10px;font-size:0.78rem;color:#64748B;">No chats yet</div>`
                  }
                </div>

                <div class="fl3-rail-footer">
                  <button type="button" class="fl3-rail-foot-btn" id="fl-rail-cards-btn">
                    <span>🃏</span><span>Cards${dueCount ? ` (${dueCount})` : ""}</span>
                  </button>
                  <button type="button" class="fl3-rail-foot-btn" id="fl-rail-settings-btn">
                    <span>⚙️</span><span>Settings</span>
                  </button>
                </div>
              </aside>`
            : ""
        }

        <div class="fl3-main-col ${activeTab === "chat" ? "is-chat-mode" : ""}">
          <!-- Clean Borderless Floating Top Bar (ChatGPT Style) -->
          <header class="fl3-floating-topbar">
            <div class="fl3-float-left">
              ${
                activeTab === "chat" && !railVisible
                  ? `<button type="button" class="fl3-icon-btn fl3-desktop-only" id="fl-toggle-rail" title="Show chat sidebar" aria-label="Show chat sidebar">
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"></rect><line x1="9" y1="3" x2="9" y2="21"></line></svg>
                    </button>`
                  : ""
              }
              <button type="button" class="fl3-icon-btn ${activeTab === "chat" && railVisible ? "fl3-mobile-only" : ""}" id="fl-open-drawer" title="Chats, Cards, Notes &amp; Settings" aria-label="Open Finnish Lab menu">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="7" x2="21" y2="7"></line><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="17" x2="21" y2="17"></line></svg>
              </button>
            </div>

            <nav class="fl3-tabs-nav fl3-tabs-2 fl3-tabs-floating" role="tablist" aria-label="Finnish Study Lab Tabs">
              <button type="button" role="tab" aria-selected="${activeTab === "chat"}" class="fl3-tab-pill ${activeTab === "chat" ? "active" : ""}" data-fl-tab="chat">
                <span>Chat</span>
              </button>
              <button type="button" role="tab" aria-selected="${activeTab === "study"}" class="fl3-tab-pill ${activeTab === "study" ? "active" : ""}" data-fl-tab="study">
                <span>Study</span>
              </button>
            </nav>

            <div class="fl3-float-right">
              <button type="button" class="fl3-icon-btn ${railVisible ? "fl3-mobile-only" : ""}" id="fl-new-chat-mobile" title="New chat" aria-label="Start new chat">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              </button>
            </div>
          </header>

          ${
            activeTab === "chat"
              ? renderTabChatAndClass(firstName)
              : `<div class="fl3-study-wrap">
                  <div class="fl3-study-subnav" role="tablist" aria-label="Study Sections">
                    <button type="button" role="tab" aria-selected="${studySubTab === "walk"}" class="fl3-sub-pill ${studySubTab === "walk" ? "active" : ""}" data-fl-study-sub="walk">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18v-6a9 9 0 0 1 18 0v6"></path><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path></svg>
                      <span>Walk &amp; Listen</span>
                    </button>
                    <button type="button" role="tab" aria-selected="${studySubTab === "notebook"}" class="fl3-sub-pill ${studySubTab === "notebook" ? "active" : ""}" data-fl-study-sub="notebook">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="6"></circle><circle cx="12" cy="12" r="2"></circle></svg>
                      <span>Notebook &amp; Drills</span>
                    </button>
                  </div>
                  ${studySubTab === "walk" ? renderTabWalkAndListen() : renderTabNotebookAndDrills()}
                </div>`
          }
        </div>
      </div>

      ${
        showMiniPlayer
          ? `<div class="fl3-mobile-mini-player" role="region" aria-label="Walk &amp; Listen Mini Player">
              <div style="min-width:0;flex:1;">
                <div id="fl-mini-now-fi" style="font-size:0.88rem;font-weight:800;color:#FFFFFF;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(curWalkItem.fi)}</div>
                <div id="fl-mini-now-en" style="font-size:0.75rem;color:#38BDF8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(curWalkItem.en)}</div>
              </div>
              <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                ${
                  state.podcastPlaying && !state.podcastPaused
                    ? `<button type="button" class="fl3-btn primary" id="fl-mini-pause-btn" style="width:40px;height:40px;padding:0;border-radius:12px;" aria-label="Pause Walk &amp; Listen"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect></svg></button>`
                    : `<button type="button" class="fl3-btn primary" id="fl-mini-play-btn" style="width:40px;height:40px;padding:0;border-radius:12px;" aria-label="Play Walk &amp; Listen"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg></button>`
                }
                <button type="button" class="fl3-btn" id="fl-mini-next-btn" style="width:38px;height:38px;padding:0;border-radius:11px;" aria-label="Next phrase"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="5 4 15 12 5 20 5 4" fill="currentColor"></polygon><line x1="19" y1="5" x2="19" y2="19"></line></svg></button>
                <button type="button" class="fl3-btn" id="fl-mini-close-btn" style="width:36px;height:36px;padding:0;border-radius:11px;color:#94A3B8;" title="Close mini player" aria-label="Close mini player"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></button>
              </div>
            </div>`
          : ""
      }

      ${state.drawerOpen ? renderSlideDrawer(settings, prog, dueCount) : ""}
      ${state.voiceCoachOpen ? renderVoiceCoachOverlay() : ""}
    `;

    bindMainEvents();
    if (activeTab === "chat") {
      scrollChatsToBottom(true);
    }
    if (state.voiceCoachOpen) {
      const vcf = document.getElementById("fl-vc-feed");
      if (vcf) vcf.scrollTop = vcf.scrollHeight;
    }
  }

  /* ---------- BILINGUAL SIRI/GEMINI VOICE COACH (EN + FI NEURAL AUDIO + HANDS-FREE) ---------- */
  let _vcAudioEl = null;
  let _vcRecorder = null;
  let _vcStream = null;
  let _vcChunks = [];
  let _vcVadTimer = null;
  let _vcAudioCtx = null;

  function getVcAudioEl() {
    if (!_vcAudioEl) {
      _vcAudioEl = new Audio();
      _vcAudioEl.setAttribute("playsinline", "");
      _vcAudioEl.playsInline = true;
    }
    return _vcAudioEl;
  }

  function primeVcAudio() {
    const a = getVcAudioEl();
    try {
      a.src = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
      const p = a.play();
      if (p && typeof p.then === "function") p.then(() => { try { a.pause(); } catch (_) {} }).catch(() => {});
    } catch (_) {}
  }

  function clearVcVad() {
    if (_vcVadTimer) { clearInterval(_vcVadTimer); _vcVadTimer = null; }
    if (_vcAudioCtx) { try { _vcAudioCtx.close(); } catch (_) {} _vcAudioCtx = null; }
  }

  function stopVoiceCoachPlayback() {
    if (_vcAudioEl) {
      try { _vcAudioEl.pause(); _vcAudioEl.currentTime = 0; } catch (_) {}
    }
    state.vcSpeaking = false;
  }

  function stopVoiceCoachMic(cancelSend) {
    clearVcVad();
    if (_vcRecorder && _vcRecorder.state === "recording") {
      if (cancelSend) _vcRecorder._cancelSend = true;
      try { _vcRecorder.stop(); } catch (_) {}
    }
    if (_vcStream) {
      try { _vcStream.getTracks().forEach((t) => t.stop()); } catch (_) {}
      _vcStream = null;
    }
    state.vcRecording = false;
  }

  function playVcAudioUrl(url) {
    if (!url) return;
    stopActiveAudio(true);
    stopPodcastPlayback(true);
    const a = getVcAudioEl();
    a.src = url;
    state.vcSpeaking = true;
    renderActiveView();
    a.onended = () => {
      state.vcSpeaking = false;
      renderActiveView();
      // Hands-Free continuous loop: automatically open mic after Coach finishes speaking!
      if (state.voiceCoachOpen && state.vcAutoTalk && !state.vcRecording && !state.vcThinking) {
        setTimeout(() => {
          if (state.voiceCoachOpen && state.vcAutoTalk && !state.vcRecording && !state.vcSpeaking && !state.vcThinking) {
            toggleVoiceCoachOrb();
          }
        }, 350);
      }
    };
    a.onerror = () => { state.vcSpeaking = false; renderActiveView(); };
    a.play().catch(() => {
      state.vcSpeaking = false;
      renderActiveView();
      toast("Tap Replay to hear Voice Coach.", "info");
    });
  }

  async function sendVoiceCoachTurn(textInput, audioBlob, cleanMime) {
    const turns = Array.isArray(state.vcTurns) ? state.vcTurns : (state.vcTurns = []);
    const cleanText = String(textInput || "").trim();
    if (!cleanText && !audioBlob) return;
    primeVcAudio();
    state.vcThinking = true;
    renderActiveView();
    try {
      const attachments = [];
      if (audioBlob && audioBlob.size > 600) {
        const b64 = await blobToBase64(audioBlob);
        attachments.push({ mime_type: cleanMime || "audio/webm", data_base64: b64 });
      }
      const settings = DB.getSettings();
      const hist = turns.slice(-4).map((t) => ({ role: t.role, text: t.text }));
      const res = await flApi("/api/finnish-lab/voice-coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: cleanText,
          attachments,
          history: hist,
          level: settings.level || "A1",
          voice: state.podcastVoice || "fi-FI-NooraNeural",
        }),
        timeoutMs: 45000,
      });
      state.vcThinking = false;
      if (res && res.ok) {
        const heard = res.heard || cleanText || "(spoken Finnish)";
        const reply = res.display_text || "Try saying that once more slowly.";
        turns.push({ role: "user", text: heard });
        turns.push({ role: "assistant", text: reply, audioUrl: res.audio_url || "" });
        // Also persist to active Chat history so corrections are never lost
        try {
          const conv = await ensureActiveConv("Voice Coach");
          conv.messages.push({ id: DB.uid("msg"), role: "user", text: heard, at: new Date().toISOString() });
          conv.messages.push({ id: DB.uid("msg"), role: "assistant", text: reply, finnishTts: reply, at: new Date().toISOString() });
          await DB.saveConversation(conv);
          scheduleAutoSync();
        } catch (_) {}
        renderActiveView();
        if (res.audio_url) playVcAudioUrl(res.audio_url);
      } else {
        toast((res && res.message) || "Voice Coach could not respond. Try again.", "error");
        renderActiveView();
      }
    } catch (err) {
      state.vcThinking = false;
      toast((err && err.message) || "Voice Coach error. Try again.", "error");
      renderActiveView();
    }
  }

  async function toggleVoiceCoachOrb() {
    if (state.vcSpeaking) {
      stopVoiceCoachPlayback();
      renderActiveView();
      return;
    }
    if (state.vcThinking) return;
    if (state.vcRecording) {
      primeVcAudio();
      stopVoiceCoachMic(false);
      renderActiveView();
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      toast("Microphone not available — you can type below to hear pronunciation!", "info");
      return;
    }
    stopActiveAudio(true);
    stopPodcastPlayback(true);
    primeVcAudio();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      _vcStream = stream;
      _vcChunks = [];
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/mp4")
        ? "audio/mp4"
        : "audio/webm";
      const cleanMime = mimeType.split(";")[0];
      const rec = new MediaRecorder(stream, { mimeType });
      _vcRecorder = rec;
      rec._cancelSend = false;
      rec.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) _vcChunks.push(ev.data); };
      rec.onstop = () => {
        clearVcVad();
        const shouldCancel = rec._cancelSend;
        if (_vcStream) {
          try { _vcStream.getTracks().forEach((t) => t.stop()); } catch (_) {}
          _vcStream = null;
        }
        state.vcRecording = false;
        if (!shouldCancel && _vcChunks.length) {
          const blob = new Blob(_vcChunks, { type: cleanMime });
          sendVoiceCoachTurn("", blob, cleanMime);
        } else {
          renderActiveView();
        }
      };
      rec.start();
      state.vcRecording = true;
      renderActiveView();

      // Hands-Free Auto-Stop VAD: automatically send after 1.4s of silence once you finish speaking!
      if (state.vcAutoTalk) {
        try {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (AC) {
            const ctx = new AC();
            if (ctx.state === "suspended") await ctx.resume().catch(() => {});
            if (ctx.state === "running") {
              const src = ctx.createMediaStreamSource(stream);
              const analyser = ctx.createAnalyser();
              analyser.fftSize = 512;
              src.connect(analyser);
              const buf = new Uint8Array(analyser.frequencyBinCount);
              _vcAudioCtx = ctx;
              let heardSpeech = false;
              let lastLoudMs = Date.now();
              const startMs = Date.now();
              _vcVadTimer = setInterval(() => {
                if (!state.vcRecording || rec.state !== "recording") { clearVcVad(); return; }
                analyser.getByteTimeDomainData(buf);
                let sum = 0;
                for (let i = 0; i < buf.length; i++) { const d = buf[i] - 128; sum += d * d; }
                const vol = Math.sqrt(sum / buf.length);
                const now = Date.now();
                if (vol > 1.2) { heardSpeech = true; lastLoudMs = now; }
                if (heardSpeech && now - lastLoudMs >= 1400 && now - startMs >= 1200) {
                  clearVcVad();
                  try { rec.stop(); } catch (_) {}
                } else if (!heardSpeech && now - startMs >= 10000) {
                  // Quiet timeout: cancel silently without wasting a turn
                  rec._cancelSend = true;
                  clearVcVad();
                  try { rec.stop(); } catch (_) {}
                }
              }, 160);
            }
          }
        } catch (_) {}
      }
    } catch (_) {
      toast("Microphone permission denied — you can still type below!", "warning");
      state.vcRecording = false;
      renderActiveView();
    }
  }

  function renderVoiceCoachOverlay() {
    const turns = Array.isArray(state.vcTurns) ? state.vcTurns : [];
    const orbClass = state.vcRecording ? "is-listening" : state.vcSpeaking ? "is-speaking" : state.vcThinking ? "is-thinking" : "";
    const orbStatus = state.vcRecording
      ? "Listening... Tap orb to send"
      : state.vcThinking
      ? "Coach is listening & preparing reply..."
      : state.vcSpeaking
      ? "Coach is speaking (Tap to stop)"
      : "Tap orb to speak Finnish or English";

    return `
      <div class="fl-vc-overlay" id="fl-voice-coach-overlay" role="dialog" aria-modal="true" aria-label="Bilingual Finnish Voice Coach">
        <div class="fl-vc-shell">
          <div class="fl-vc-head">
            <div style="display:inline-flex;align-items:center;gap:8px;">
              <img src="/assets/ilf-heart.png" alt="ILoveFinland" class="fl3-brand-icon" />
              <strong style="font-size:0.98rem;color:#FFFFFF;">Voice Coach</strong>
            </div>
            <div style="display:inline-flex;align-items:center;gap:8px;">
              <button type="button" class="fl3-btn ${state.vcAutoTalk ? "active" : ""}" id="fl-vc-autotalk-toggle" style="padding:5px 11px;font-size:0.74rem;min-height:32px;border-radius:999px;" title="Hands-Free continuous conversation (auto-sends when you pause and listens again after Coach speaks)">
                Auto: ${state.vcAutoTalk ? "ON" : "OFF"}
              </button>
              <button type="button" class="fl-vc-close-btn" id="fl-vc-close" aria-label="Close Voice Coach">✕</button>
            </div>
          </div>

          <div class="fl-vc-feed" id="fl-vc-feed">
            ${
              turns.length
                ? turns
                    .map(
                      (t, i) => `
                  <div class="fl-vc-msg ${t.role === "user" ? "user" : "assistant"}">
                    <div>${renderMarkdownLite(t.text)}</div>
                    ${
                      t.role === "assistant" && t.audioUrl
                        ? `<button type="button" class="fl3-speaker-btn" data-fl-vc-replay="${i}" style="margin-top:7px;">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>
                            <span>Replay</span>
                          </button>`
                        : ""
                    }
                  </div>
                `
                    )
                    .join("")
                : `<div class="fl-vc-empty">
                    <div style="font-size:1.12rem;font-weight:700;color:#FFFFFF;margin-bottom:6px;">Speak or type — I'll coach you back</div>
                    <div style="font-size:0.83rem;color:#94A3B8;max-width:340px;line-height:1.45;margin-bottom:14px;">English voice for tips &amp; grammar, native Finnish voice for pronunciation.</div>
                    <div style="display:flex;gap:7px;flex-wrap:wrap;justify-content:center;">
                      <button type="button" class="fl3-btn" data-fl-vc-prompt="How do I pronounce ystävällinen?">Pronounce "ystävällinen"</button>
                      <button type="button" class="fl3-btn" data-fl-vc-prompt="Is this Finnish right: Minä menen kauppa?">Check "Minä menen kauppa"</button>
                      <button type="button" class="fl3-btn" data-fl-vc-prompt="Teach me how to order coffee politely in Finnish and let me practice.">Order coffee practice</button>
                    </div>
                  </div>`
            }
          </div>

          <div class="fl-vc-orb-zone">
            <button type="button" class="fl-vc-orb ${orbClass}" id="fl-vc-orb" aria-label="${esc(orbStatus)}">
              ${
                state.vcThinking
                  ? `<span class="fl3-spin fl3-spin-lg" aria-hidden="true"></span>`
                  : state.vcRecording
                  ? `<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="3"></rect></svg>`
                  : `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>`
              }
            </button>
            <div class="fl-vc-status">${esc(orbStatus)}</div>
          </div>

          <div class="fl-vc-typebar">
            <input type="text" id="fl-vc-input" class="fl-vc-input" placeholder="Or type a word to pronounce or check grammar..." autocomplete="off" />
            <button type="button" class="fl3-send-round-btn" id="fl-vc-send" ${state.vcThinking ? "disabled" : ""} aria-label="Send to Voice Coach">↑</button>
          </div>
        </div>
      </div>
    `;
  }

  /* ---------- PARSE SILENT CLASSROOM LIVE HELPER CARDS (NEWEST FIRST + HISTORY) ---------- */
  function parseSingleLiveMsg(msg) {
    const defaultReplies = [
      { fi: "Anteeksi, voitko toistaa hitaasti?", en: "Excuse me, can you repeat slowly?" },
      { fi: "Kyllä, minä ymmärrän.", en: "Yes, I understand." },
      { fi: "Mikä sivu kirjassa on?", en: "What page in the book is it?" },
    ];
    if (!msg || !msg.text) {
      return {
        id: "",
        rawText: "",
        hasCapture: false,
        fiHeard: "",
        enMeaning: "",
        replies: defaultReplies,
      };
    }
    const raw = String(msg.text || "");
    let fiHeard = "";
    let enMeaning = "";
    const mFi = raw.match(/(?:What was said\s*\(Finnish\)|Finnish)[:*]*\s*([^\n]+)/i);
    const mEn = raw.match(/(?:What it means\s*\(English\)|English)[:*]*\s*([^\n]+)/i);
    if (mFi) fiHeard = mFi[1].replace(/\*+/g, "").trim();
    if (mEn) enMeaning = mEn[1].replace(/\*+/g, "").trim();

    const replies = [];
    const bulletRe = /^[*-]\s*\*\*([^*]+)\*\*\s*(?:—|-|–|:)\s*\*?([^*\n]+)\*?/gm;
    let bm;
    while ((bm = bulletRe.exec(raw)) !== null) {
      replies.push({ fi: bm[1].trim(), en: bm[2].trim() });
    }
    if (!fiHeard) {
      const firstLines = raw.split("\n").map((l) => l.replace(/[*#>]/g, "").trim()).filter(Boolean);
      fiHeard = firstLines[0] || raw.slice(0, 140);
      enMeaning = firstLines[1] || "";
    }
    // Clean up "🗣️ Speaker: <FI> — <EN>" format so Finnish and English always split cleanly
    fiHeard = fiHeard.replace(/^[🗣️🎙️🔇\s]*(?:Speaker|Teacher)\s*:\s*/i, "").trim();
    if (!enMeaning && /\s[—–-]\s/.test(fiHeard)) {
      const parts = fiHeard.split(/\s[—–-]\s/);
      if (parts.length >= 2) {
        fiHeard = parts[0].trim();
        enMeaning = parts.slice(1).join(" — ").trim();
      }
    }
    return {
      id: msg.id || "",
      rawText: raw,
      hasCapture: true,
      fiHeard,
      enMeaning,
      replies: replies.length ? replies.slice(0, 3) : defaultReplies,
    };
  }

  function isLikelyTeacherQuestion(fiText, enText, firstName) {
    const fi = String(fiText || "").trim();
    const en = String(enText || "").trim();
    if (fi.includes("?") || en.includes("?")) return true;
    const low = fi.toLowerCase();
    if (/^(mikä|mitä|missä|mistä|mihin|milloin|kuinka|paljonko|kuka|kenen|miksi|onko|oletko|voiko|voitko|haluatko|puhutko|asutko|ymmärrätkö|tiedätkö|voisitko|saako)\b/.test(low)) {
      return true;
    }
    if (firstName && firstName.length >= 3 && low.includes(firstName.toLowerCase())) {
      return true;
    }
    return false;
  }

  function parseAllLiveCards(msgs, firstName) {
    const liveMsgs = (msgs || []).filter((m) => m.role === "assistant" && m.isLiveSubtitle && !m.isError);
    if (!liveMsgs.length) {
      return { latest: parseSingleLiveMsg(null), spotlight: null, transcript: [], history: [] };
    }
    const recent = liveMsgs.slice(-40);
    const transcript = recent.map((m) => {
      const p = parseSingleLiveMsg(m);
      p.isQuestion = Boolean(m.isTeacherQuestion || isLikelyTeacherQuestion(p.fiHeard, p.enMeaning, firstName));
      p.at = m.at || "";
      return p;
    });
    const latest = transcript[transcript.length - 1];
    // Pin the latest question if it was asked within the last 4 turns (or explicitly triggered via Teacher Asked Me!)
    const tail = transcript.slice(-4).reverse();
    const spotlight = tail.find((x) => x.isQuestion) || null;
    const history = transcript.slice(0, -1).reverse();
    return {
      latest,
      spotlight,
      transcript,
      history,
    };
  }

  /* ---------- MESSAGE BUBBLE RENDERER (UNIFIED TUTOR + VOICE COACH + SILENT CLASSROOM LIVE) ---------- */
  function renderMessageBubble(m, idx, firstName) {
    // 1. Silent Classroom Live Card rendered directly inside full-height Chat feed
    if (m.isLiveSubtitle && m.role === "assistant" && !m.isError) {
      const parsed = parseSingleLiveMsg(m);
      const isQ = Boolean(m.isTeacherQuestion || isLikelyTeacherQuestion(parsed.fiHeard, parsed.enMeaning, firstName));
      return `
        <div class="fl3-bubble assistant fl3-live-msg-card ${isQ ? "is-question" : ""}">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:5px;">
            <span style="font-size:0.68rem;font-weight:800;letter-spacing:0.04em;text-transform:uppercase;color:${isQ ? "#38BDF8" : "#94A3B8"};">
              ${isQ ? "Teacher Question · Muted" : "Classroom Live · Muted"}
            </span>
          </div>
          <div style="font-size:0.95rem;font-weight:700;color:#FFFFFF;line-height:1.4;">${esc(parsed.fiHeard)}</div>
          ${parsed.enMeaning ? `<div style="font-size:0.86rem;color:#38BDF8;font-weight:600;margin-top:3px;line-height:1.38;">${esc(parsed.enMeaning)}</div>` : ""}
          ${
            parsed.replies && parsed.replies.length
              ? `<div class="fl3-reply-row" style="margin-top:9px;">
                  ${parsed.replies
                    .map(
                      (r) => `
                    <button type="button" class="fl3-reply-chip" data-fl-use-reply="${esc(r.fi)}" title="Tap to copy &amp; place in chat input (silent)">
                      <strong style="font-size:0.82rem;color:#FFFFFF;">${esc(r.fi)}</strong>
                      <span style="font-size:0.72rem;color:#94A3B8;">${esc(r.en)}</span>
                    </button>
                  `
                    )
                    .join("")}
                </div>`
              : ""
          }
        </div>
      `;
    }

    const hasImgAtt = (m.attachments || []).some((a) => (a.mime_type || "").startsWith("image/"));
    const attHtml = (m.attachments || []).length
      ? `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;align-items:center;">
          ${m.attachments
            .map((a) =>
              a.previewUrl && (a.mime_type || "").startsWith("image/")
                ? `<div style="display:flex;flex-direction:column;gap:3px;align-items:flex-start;">
                    <img src="${a.previewUrl}" style="max-width:160px;max-height:115px;border-radius:8px;border:1px solid #1E3A5F;" alt="" />
                    ${a.refLabel ? `<span style="font-size:0.68rem;color:#94A3B8;font-weight:700;">${esc(a.refLabel)}</span>` : ""}
                  </div>`
                : `<span class="fl-att-chip">${esc(a.refLabel || a.name || "File")}</span>`
            )
            .join("")}
          ${
            m.role === "user" && hasImgAtt
              ? `<button type="button" class="fl3-btn" style="padding:6px 10px;font-size:0.75rem;min-height:34px;" data-fl-msg-to-walk="${idx}" title="Build a Walk &amp; Listen audio episode from this photo">Send to Walk &amp; Listen</button>`
              : ""
          }
        </div>`
      : "";
    const isSpeakingThis = Boolean(m.id && state.speakingMsgId === m.id);
    const fullSpeakText = (m.text || m.finnishTts || "").replace(/[*_`#>]+/g, "").trim().slice(0, 2400);
    const actionsHtml =
      m.role === "assistant" && !m.isError
        ? `<div class="fl-msg-actions" style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap;">
            ${
              state.isLiveTranslating
                ? `<span class="fl3-badge silent">Muted (Silent Live ON)</span>`
                : m.coachAudioUrl
                ? `<button type="button" class="fl3-speaker-btn" data-fl-play-coach="${esc(m.coachAudioUrl)}" title="Replay Bilingual Voice Coach (EN + FI)"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg> Replay</button>`
                : isSpeakingThis
                ? `<button type="button" class="fl3-speaker-btn" data-fl-stop-speak="1" style="color:#FCA5A5;border-color:rgba(248,113,113,0.5);"><svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"></rect></svg> Stop</button>`
                : `<button type="button" class="fl3-speaker-btn" data-fl-speak-slow="${esc(fullSpeakText)}" data-fl-speak-id="${esc(m.id || ("m" + idx))}" title="Listen slowly (0.75× Neural Finnish)"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg> 0.75×</button>`
            }
            <button type="button" class="fl3-speaker-btn" data-fl-extract-cards="${idx}" title="Save words to Notebook, Walk &amp; Listen, and Quiz"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg> Save</button>
          </div>`
        : "";
    return `
      <div class="fl3-bubble ${m.role === "user" ? "user" : "assistant"}">
        ${m.isVoiceCoach ? `<div style="font-size:0.68rem;font-weight:800;letter-spacing:0.04em;text-transform:uppercase;color:#38BDF8;margin-bottom:5px;">Voice Coach · EN + FI</div>` : ""}
        ${attHtml}
        <div>${renderMarkdownLite(m.text)}</div>
        ${actionsHtml}
      </div>
    `;
  }

  /* ---------- TAB 1: UNIFIED CHATGPT-STYLE CHAT + LIVE VOICE COACH + SLIM CLASSROOM BAR ---------- */
  function renderTabChatAndClass(firstName) {
    const conv = getActiveConv();
    const allMsgs = conv ? conv.messages || [] : [];
    const feedMsgs = allMsgs
      .map((m, idx) => ({ m, idx }))
      .filter(({ m }) => !(m.role === "user" && String(m.text || "").startsWith("🌐 ")));
    const hasLiveMsgs = allMsgs.some((m) => m.isLiveSubtitle && !m.isError);
    const liveMode = state.liveMode || "standby";
    const hasPendingPhoto = state.pendingAttachments.some((a) => (a.mime_type || "").startsWith("image/"));
    const showLiveBar = Boolean(state.livePanelOpen || state.isLiveTranslating);
    const greeting = firstName ? `How can I help, ${esc(firstName)}?` : "How can I help with your Finnish?";

    return `
      <div class="fl3-chatgpt-wrap" aria-label="AI Finnish Tutor">
        ${
          showLiveBar
            ? `<div class="fl3-live-slim-bar" role="region" aria-label="Silent Classroom Live Controls">
                <div class="fl3-live-head-row" style="margin-bottom:0;">
                  <div style="display:inline-flex;align-items:center;gap:8px;min-width:0;">
                    <span style="display:inline-block;width:8px;height:8px;border-radius:999px;background:${state.isLiveTranslating ? "#10B981" : "#64748B"};flex-shrink:0;"></span>
                    <span style="font-size:0.8rem;font-weight:700;color:#F8FAFC;white-space:nowrap;">Classroom Live</span>
                    <span style="font-size:0.72rem;color:#94A3B8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Hands-Free · Auto Questions</span>
                  </div>
                  <div style="display:flex;gap:6px;align-items:center;flex-shrink:0;">
                    ${hasLiveMsgs && !state.isLiveTranslating ? `<button type="button" class="fl3-speaker-btn" id="fl-live-to-podcast" title="Turn class transcript into Walk &amp; Listen chapter">Class → Audio</button>` : ""}
                    ${state.isLiveTranslating ? `<button type="button" class="fl3-btn" id="fl-live-teacher-asked" style="padding:6px 10px;font-size:0.76rem;min-height:32px;" title="Translate the latest heard line now" ${state.liveCapturing ? "disabled" : ""}>${state.liveCapturing ? "Working…" : "Answer Now"}</button>` : ""}
                    <button type="button" class="fl3-btn ${state.isLiveTranslating ? "danger" : "primary"}" id="fl-live-btn" style="padding:6px 12px;font-size:0.78rem;min-height:32px;">
                      ${state.isLiveTranslating ? "Stop" : "Start"}
                    </button>
                    ${!state.isLiveTranslating ? `<button type="button" class="fl3-btn" id="fl-close-live-panel" style="padding:5px 9px;min-height:32px;" aria-label="Close Classroom Live">✕</button>` : ""}
                  </div>
                </div>
                ${
                  state.isLiveTranslating
                    ? `<div id="fl-live-interim" style="font-size:0.76rem;color:#6EE7B7;font-weight:600;margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(state.liveInterimText || "Hands-free listening silently (0 quota until a question is heard)…")}</div>`
                    : ""
                }
              </div>`
            : ""
        }

        <div class="fl3-chatgpt-feed" id="fl-chat-stage">
          ${
            feedMsgs.length
              ? feedMsgs.map(({ m, idx }) => renderMessageBubble(m, idx, firstName)).join("")
              : `<div style="margin:auto 0;padding:36px 12px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:14px;">
                  <div style="width:48px;height:48px;border-radius:14px;background:linear-gradient(135deg,#003580,#0052B4);border:1px solid #38BDF8;display:flex;align-items:center;justify-content:center;padding:8px;box-sizing:border-box;">
                    <img src="/assets/ilf-heart.png" alt="ILoveFinland" style="width:100%;height:100%;object-fit:contain;" />
                  </div>
                  <h2 style="margin:0;font-size:1.5rem;font-weight:700;color:#FFFFFF;letter-spacing:-0.02em;">${greeting}</h2>
                  <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
                    <button type="button" class="fl3-btn" data-fl-starter="How is the weather today in Pori? Teach me how to ask and say it in Finnish.">Weather</button>
                    <button type="button" class="fl3-btn" data-fl-starter="Let's do a short A1 roleplay: I am ordering coffee and food at a Finnish café. Start with 1 simple line.">Store / Café</button>
                    <button type="button" class="fl3-btn" data-fl-starter="Let's do a short A1 roleplay: I am at the doctor or Kela in Finland. Start with 1 simple line.">Doctor / Kela</button>
                    <button type="button" class="fl3-btn" data-fl-starter="Let's practice: you are my Finnish teacher asking me 1 easy A1 question. Wait for my reply.">Teacher Q&amp;A</button>
                  </div>
                </div>`
          }
          ${state.isSending ? `<div class="fl3-bubble assistant" style="display:inline-flex;align-items:center;gap:8px;"><span class="fl3-spin" aria-hidden="true"></span><span>${esc(state.sendingLabel || "Thinking...")}</span></div>` : ""}
        </div>

        <button type="button" id="fl-scroll-down-btn" class="fl3-scroll-latest-btn" style="display:none;" title="Jump to latest message" aria-label="Jump to latest message">↓ Latest</button>

        <div class="fl3-chatgpt-composer">
          ${
            state.isRecording
              ? `<div class="fl-rec-wave-bar" role="region" aria-label="Recording voice message">
                  <button type="button" class="fl3-composer-icon-btn" id="fl-cancel-rec" title="Cancel recording" aria-label="Cancel recording">✕</button>
                  <div class="fl-rec-wave-mid">
                    <div class="fl-rec-bars" id="fl-live-wave-bars" aria-hidden="true">
                      <span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span>
                      <span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span>
                    </div>
                    <span class="fl-rec-timer" style="font-size:0.8rem;font-weight:700;color:#38BDF8;font-variant-numeric:tabular-nums;">00:00</span>
                  </div>
                  <button type="button" class="fl3-send-round-btn" id="fl-send-rec" title="Send voice to Bilingual Coach" aria-label="Send voice">↑</button>
                </div>`
              : `${
                  state.pendingAttachments.length
                    ? `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:8px;">
                        ${state.pendingAttachments
                          .map(
                            (a, i) => `
                          <div class="fl-att-chip" style="background:#0A192F;border:1px solid #1E3A5F;border-radius:8px;padding:4px 8px;display:inline-flex;align-items:center;gap:6px;">
                            ${a.previewUrl && a.mime_type.startsWith("image/") ? `<img src="${a.previewUrl}" style="width:28px;height:28px;object-fit:cover;border-radius:6px;" alt="" />` : "📄"}
                            <span style="font-size:0.76rem;color:#E2E8F0;">${esc(a.name.slice(0, 18))}</span>
                            <button type="button" class="fl-mini-btn" style="padding:2px 5px;" data-fl-rm-pending="${i}" aria-label="Remove attachment">✕</button>
                          </div>
                        `
                          )
                          .join("")}
                        ${
                          hasPendingPhoto
                            ? `<button type="button" class="fl3-btn primary" id="fl-pending-to-walk" style="padding:6px 12px;font-size:0.78rem;">Make 20-Min Podcast</button>`
                            : ""
                        }
                      </div>`
                    : ""
                }

                <textarea id="fl-chat-input" class="fl3-composer-input" rows="1" placeholder="Ask anything in English or Finnish..."></textarea>

                <div class="fl3-composer-actions">
                  <label class="fl3-composer-icon-btn" style="cursor:pointer;" title="Add homework photo, camera snap, or PDF" aria-label="Add photo or file">
                    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    <input type="file" id="fl-input-files" accept="image/*,application/pdf,audio/*" multiple style="display:none;" />
                  </label>
                  <div style="display:flex;align-items:center;gap:6px;">
                    <button type="button" class="fl3-composer-icon-btn ${state.isLiveTranslating ? "danger" : showLiveBar ? "active" : ""}" id="fl-toggle-live-panel" title="Silent Classroom Live (100% muted)" aria-label="Toggle Silent Classroom Live">
                      ${
                        state.isLiveTranslating
                          ? `<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="12" r="6"></circle></svg>`
                          : `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>`
                      }
                    </button>
                    <button type="button" class="fl3-composer-icon-btn" id="fl-start-rec" title="Tap to Talk — Bilingual Voice Coach (EN + FI)" aria-label="Speak to Voice Coach">
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>
                    </button>
                    <button type="button" class="fl3-send-round-btn" id="fl-chat-send" ${state.isSending ? "disabled" : ""} aria-label="Send message">↑</button>
                  </div>
                </div>`
          }
        </div>
      </div>
    `;
  }

  /* ---------- TAB 2: WALK & LISTEN (APPLE MUSIC MINIMUM PLAYER + 17-CHAPTER A1 BOOK) ---------- */
  function renderTabWalkAndListen() {
    const allEps = getAllPodcastEpisodes();
    const ep = allEps.find((x) => x.id === state.podcastEpisodeId) || allEps[0];
    const fullItems = getPodcastItems(ep);
    const items = getActivePodcastItems(ep);
    const curChunk = state.podcastChunk || "p1";
    const queue = Array.isArray(state.podcastQueue) ? state.podcastQueue : [];
    const activeIdx = Math.min(Math.max(0, state.podcastItemIdx || 0), Math.max(0, items.length - 1));
    const currentItem = items[activeIdx] || { fi: "kevät", en: "spring" };
    const estTotalSec = state.podcastTotalDur > 0 ? state.podcastTotalDur : Math.round(items.length * 10);
    const curSec = state.podcastCurSec || 0;
    const pct = estTotalSec > 0 ? Math.min(100, Math.max(0, (curSec / estTotalSec) * 100)) : 0;
    const curSpeed = Number(state.podcastSpeed) || 0.85;
    const speedLabel = curSpeed >= 0.98 ? "1.0×" : `${curSpeed.toFixed(2)}×`;
    const curVoiceName = (state.podcastVoice || "fi-FI-NooraNeural").includes("Selma") ? "Selma" : "Noora";

    return `
      <div class="fl3-grid-walk">
        <!-- LEFT PANEL: APPLE MUSIC-STYLE MINIMUM PLAYER -->
        <section class="fl3-card" aria-label="Walk and Listen Pocket Player">
          <div class="fl3-card-head" style="margin-bottom:10px;">
            <h2 class="fl3-card-title">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18v-6a9 9 0 0 1 18 0v6"></path><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path></svg>
              <span>Pocket Audio</span>
            </h2>
            <div style="display:inline-flex;gap:6px;align-items:center;">
              <button type="button" class="fl3-btn ${state.podcastCreateOpen ? "active" : ""}" id="fl-pod-create-toggle" style="width:32px;height:32px;min-height:32px;padding:0;border-radius:999px;" title="Create custom topic or photo podcast" aria-label="Create custom podcast">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              </button>
              <button type="button" class="fl3-btn ${queue.length ? "active" : ""}" id="fl-pod-queue-toggle" style="padding:5px 11px;font-size:0.74rem;min-height:32px;border-radius:999px;">
                ${queue.length ? `Queue (${queue.length})` : "Playlist"}
              </button>
            </div>
          </div>

          ${
            state.podcastCreateOpen
              ? `<div style="display:flex;gap:6px;margin-bottom:10px;padding:8px;border-radius:14px;background:rgba(7,17,34,0.82);border:1px solid rgba(56,189,248,0.25);">
                  <input type="text" id="fl-pod-custom-topic" class="fl3-input-sm" placeholder="Topic (e.g. doctor, bus) or upload photo/PDF..." aria-label="Custom podcast topic" />
                  <button type="button" class="fl3-btn" id="fl-walk-photo-btn" style="width:40px;padding:0;flex-shrink:0;" title="Build Walk & Listen chapter from Class Photo or PDF" aria-label="Upload Class Photo or PDF"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg></button>
                  <button type="button" class="fl3-btn primary" id="fl-pod-create-btn" style="padding:8px 12px;flex-shrink:0;" ${state.podcastCreating ? "disabled" : ""}>${state.podcastCreating ? `<span class="fl3-spin" aria-hidden="true"></span>` : "Create"}</button>
                </div>`
              : ""
          }
          <input type="file" id="fl-pod-hw-photo" accept="image/*,application/pdf" style="display:none;" />

          ${
            state.podcastQueueOpen
              ? `<div style="background:rgba(7,17,34,0.82);border:1px solid rgba(56,189,248,0.3);border-radius:14px;padding:10px;margin-bottom:10px;">
                  <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
                    <span style="font-size:0.75rem;font-weight:700;color:#CBD5E1;">Pick chapters to play back-to-back</span>
                    ${queue.length ? `<button type="button" class="fl3-btn" id="fl-pod-queue-clear" style="padding:3px 8px;font-size:0.7rem;min-height:24px;">Clear</button>` : ""}
                  </div>
                  <div style="display:flex;flex-direction:column;gap:4px;max-height:160px;overflow-y:auto;margin-bottom:8px;">
                    ${allEps
                      .map((e) => {
                        const checked = queue.includes(e.id);
                        return `<label style="display:flex;align-items:center;gap:8px;padding:5px 8px;border-radius:8px;background:${checked ? "rgba(0,82,180,0.28)" : "rgba(17,34,64,0.45)"};cursor:pointer;font-size:0.78rem;color:#E2E8F0;">
                          <input type="checkbox" data-fl-queue-chk="${esc(e.id)}" ${checked ? "checked" : ""} style="width:15px;height:15px;accent-color:#38BDF8;margin:0;" />
                          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(e.title)}</span>
                        </label>`;
                      })
                      .join("")}
                  </div>
                  <button type="button" class="fl3-btn primary" id="fl-pod-queue-play" style="width:100%;padding:8px;font-size:0.8rem;" ${queue.length ? "" : "disabled"}>
                    Play Selected (${queue.length})
                  </button>
                </div>`
              : ""
          }

          <!-- Clean Chapter Dropdown (01–17 A1 Curriculum with Mastery Checkmarks) -->
          <div style="margin-bottom:8px;">
            <select id="fl-walk-chapter-select" class="fl3-select" aria-label="Select A1 Finnish Book Chapter">
              ${(() => {
                const studied = new Set(getStudiedChapters());
                return allEps
                  .map(
                    (e) => `<option value="${esc(e.id)}" ${e.id === ep.id ? "selected" : ""}>${studied.has(e.id) ? "✓ " : ""}${esc(e.title)} (${getPodcastItems(e).length})</option>`
                  )
                  .join("");
              })()}
            </select>
          </div>

          ${
            fullItems.length > 24
              ? `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:14px;" role="group" aria-label="Lesson Levels">
                  <button type="button" class="fl3-btn ${curChunk === "p1" ? "active" : ""}" data-fl-pod-chunk="p1" style="padding:6px 4px;font-size:0.75rem;min-height:34px;white-space:nowrap;">Words</button>
                  <button type="button" class="fl3-btn ${curChunk === "p2" ? "active" : ""}" data-fl-pod-chunk="p2" style="padding:6px 4px;font-size:0.75rem;min-height:34px;white-space:nowrap;">Phrases</button>
                  <button type="button" class="fl3-btn ${curChunk === "p3" ? "active" : ""}" data-fl-pod-chunk="p3" style="padding:6px 4px;font-size:0.75rem;min-height:34px;white-space:nowrap;">Sentences</button>
                  <button type="button" class="fl3-btn ${curChunk === "all" ? "active" : ""}" data-fl-pod-chunk="all" style="padding:6px 4px;font-size:0.75rem;min-height:34px;white-space:nowrap;">All (${fullItems.length})</button>
                </div>`
              : ""
          }

          <!-- Now Playing Hero (Apple Music Focus) -->
          <div style="text-align:center;padding:12px 8px 8px;">
            <div id="fl-walk-now-fi" class="fl3-now-fi" style="margin:0;">${esc(currentItem.fi)}</div>
            <div id="fl-walk-now-en" class="fl3-now-en" style="margin-top:4px;">${esc(currentItem.en)}</div>
          </div>

          <!-- Center Transport: Prev | Large Play/Pause Circle | Next -->
          <div style="display:flex;align-items:center;justify-content:center;gap:22px;padding:10px 0 14px;">
            <button type="button" class="fl3-btn" id="fl-pod-prev" style="width:46px;height:46px;border-radius:50%;padding:0;" title="Previous phrase" aria-label="Previous phrase"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="19 20 9 12 19 4 19 20" fill="currentColor"></polygon><line x1="5" y1="19" x2="5" y2="5"></line></svg></button>
            ${
              state.podcastLoading
                ? `<button type="button" class="fl3-play-circle" disabled title="Preparing Native Finnish Audio" aria-label="Preparing audio"><span class="fl3-spin fl3-spin-lg" aria-hidden="true"></span></button>`
                : state.podcastPlaying && !state.podcastPaused
                ? `<button type="button" class="fl3-play-circle" id="fl-pod-pause-btn" title="Pause Walk &amp; Listen" aria-label="Pause"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1.2"></rect><rect x="14" y="4" width="4" height="16" rx="1.2"></rect></svg></button>`
                : `<button type="button" class="fl3-play-circle" id="fl-pod-play-btn" title="Play Walk &amp; Listen" aria-label="Play"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" style="margin-left:2px;" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg></button>`
            }
            <button type="button" class="fl3-btn" id="fl-pod-next" style="width:46px;height:46px;border-radius:50%;padding:0;" title="Next phrase" aria-label="Next phrase"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="5 4 15 12 5 20 5 4" fill="currentColor"></polygon><line x1="19" y1="5" x2="19" y2="19"></line></svg></button>
          </div>

          <!-- Slim Progress Bar + Status -->
          <div class="fl3-progress-wrap">
            <div id="fl-walk-progress-bar" class="fl3-progress-track" title="Click to seek audio">
              <div id="fl-walk-progress-fill" class="fl3-progress-fill" style="width:${pct.toFixed(1)}%;"></div>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:0.72rem;color:#94A3B8;margin-top:5px;">
              <span id="fl-walk-time-cur">${fmtMmSs(curSec)}</span>
              <span style="font-size:0.71rem;color:#94A3B8;">${state.podcastLoading ? esc((state.podcastPhase || "Preparing audio...").replace(/^[^\w\s]+\s*/, "")) : state.podcastPlaying ? `Playing • ${esc(state.podcastVoiceLabel || "fi-FI-NooraNeural")}` : `${items.length} phrases`}</span>
              <span id="fl-walk-time-dur">${fmtMmSs(estTotalSec)}</span>
            </div>
          </div>

          <!-- Single Minimal 4-Pill Control Row: Loop | Recall | Speed | Voice -->
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding-top:12px;border-top:1px solid rgba(255,255,255,0.08);">
            <button type="button" class="fl3-btn ${state.podcastLoop ? "active" : ""}" id="fl-pod-loop" style="padding:7px 4px;font-size:0.75rem;min-height:36px;white-space:nowrap;" title="Repeat current chapter">Loop</button>
            <button type="button" class="fl3-btn ${state.podcastRecallMode ? "active" : ""}" id="fl-pod-recall" style="padding:7px 4px;font-size:0.75rem;min-height:36px;white-space:nowrap;" title="Recall Mode: English first → 2.6s pause → Finnish">Recall</button>
            <button type="button" class="fl3-btn" id="fl-pod-speed-cycle" style="padding:7px 4px;font-size:0.75rem;min-height:36px;white-space:nowrap;" title="Tap to cycle speed (0.75× / 0.85× / 1.0×)">${speedLabel}</button>
            <button type="button" class="fl3-btn" id="fl-pod-voice-cycle" style="padding:7px 4px;font-size:0.75rem;min-height:36px;white-space:nowrap;" title="Tap to switch native Finnish voice (Noora / Selma)">${curVoiceName}</button>
          </div>
        </section>

        <!-- RIGHT PANEL: CLEAN PHRASE TRACKLIST + QUIZ -->
        <section class="fl3-card accent" aria-label="Chapter Phrases">
          <div class="fl3-card-head" style="margin-bottom:10px;">
            <div style="min-width:0;">
              <h2 class="fl3-card-title" style="font-size:0.95rem;">
                <span>${esc(ep.title.replace(/^[^\w\s]+\s*/, ""))}</span>
              </h2>
              <div id="fl-walk-now-counter" style="font-size:0.72rem;color:#94A3B8;margin-top:2px;">Phrase ${activeIdx + 1} of ${items.length}</div>
            </div>
            <button type="button" class="fl3-btn primary" id="fl-pod-quiz-chapter" style="padding:6px 12px;font-size:0.76rem;min-height:34px;flex-shrink:0;">Quiz</button>
          </div>

          <div class="fl3-tracklist" aria-label="Episode Phrases">
            ${items
              .map(
                (it, idx) => `
              <div class="fl3-track-row ${idx === activeIdx ? "is-active-walk" : ""}" data-fl-pod-row="${idx}" data-fl-pod-jump="${idx}">
                <div style="min-width:0;flex:1;">
                  <strong style="color:#FFFFFF;font-size:0.88rem;">${idx + 1}. ${esc(it.fi)}</strong>
                  <span style="color:#94A3B8;font-size:0.82rem;"> — ${esc(it.en)}</span>
                </div>
                <span style="color:#38BDF8;font-size:0.78rem;font-weight:700;flex-shrink:0;">▶</span>
              </div>
            `
              )
              .join("")}
          </div>
        </section>
      </div>
    `;
  }

  /* ---------- TAB 3: NOTEBOOK & DRILLS (A1 + A2 POWER GRAMMAR TABLES + MASTERY CHECKS) ---------- */
  const NOTEBOOK_MASTER_TABLES = {
    /* ===== A1 BASIC STRUCTURES (24 TOPICS) ===== */
    olla: {
      level: "A1",
      title: "Pronouns & Olla",
      rows: [
        { fi: "Minä olen / en ole", spoken: "mä oon / mä en oo", note: "1st sg · negative stem: ole", en: "I am / I am not" },
        { fi: "Sinä olet / et ole", spoken: "sä oot / sä et oo", note: "2nd sg", en: "You are / are not" },
        { fi: "Hän on / ei ole", spoken: "se on / se ei oo", note: "3rd sg · gender-neutral", en: "He/She is / is not" },
        { fi: "Me olemme / emme ole", spoken: "me ollaan / me ei olla", note: "1st pl", en: "We are / are not" },
        { fi: "Te olette / ette ole", spoken: "te ootte / te ette oo", note: "2nd pl / polite", en: "You (pl) are / are not" },
        { fi: "He ovat / eivät ole", spoken: "ne on / ne ei oo", note: "3rd pl", en: "They are / are not" },
        { fi: "Minä olen opiskelija.", spoken: "Mä oon opiskelija.", note: "standard A1", en: "I am a student." },
        { fi: "Hän ei ole kotona.", spoken: "Se ei oo kotona.", note: "koti → kotona", en: "He/she is not at home." },
      ],
    },
    harmony_kpt: {
      level: "A1",
      title: "Harmony & KPT",
      rows: [
        { fi: "talo → talossa · koulu → koulusta", spoken: "talos · koulust", note: "back vowels (a, o, u) → back ending", en: "in the house · from school" },
        { fi: "kylä → kylässä · työ → työstä", spoken: "kyläs · työst", note: "front vowels (ä, ö, y) → front ending", en: "in the village · from work" },
        { fi: "Helsinki → Helsingissä · pieni → pienestä", spoken: "Helsingis · pienest", note: "neutral vowels only (e, i) → front", en: "in Helsinki · from small" },
        { fi: "tuli / tuuli / tulli · kuka / kukka", spoken: "short vs long sound", note: "length changes meaning!", en: "fire/wind/customs · who/flower" },
        { fi: "kk:k kukka → kukan · pp:p kauppa → kaupan", spoken: "strong → weak grade", note: "KPT double → single", en: "flower · shop (genitive)" },
        { fi: "tt:t matto → maton · k:∅ jalka → jalan", spoken: "strong → weak grade", note: "KPT gradation", en: "rug · foot (genitive)" },
        { fi: "p:v leipä → leivän · t:d katu → kadun", spoken: "strong → weak grade", note: "KPT gradation", en: "bread · street (genitive)" },
        { fi: "nk:ng pankki → pankin · nt:nn ranta → rannan", spoken: "mp:mm · lt:ll · rt:rr", note: "KPT clusters", en: "bank · beach (genitive)" },
        { fi: "lukea → luen / lukee · ottaa → otan / ottaa", spoken: "en lue · en ota", note: "Type 1: minä/sinä/me/te weak; hän/he strong", en: "to read · to take" },
      ],
    },
    verb_types: {
      level: "A1",
      title: "Verb Types 1–6",
      rows: [
        { fi: "Type 1 (-Va/-Vä): puhua → puhun / en puhu", spoken: "mä puhun / en puhu", note: "drop final -a/-ä; watch KPT", en: "to speak (I speak / don't)" },
        { fi: "Type 2 (-da/-dä): syödä → syön / en syö", spoken: "mä syön / en syö", note: "drop -da/-dä; hän syö (no extra vowel)", en: "to eat" },
        { fi: "Type 2 special: tehdä → teen · nähdä → näen", spoken: "hän tekee · hän näkee", note: "learn stems separately", en: "to do/make · to see" },
        { fi: "Type 3 (-lla/-nna/-rra/-sta): tulla → tulen / en tule", spoken: "mä tuun / en tuu", note: "drop -la/-na/-ra/-ta + add -e-", en: "to come" },
        { fi: "Type 4 (-ata/-ota/-uta): haluta → haluan / en halua", spoken: "mä haluun / en haluu", note: "drop -ta/-tä + add -a/-ä", en: "to want" },
        { fi: "Type 5 (-ita/-itä): tarvita → tarvitsen / en tarvitse", spoken: "mä tarviin / en tarvii", note: "drop -ta/-tä + add -tse-", en: "to need" },
        { fi: "Type 6 (-eta/-etä): vanheta → vanhenen / en vanhene", spoken: "hän vanhenee", note: "drop -ta/-tä + add -ne-", en: "to grow old" },
      ],
    },
    cases_local: {
      level: "A1",
      title: "Partitive & Local",
      rows: [
        { fi: "Juon kahvia. En lue kirjaa. Kaksi kirjaa.", spoken: "Juon kahvii. En lue kirjaa.", note: "Partitive: amount, negative, unfinished, after numbers", en: "I drink coffee. I don't read a book. Two books." },
        { fi: "Odotan bussia. Rakastan sinua.", spoken: "Ootan bussii. Rakastan sua.", note: "Partitive verbs (rektio)", en: "I wait for the bus. I love you." },
        { fi: "kaupassa / kaupasta / kauppaan", spoken: "kaupas / kaupast / kauppaan", note: "Inner: -ssa (in), -sta (from), -Vn (into)", en: "in / from / into the shop" },
        { fi: "pöydällä / pöydältä / pöydälle", spoken: "pöydäl / pöydält / pöydälle", note: "Outer: -lla (on), -lta (off), -lle (onto)", en: "on / from / onto the table" },
        { fi: "kotona / kotoa / kotiin", spoken: "koton / kotoo / kotiin", note: "Special forms of koti", en: "at home / from home / to home" },
        { fi: "pöydän alla / alta / alle · kaupan vieressä", spoken: "genitive + location word", note: "Postpositions follow genitive -n", en: "under / from under / to under · next to" },
        { fi: "Pöydällä on kirja. Pihalla ei ole autoa.", spoken: "Pöydäl on kirja.", note: "Existential: place first; denied → partitive", en: "There is a book on the table. No car in the yard." },
      ],
    },
    modals_imp: {
      level: "A1",
      title: "Possession & Modals",
      rows: [
        { fi: "Minulla on kaksi lasta. Minulla ei ole autoa.", spoken: "Mulla on kaks lasta. Mulla ei oo autoo.", note: "Adessive + on / ei ole + partitive", en: "I have two children. I don't have a car." },
        { fi: "Osaan uida. / En osaa uida.", spoken: "Mä osaan uida.", note: "osata = skill / know how to", en: "I know how to swim." },
        { fi: "Voin tulla. / En voi tulla.", spoken: "Mä voin tulla.", note: "voida = possibility / can", en: "I can come." },
        { fi: "Saan tulla. / En saa tulla.", spoken: "En saa tulla.", note: "saada = permission; en saa = forbidden!", en: "I may come. / I am not allowed to come." },
        { fi: "Minun ei tarvitse tulla.", spoken: "Mun ei tarvii tulla.", note: "no obligation (NOT a ban!)", en: "I do not have to come." },
        { fi: "Tule tänne! / Älä mene!", spoken: "Tuu tänne! / Älä mee!", note: "sinä imperative = minä minus -n", en: "Come here! / Don't go!" },
        { fi: "Tulkaa sisään! / Älkää menkö! / Mennään!", spoken: "Tulkaa sisään! / Mennään!", note: "te imperative + passive 'let's'", en: "Come in (pl)! / Don't go! / Let's go!" },
      ],
    },
    onko: {
      level: "A1",
      title: "Questions (-ko)",
      rows: [
        { fi: "Asutko sinä Helsingissä? — Asun. / En asu.", spoken: "Asutko sä Helsingis?", note: "finite verb + -ko/-kö moves first", en: "Do you live in Helsinki? — Yes / No." },
        { fi: "Puhutko sinä suomea? — Puhun. / En puhu.", spoken: "Puhutsä suomee?", note: "back vowel → -ko", en: "Do you speak Finnish?" },
        { fi: "Ymmärrätkö sinä? — Ymmärrän.", spoken: "Ymmärrätsä?", note: "front vowel → -kö", en: "Do you understand?" },
        { fi: "Missä asut? · Mistä tulet? · Mihin menet?", spoken: "Missä sä asut?", note: "no -ko/-kö with question words!", en: "Where do you live / come from / go?" },
        { fi: "Milloin lähdet? · Miksi opiskelet? · Miten voit?", spoken: "Milloin sä lähet?", note: "when · why · how", en: "When leave? · Why study? · How are you?" },
        { fi: "Kuka hän on? · Mikä tämä on? · Paljonko tämä maksaa?", spoken: "Kuka se on? · Paljon tää maksaa?", note: "kuka (person) · mikä (thing)", en: "Who is he/she? · What is this? · How much?" },
      ],
    },
    days: {
      level: "A1",
      title: "Time & Numbers",
      rows: [
        { fi: "Kello on kolme. · Kello on puoli neljä.", spoken: "Kello on puol neljä.", note: "puoli neljä = 3:30 (half to four!)", en: "It is 3:00. · It is 3:30." },
        { fi: "Kello on varttia yli kolme / varttia vaille neljä.", spoken: "varttii yli / varttii vaille", note: "3:15 / 3:45", en: "Quarter past 3 / Quarter to 4." },
        { fi: "maanantai → maanantaina → maanantaisin", spoken: "tänä / ensi / viime maanantaina", note: "base → on Monday → every Monday", en: "Monday → on Monday → on Mondays" },
        { fi: "yksi, kaksi, kolme, neljä, viisi", spoken: "yks, kaks, kolme, neljä, viis", note: "1–5 · -toista for 11–19", en: "1, 2, 3, 4, 5" },
        { fi: "kuusi, seitsemän, kahdeksan, yhdeksän, kymmenen", spoken: "kuus, seittemän, kaheksan, yheksän", note: "6–10 · 21 = kaksikymmentäyksi", en: "6, 7, 8, 9, 10" },
        { fi: "Tämä maksaa yhden euron. Ostan kaksi omenaa.", spoken: "Tää maksaa yhen euron.", note: "number + singular partitive (2+)", en: "This costs €1. I buy two apples." },
      ],
    },
    everyday: {
      level: "A1",
      title: "Saved Words",
      rows: [
        { fi: "Hyvää huomenta! · Kiitos paljon!", spoken: "Huomenta! · Kiitti!", note: "ole hyvä = you're welcome", en: "Good morning! · Thank you!" },
        { fi: "Anteeksi, voitko toistaa hitaasti?", spoken: "Anteeks, voitsä toistaa?", note: "classroom A1", en: "Excuse me, can you repeat slowly?" },
        { fi: "kirja, vihko ja kynä", spoken: "kirja, vihko ja kynä", note: "classroom objects", en: "book, notebook, and pen" },
      ],
    },

    /* ===== A2 EVERYDAY FINNISH (19 TOPICS) ===== */
    a2_past: {
      level: "A2",
      title: "Past & NUT",
      rows: [
        { fi: "puhua → puhuin / en puhunut (me emme puhuneet)", spoken: "mä puhuin / en puhunu", note: "imperfect -i- · negative = en + NUT", en: "I spoke / I did not speak" },
        { fi: "olla → olin / en ollut (he eivät olleet)", spoken: "mä olin / en ollu", note: "pl NUT ends in -neet/-leet", en: "I was / I was not" },
        { fi: "tulla → tulin / en tullut · mennä → menin / en mennyt", spoken: "mä tulin / en tullu", note: "Type 3 NUT: -lut/-nyt/-sut", en: "I came / didn't · I went / didn't" },
        { fi: "syödä → söin / en syönyt · juoda → join / en juonut", spoken: "mä söin / en syöny", note: "diphthong shortens before -i-", en: "I ate / didn't · I drank / didn't" },
        { fi: "ottaa → otin · antaa → annoin · lukea → luin", spoken: "mä otin · annoin · luin", note: "Type 1 vowel & KPT changes", en: "I took · I gave · I read" },
        { fi: "tietää → tiesin · käydä → kävin · saada → sain", spoken: "mä tiesin · kävin · sain", note: "key irregular past stems", en: "I knew · I visited · I got" },
        { fi: "haluta → halusin / en halunnut · tarvita → tarvitsin", spoken: "mä halusin / en halunnu", note: "Type 4 -si-; Type 5 -tsi-", en: "I wanted / didn't · I needed" },
      ],
    },
    a2_verb_overview: {
      level: "A2",
      title: "Verb Cheat Sheet",
      rows: [
        { fi: "puhua (1) → puhu- → puhun → puhuin → puhunut → puhutaan", spoken: "Type 1 model", note: "Stem | Present | Past | NUT | Passive", en: "to speak (all 5 forms)" },
        { fi: "syödä (2) → syö- → syön → söin → syönyt → syödään", spoken: "Type 2 model", note: "Stem | Present | Past | NUT | Passive", en: "to eat (all 5 forms)" },
        { fi: "tulla (3) → tule- → tulen → tulin → tullut → tullaan", spoken: "Type 3 model", note: "Stem | Present | Past | NUT | Passive", en: "to come (all 5 forms)" },
        { fi: "haluta (4) → halua- → haluan → halusin → halunnut → halutaan", spoken: "Type 4 model", note: "Stem | Present | Past | NUT | Passive", en: "to want (all 5 forms)" },
        { fi: "tarvita (5) → tarvitse- → tarvitsen → tarvitsin → tarvinnut → tarvitaan", spoken: "Type 5 model", note: "Stem | Present | Past | NUT | Passive", en: "to need (all 5 forms)" },
        { fi: "vanheta (6) → vanhene- → vanhenen → vanhenin → vanhennut → vanhetaan", spoken: "Type 6 model", note: "Stem | Present | Past | NUT | Passive", en: "to grow old (all 5 forms)" },
      ],
    },
    a2_perfect_obj: {
      level: "A2",
      title: "Perfect & Objects",
      rows: [
        { fi: "Olen asunut Suomessa kaksi vuotta.", spoken: "Mä oon asunu Suomes kaks vuotta.", note: "Perfect (olla + NUT): continues to now / experience", en: "I have lived in Finland for 2 years." },
        { fi: "Asuin Turussa kaksi vuotta.", spoken: "Mä asuin Turus kaks vuotta.", note: "Imperfect: finished past period", en: "I lived in Turku for 2 years." },
        { fi: "Olen käynyt Lapissa. / En ole käynyt.", spoken: "Mä oon käyny Lapis. / En oo käyny.", note: "negative perfect: en ole + NUT", en: "I have visited Lapland. / I haven't." },
        { fi: "Luen kirjaa. vs Luen kirjan huomenna.", spoken: "in progress (partitive) vs whole goal (total)", note: "Object: two choices", en: "I'm reading a book. vs I'll read the whole book." },
        { fi: "Ostin kirjan. / Ostin kirjat. / En ostanut kirjaa.", spoken: "ordinary active total object (-n / -t)", note: "negative ALWAYS takes partitive!", en: "I bought the book / books / didn't buy." },
        { fi: "Osta kirja! · Kirja ostetaan. · Minun pitää ostaa kirja.", spoken: "imperative / passive / necessity → nominative!", note: "No -n on singular total object here", en: "Buy the book! · Book is bought · Must buy book" },
        { fi: "Näen sinut. Kutsu hänet! En näe sinua.", spoken: "Mä nään sut. En nää sua.", note: "Pronoun total object ends in -t (minut/sinut/hänet)", en: "I see you. Call him/her! I don't see you." },
      ],
    },
    a2_plurals_comp: {
      level: "A2",
      title: "Plurals & Compare",
      rows: [
        { fi: "talo → talot / taloja / talojen / taloissa", spoken: "nom · part · gen · iness (plural)", note: "plural marker -i- / -j-", en: "houses (plural forms)" },
        { fi: "kirja → kirjat / kirjoja / kirjojen · koira → koiria", spoken: "a → o (kirjoja) vs a drops (koiria)", note: "learn plural stem with word type", en: "books · dogs" },
        { fi: "nainen → naiset / naisia / naisten · lapsi → lapsia / lasten", spoken: "huone → huoneita / huoneiden", note: "key high-frequency plurals", en: "women · children · rooms" },
        { fi: "iso → isompi → isoin · pieni → pienempi → pienin", spoken: "comparative -mpi · superlative -in", note: "built on genitive stem", en: "big/bigger/biggest · small/smaller/smallest" },
        { fi: "hyvä → parempi → paras · pitkä → pidempi → pisin", spoken: "halpa → halvempi → halvin", note: "irregulars to memorize!", en: "good/better/best · long/longer/longest" },
        { fi: "Helsinki on suurempi kuin Turku. (Turkua suurempi)", spoken: "Tämä on kaupungin paras kahvila.", note: "kuin + nom OR partitive + comp", en: "Helsinki is bigger than Turku. Best café." },
        { fi: "paljon → enemmän → eniten · hyvin → paremmin → parhaiten", spoken: "vähän → vähemmän → vähiten", note: "comparing amount & manner", en: "more/most · better/best · less/least" },
      ],
    },
    a2_polite_passive: {
      level: "A2",
      title: "Polite, Must & Passive",
      rows: [
        { fi: "Haluaisin kahvin. · Voisitko auttaa? · Saisinko laskun?", spoken: "Mä haluaisin kahvin. · Saisinko laskun?", note: "Polite conditional -isi- (not past!)", en: "I'd like a coffee. · Could you help? · Bill?" },
        { fi: "Minun täytyy mennä. / Minun pitää mennä.", spoken: "Mun täytyy / pitää mennä.", note: "Necessity: genitive + 3rd sg verb", en: "I have to go." },
        { fi: "Minun piti mennä. / Minun ei tarvitse mennä.", spoken: "Mun piti mennä. / Mun ei tarvii mennä.", note: "past necessity · no obligation", en: "I had to go. / I don't have to go." },
        { fi: "Täällä puhutaan suomea. / Täällä ei puhuta englantia.", spoken: "Tääl puhutaan suomee.", note: "Passive present: one form for general people", en: "Finnish is spoken here. / English isn't." },
        { fi: "syödään / ei syödä · tullaan / ei tulla · otetaan / ei oteta", spoken: "Mennään kahville! / Ei mennä vielä.", note: "Negative passive = drop -an/-än", en: "is eaten · is come · Let's go for coffee!" },
      ],
    },
    a2_essive_clauses: {
      level: "A2",
      title: "Essive, -ksi & Clauses",
      rows: [
        { fi: "Työskentelen opettajana. · Lapsena asuin Oulussa.", spoken: "Mä oon töissä opettajana.", note: "Essive -na/-nä: role, state, or day (maanantaina)", en: "I work as a teacher. · As a child in Oulu." },
        { fi: "Opiskelen opettajaksi. · Vesi muuttuu jääksi.", spoken: "Menen Suomeen kahdeksi viikoksi.", note: "Translative -ksi: change, goal, or duration", en: "Studying to become a teacher. · For 2 weeks." },
        { fi: "Tiedän, että hän tulee.", spoken: "Mä tiedän, et se tulee.", note: "että = that (comma before clause)", en: "I know that he/she is coming." },
        { fi: "Opiskelen, koska tarvitsen suomea.", spoken: "koska = because", note: "reason clause", en: "I study because I need Finnish." },
        { fi: "Jos sataa, jään kotiin. · Kun tulen kotiin, syön.", spoken: "jos = if · kun = when", note: "condition & time clauses", en: "If it rains, I stay home. · When I get home, I eat." },
        { fi: "Vaikka sataa, lähden ulos.", spoken: "vaikka = although", note: "concession clause", en: "Although it rains, I go out." },
        { fi: "Nainen, joka asuu täällä… · Kirja, jonka luin…", spoken: "relative pronoun joka / jonka / joissa", note: "case matches job inside the clause", en: "The woman who lives here… · The book I read…" },
      ],
    },
  };

  function getNotebookRows(tableId) {
    const tbl = NOTEBOOK_MASTER_TABLES[tableId] || NOTEBOOK_MASTER_TABLES.olla;
    if (tableId !== "everyday") return tbl.rows;
    const customRows = (state.flashcards || []).slice(0, 25).map((c) => ({
      fi: c.fi,
      spoken: c.spoken || "",
      note: c.baseForm ? `base: ${c.baseForm}` : "saved word",
      en: c.en,
    }));
    const seen = new Set(customRows.map((r) => String(r.fi || "").toLowerCase()));
    const merged = [...customRows];
    for (const r of tbl.rows) {
      if (!seen.has(r.fi.toLowerCase())) merged.push(r);
    }
    return merged;
  }

  function exportNotebookGoodnotes(format) {
    const today = DB.todayStr();
    const keys = Object.keys(NOTEBOOK_MASTER_TABLES);
    if (format === "md") {
      let md = `# ILoveFinland — Finnish A1 & A2 Power Grammar Sheet (${today})\n\n`;
      for (const k of keys) {
        const t = NOTEBOOK_MASTER_TABLES[k];
        const rows = getNotebookRows(k);
        md += `## [${t.level || "A1"}] ${t.title}\n\n| Finnish (Suomi) | English |\n|---|---|\n`;
        rows.forEach((r) => {
          const sp = r.spoken ? ` • spoken: ${r.spoken}` : "";
          md += `| **${r.fi}** ${r.note || sp ? `*(${r.note || ""}${sp})*` : ""} | ${r.en} |\n`;
        });
        md += "\n";
      }
      downloadTextFile(`finnish-goodnotes-study-sheet-${today}.md`, md);
      toast("⬇️ Exported Goodnotes Markdown (.md) sheet!", "success");
      return;
    }
    const win = window.open("", "_blank", "width=880,height=760");
    if (!win) {
      toast("Pop-up blocked — use Export .md or allow pop-ups.", "warning");
      return;
    }
    let sectionsHtml = "";
    for (const k of keys) {
      const t = NOTEBOOK_MASTER_TABLES[k];
      const rows = getNotebookRows(k);
      sectionsHtml += `<h2>${esc(t.title)}</h2><table><thead><tr><th>Finnish (Suomi)</th><th>English</th></tr></thead><tbody>` +
        rows.map((r) => `<tr><td><strong>${esc(r.fi)}</strong>${r.spoken ? ` <span style="color:#0369A1;font-size:12px;">[spoken: ${esc(r.spoken)}]</span>` : ""}${r.note ? ` <span style="color:#475569;font-size:12px;">(${esc(r.note)})</span>` : ""}</td><td>${esc(r.en)}</td></tr>`).join("") +
        `</tbody></table>`;
    }
    win.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Finnish Goodnotes Study Sheet (${today})</title>
      <style>
        body { font-family: 'Inter', -apple-system, sans-serif; color: #0A192F; padding: 28px; max-width: 860px; margin: 0 auto; }
        h1 { color: #003580; font-size: 21px; border-bottom: 3px solid #003580; padding-bottom: 8px; }
        h2 { color: #003580; font-size: 15px; margin-top: 20px; margin-bottom: 6px; }
        table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
        th { background: #0A192F; color: #fff; padding: 9px 12px; text-align: left; }
        td { border: 1px solid #CBD5E1; padding: 8px 12px; }
        @media print { .no-print { display: none; } }
      </style></head><body>
      <div class="no-print" style="text-align:right;margin-bottom:12px;">
        <button onclick="window.print()" style="background:#003580;color:#fff;border:none;padding:9px 16px;border-radius:8px;font-weight:700;cursor:pointer;">🖨️ Print / Save PDF to Goodnotes</button>
      </div>
      <h1>🇫🇮 ILoveFinland — Master A1 Finnish Study Sheet (${today})</h1>
      ${sectionsHtml}
    </body></html>`);
    win.document.close();
  }

  function buildQuestionsFromItems(items, topicLabel) {
    const valid = (items || []).filter((it) => it && it.fi && it.en);
    if (!valid.length) return [];
    const fallbackDistractors = ["good morning", "in the store", "thank you", "zero degrees", "red jacket", "apple"];
    return valid.map((it, i) => {
      const d1 = valid[(i + 3) % valid.length]?.en;
      const d2 = valid[(i + 7) % valid.length]?.en;
      const d3 = valid[(i + 11) % valid.length]?.en;
      const distractors = [d1, d2, d3, ...fallbackDistractors].filter(
        (x, idx, a) => x && x.toLowerCase() !== String(it.en).toLowerCase() && a.indexOf(x) === idx
      );
      const rawOpts = [it.en, distractors[0] || "water", distractors[1] || "tomorrow"];
      // Deterministic rotation based on index so correct answer isn't always first
      const rot = i % rawOpts.length;
      const opts = rawOpts.slice(rot).concat(rawOpts.slice(0, rot));
      return {
        topic: topicLabel,
        promptFi: `Mitä tarkoittaa "${it.fi}"?`,
        promptEn: `What does "${it.fi}" mean in English?`,
        answer: it.en,
        altAnswer: it.fi,
        fullFi: it.fi,
        fullEn: it.en,
        tip: `From ${topicLabel} — tap 🔊 0.75× to hear the exact Finnish pronunciation.`,
        opts,
      };
    });
  }

  const A1_POWER_CHECK_QUESTIONS = [
    { topic: "A1 Check · Vowel Harmony", promptFi: "Add the right ending to kylä (in the village):", promptEn: "Front vowels (ä, ö, y) take -ssä.", answer: "kylässä", fullFi: "Asun pienessä kylässä.", fullEn: "I live in a small village.", tip: "kylä has front vowels (y, ä) → -ssä, not -ssa.", opts: ["kylässä", "kylässa", "kylassa"] },
    { topic: "A1 Check · Negation", promptFi: "Make negative: Minä puhun suomea.", promptEn: "Use negative verb + minä stem without -n.", answer: "En puhu suomea.", altAnswer: "Minä en puhu suomea.", fullFi: "En puhu suomea.", fullEn: "I do not speak Finnish.", tip: "Take puhun, drop -n → puhu, put en in front.", opts: ["En puhu suomea.", "En puhun suomea.", "Ei puhu suomea."] },
    { topic: "A1 Check · Yes/No (-ko/-kö)", promptFi: "Make a yes/no question: Sinä asut Helsingissä.", promptEn: "Attach -ko/-kö to the verb and move it first.", answer: "Asutko Helsingissä?", altAnswer: "Asutko sinä Helsingissä?", fullFi: "Asutko Helsingissä?", fullEn: "Do you live in Helsinki?", tip: "asut has back vowels (a, u) → asutko.", opts: ["Asutko Helsingissä?", "Asutkö Helsingissä?", "Onko sinä asut Helsingissä?"] },
    { topic: "A1 Check · Possession", promptFi: "Say: I have two children.", promptEn: "Owner in adessive (-lla) + on + number + singular partitive.", answer: "Minulla on kaksi lasta.", fullFi: "Minulla on kaksi lasta.", fullEn: "I have two children.", tip: "After numbers 2+, the noun is in singular partitive: lapsi → lasta.", opts: ["Minulla on kaksi lasta.", "Minulla on kaksi lapset.", "Minä olen kaksi lasta."] },
    { topic: "A1 Check · Local Cases", promptFi: "Say: We are in Finland.", promptEn: "me + olla + Suomi in inessive (-ssa).", answer: "Olemme Suomessa.", altAnswer: "Me olemme Suomessa.", fullFi: "Me olemme Suomessa.", fullEn: "We are in Finland.", tip: "Suomi → Suome- + ssa = Suomessa.", opts: ["Olemme Suomessa.", "Olemme Suomissa.", "Olemme Suomella."] },
    { topic: "A1 Check · KPT Verb Gradation", promptFi: "Give the minä form of lukea (to read):", promptEn: "Type 1 verb: k disappears in the weak grade.", answer: "luen", altAnswer: "minä luen", fullFi: "Minä luen kirjaa.", fullEn: "I am reading a book.", tip: "lukea → luen, luet, lukee, luemme, luette, lukevat.", opts: ["luen", "luken", "lukea"] },
    { topic: "A1 Check · Imperative (te)", promptFi: "Say to several people: Come in!", promptEn: "Plural/polite imperative of tulla.", answer: "Tulkaa sisään!", fullFi: "Tulkaa sisään!", fullEn: "Come in! (to several people)", tip: "sinä = tule; te = tulkaa; negative = älä tule / älkää tulko.", opts: ["Tulkaa sisään!", "Tule sisään!", "Tulette sisään!"] },
    { topic: "A1 Check · Telling Time", promptFi: "Say: It is half past three (3:30).", promptEn: "In Finnish, 'puoli' counts toward the NEXT hour.", answer: "Kello on puoli neljä.", fullFi: "Kello on puoli neljä.", fullEn: "It is half past three (3:30).", tip: "puoli neljä = half to four = 3:30!", opts: ["Kello on puoli neljä.", "Kello on puoli kolme.", "Kello on kolme puoli."] },
    { topic: "A1 Check · Modals", promptFi: "Which means 'I do not have to come' (no obligation)?", promptEn: "Don't confuse 'en saa' (forbidden) with 'ei tarvitse'.", answer: "Minun ei tarvitse tulla.", fullFi: "Minun ei tarvitse tulla.", fullEn: "I do not have to come.", tip: "En saa tulla = I am not allowed (ban). Minun ei tarvitse = no obligation.", opts: ["Minun ei tarvitse tulla.", "En saa tulla.", "En osaa tulla."] },
    { topic: "A1 Check · Special Koti", promptFi: "Menen ___ (home, to home).", promptEn: "Koti has special local forms: kotona / kotoa / kotiin.", answer: "kotiin", fullFi: "Menen kotiin.", fullEn: "I am going home.", tip: "kotona (at home), kotoa (from home), kotiin (to home).", opts: ["kotiin", "kotona", "kotoa"] },
  ];

  const A2_POWER_CHECK_QUESTIONS = [
    { topic: "A2 Check · Past Tense", promptFi: "Put into the past: Menen kauppaan.", promptEn: "Imperfect tense of mennä (men- + i + n).", answer: "Menin kauppaan.", fullFi: "Menin kauppaan.", fullEn: "I went to the shop.", tip: "mennä → menen (present) → menin (past).", opts: ["Menin kauppaan.", "Menoin kauppaan.", "Menisin kauppaan."] },
    { topic: "A2 Check · Negative Past", promptFi: "Make negative past: Minä tulin.", promptEn: "Negative verb + NUT participle (tullut).", answer: "En tullut.", altAnswer: "Minä en tullut.", fullFi: "En tullut eilen.", fullEn: "I did not come yesterday.", tip: "Negative past NEVER puts -i- on the verb: en + tullut (pl: emme tulleet).", opts: ["En tullut.", "En tulin.", "En tule."] },
    { topic: "A2 Check · Plural Partitive", promptFi: "Give the plural partitive of kirja (book):", promptEn: "Ends in -a/-ä with plural stem a → o.", answer: "kirjoja", fullFi: "Meillä on paljon kirjoja.", fullEn: "We have many books.", tip: "kirja → kirjoja (plural partitive), kirjojen (plural genitive).", opts: ["kirjoja", "kirjaa", "kirjat"] },
    { topic: "A2 Check · Negative Imperative", promptFi: "Say: Don't go there!", promptEn: "Negative sinä imperative: älä + weak stem.", answer: "Älä mene sinne!", fullFi: "Älä mene sinne!", fullEn: "Don't go there!", tip: "menen → drop -n → mene → Älä mene!", opts: ["Älä mene sinne!", "Ei mene sinne!", "Älkää mene sinne!"] },
    { topic: "A2 Check · Partitive vs Total Object", promptFi: "Say: I am reading the book. (in progress)", promptEn: "Unfinished action takes the partitive object.", answer: "Luen kirjaa.", fullFi: "Luen kirjaa.", fullEn: "I am reading a book (in progress).", tip: "Luen kirjaa (in progress) vs Luen kirjan huomenna (whole book).", opts: ["Luen kirjaa.", "Luen kirjan.", "Luen kirja."] },
    { topic: "A2 Check · Numbers & Total Object", promptFi: "Say: I bought three books.", promptEn: "Past of ostaa (ostin) + kolme + singular partitive.", answer: "Ostin kolme kirjaa.", fullFi: "Ostin kolme kirjaa.", fullEn: "I bought three books.", tip: "After a number 2+, the noun stays singular partitive: kolme kirjaa.", opts: ["Ostin kolme kirjaa.", "Ostin kolme kirjat.", "Ostin kolme kirjoja."] },
    { topic: "A2 Check · Comparison", promptFi: "Say: Helsinki is bigger than Turku.", promptEn: "Comparative -mpi (suuri → suurempi) + kuin.", answer: "Helsinki on suurempi kuin Turku.", altAnswer: "Helsinki on Turkua suurempi.", fullFi: "Helsinki on suurempi kuin Turku.", fullEn: "Helsinki is bigger than Turku.", tip: "suuri → suurempi → suurin. Also valid: Helsinki on Turkua suurempi.", opts: ["Helsinki on suurempi kuin Turku.", "Helsinki on suurin kuin Turku.", "Helsinki on suuri kuin Turku."] },
    { topic: "A2 Check · Passive Present", promptFi: "Passive of puhua: Täällä ___ suomea.", promptEn: "Type 1 weak stem + -taan/-tään.", answer: "puhutaan", fullFi: "Täällä puhutaan suomea.", fullEn: "Finnish is spoken here.", tip: "puhua → puhutaan (negative: ei puhuta).", opts: ["puhutaan", "puhuu", "puhuvat"] },
    { topic: "A2 Check · Necessity", promptFi: "Say: I have to go.", promptEn: "Genitive person (Minun) + täytyy/pitää + base verb.", answer: "Minun täytyy mennä.", altAnswer: "Minun pitää mennä.", fullFi: "Minun täytyy mennä.", fullEn: "I have to go.", tip: "In necessity constructions, the person is in genitive (Minun) and verb stays 3rd sg.", opts: ["Minun täytyy mennä.", "Minä täytyyn mennä.", "Minulla täytyy mennä."] },
    { topic: "A2 Check · Polite Conditional", promptFi: "Say politely: I would like a coffee.", promptEn: "Conditional -isi- of haluta: haluaisin.", answer: "Haluaisin kahvin.", altAnswer: "Haluaisin kahvia.", fullFi: "Haluaisin kahvin.", fullEn: "I would like a coffee.", tip: "Polite -isi- softens requests: Haluaisin…, Voisitko…, Saisinko…", opts: ["Haluaisin kahvin.", "Halusin kahvin.", "Haluan kahvin."] },
    { topic: "A2 Check · Perfect Tense", promptFi: "Say: I have lived in Finland for two years. (still living here)", promptEn: "Present olla + NUT participle (olen asunut).", answer: "Olen asunut Suomessa kaksi vuotta.", fullFi: "Olen asunut Suomessa kaksi vuotta.", fullEn: "I have lived in Finland for two years.", tip: "Asuin = finished past. Olen asunut = continues to now!", opts: ["Olen asunut Suomessa kaksi vuotta.", "Asuin Suomessa kaksi vuotta.", "Olen asuin Suomessa kaksi vuotta."] },
    { topic: "A2 Check · Essive vs Translative", promptFi: "Opiskelen ___ (to become a teacher).", promptEn: "Change / goal takes translative -ksi (opettajaksi).", answer: "opettajaksi", fullFi: "Opiskelen opettajaksi.", fullEn: "I am studying to become a teacher.", tip: "opettajana (-na = role now: work as) vs opettajaksi (-ksi = becoming).", opts: ["opettajaksi", "opettajana", "opettajassa"] },
  ];

  function getCombinedQuizPool() {
    const src = state.quizSource || "mixed";
    const allEps = getAllPodcastEpisodes();
    const curEp = allEps.find((x) => x.id === state.podcastEpisodeId) || allEps[0];
    const podItems = getPodcastItems(curEp);
    const podQs = buildQuestionsFromItems(podItems, curEp.title);
    const savedQs = buildQuestionsFromItems((state.flashcards || []).slice(0, 14), "Saved Words");
    const a1Pool = [...A1_POWER_CHECK_QUESTIONS, ...SCHOOL_FINNISH_QUESTIONS];
    const a2Pool = [...A2_POWER_CHECK_QUESTIONS];
    const mistakes = loadMistakeBank();

    if (src === "mistakes") {
      return mistakes.length ? mistakes : a1Pool;
    }
    if (src === "podcast") {
      return podQs.length ? podQs : a1Pool;
    }
    if (src === "a1" || src === "grammar") {
      return a1Pool;
    }
    if (src === "a2") {
      return a2Pool;
    }
    // Mixed: interleave A1 Check + A2 Check + current chapter + saved words
    const mixed = [];
    const maxLen = Math.max(podQs.length, a1Pool.length, a2Pool.length, savedQs.length);
    for (let i = 0; i < maxLen; i++) {
      if (a1Pool[i]) mixed.push(a1Pool[i]);
      if (a2Pool[i]) mixed.push(a2Pool[i]);
      if (podQs[i]) mixed.push(podQs[i]);
      if (savedQs[i]) mixed.push(savedQs[i]);
    }
    return mixed.length ? mixed : a1Pool;
  }

  function getActiveQuizQuestion() {
    const src = state.quizSource || "mixed";
    if (src !== "mistakes" && state.weakQuizQueue && state.weakQuizQueue.length && state.streetIdx > 0 && state.streetIdx % 4 === 0) {
      return state.weakQuizQueue[0];
    }
    const quizPool = getCombinedQuizPool();
    return quizPool[state.streetIdx % quizPool.length];
  }

  function renderTabNotebookAndDrills() {
    const nbLevel = state.notebookLevel === "A2" ? "A2" : "A1";
    const levelTables = Object.entries(NOTEBOOK_MASTER_TABLES).filter(([, meta]) => (meta.level || "A1") === nbLevel);
    let tblId = state.notebookTableId || levelTables[0][0];
    if (!levelTables.some(([id]) => id === tblId)) {
      tblId = levelTables[0][0];
      state.notebookTableId = tblId;
    }
    const rows = getNotebookRows(tblId);
    const q = getActiveQuizQuestion();
    const quizSrc = state.quizSource || "mixed";
    const quizMode = state.quizInputMode || "mc";
    const mistakeCount = loadMistakeBank().length;

    return `
      <div class="fl3-stack-notebook">
        <!-- TOP CARD: QUICK A1–A2 MASTERY QUIZ -->
        <section class="fl3-card accent" aria-label="Quick A1-A2 Practice Quiz">
          <div class="fl3-card-head">
            <h2 class="fl3-card-title">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="6"></circle><circle cx="12" cy="12" r="2"></circle></svg>
              <span>Quick A1–A2 Quiz</span>
            </h2>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="fl3-badge">${esc(q.topic)}</span>
              <span class="fl3-badge">Score: ${state.streetScore}</span>
            </div>
          </div>

          <!-- Quiz Source Pills + Answer Mode Toggle -->
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="fl3-btn ${quizSrc === "mixed" ? "active" : ""}" data-fl-quiz-source="mixed" style="padding:7px 11px;">Mixed</button>
              <button type="button" class="fl3-btn ${quizSrc === "a1" || quizSrc === "grammar" ? "active" : ""}" data-fl-quiz-source="a1" style="padding:7px 11px;">A1 Check</button>
              <button type="button" class="fl3-btn ${quizSrc === "a2" ? "active" : ""}" data-fl-quiz-source="a2" style="padding:7px 11px;">A2 Check</button>
              <button type="button" class="fl3-btn ${quizSrc === "podcast" ? "active" : ""}" data-fl-quiz-source="podcast" style="padding:7px 11px;">Chapter</button>
              ${mistakeCount > 0 ? `<button type="button" class="fl3-btn ${quizSrc === "mistakes" ? "active" : ""}" data-fl-quiz-source="mistakes" style="padding:7px 11px;border-color:rgba(248,113,113,0.45);color:#FCA5A5;">Mistakes (${mistakeCount})</button>` : ""}
            </div>
            <div style="display:flex;gap:6px;">
              <button type="button" class="fl3-btn ${quizMode === "mc" ? "active" : ""}" data-fl-quiz-mode="mc" style="padding:7px 11px;">Choices</button>
              <button type="button" class="fl3-btn ${quizMode === "type" ? "active" : ""}" data-fl-quiz-mode="type" style="padding:7px 11px;">Type</button>
            </div>
          </div>

          <div style="background:rgba(10,25,47,0.85);border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:16px;margin-bottom:14px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
            <div>
              <div style="font-size:1.22rem;font-weight:700;color:#FFFFFF;margin-bottom:4px;">${esc(q.promptFi)}</div>
              <div style="font-size:0.88rem;color:#94A3B8;">${esc(q.promptEn)}</div>
            </div>
            <button type="button" class="fl3-speaker-btn" data-fl-speak-slow="${esc(q.fullFi)}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg> 0.75×</button>
          </div>

          ${
            quizMode === "type"
              ? `<div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <input type="text" id="fl-quiz-type-input" class="fl3-input-sm" style="flex:1;min-width:200px;padding:11px 14px;font-size:0.95rem;" placeholder="Type your answer and press Enter..." autocomplete="off" />
                  <button type="button" class="fl3-btn primary" id="fl-quiz-type-submit" style="padding:10px 18px;">Check</button>
                </div>`
              : `<div style="display:flex;flex-direction:column;gap:8px;">
                  ${q.opts
                    .map(
                      (opt) => `<button type="button" class="fl3-quiz-opt" data-fl-street-ans="${esc(opt)}">${esc(opt)}</button>`
                    )
                    .join("")}
                </div>`
          }

          ${
            state.streetFeedback
              ? `<div style="margin-top:14px;padding:14px;border-radius:14px;background:rgba(10,25,47,0.88);border:1px solid ${state.streetFeedback.ok ? "rgba(52,211,153,0.45)" : "rgba(56,189,248,0.4)"};">
                   ${state.streetFeedback.roast ? `<div style="color:#E0F2FE;font-size:0.82rem;margin-bottom:6px;">${esc(state.streetFeedback.roast)}</div>` : ""}
                   <div style="font-weight:700;color:${state.streetFeedback.ok ? "#6EE7B7" : "#FCA5A5"};font-size:0.94rem;">
                     ${state.streetFeedback.ok ? "Correct — well done" : `Correct answer: ${esc(q.answer)}`}
                   </div>
                   <div style="color:#FFFFFF;font-weight:700;margin-top:6px;">${esc(q.fullFi)}</div>
                   <div style="color:#38BDF8;font-size:0.86rem;margin-top:2px;">${esc(q.fullEn)}</div>
                   <div style="color:#CBD5E1;font-size:0.8rem;margin-top:5px;">${esc(q.tip)}</div>
                   <button type="button" class="fl3-btn primary" id="fl-street-next" style="margin-top:12px;width:100%;">Next Question →</button>
                 </div>`
              : ""
          }
        </section>

        <!-- BOTTOM CARD: A1 & A2 POWER GRAMMAR REFERENCE TABLES -->
        <section class="fl3-card" aria-label="A1 and A2 Power Grammar Reference Tables">
          <div class="fl3-card-head">
            <h2 class="fl3-card-title">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
              <span>Power Grammar (${nbLevel})</span>
            </h2>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="fl3-btn ${nbLevel === "A1" ? "active" : ""}" data-fl-nb-level="A1" style="padding:6px 11px;">A1</button>
              <button type="button" class="fl3-btn ${nbLevel === "A2" ? "active" : ""}" data-fl-nb-level="A2" style="padding:6px 11px;">A2</button>
              <button type="button" class="fl3-btn ${state.showSpokenTable ? "active" : ""}" id="fl-nb-spoken-toggle" title="Show everyday spoken Finnish (puhekieli)">Spoken: ${state.showSpokenTable ? "ON" : "OFF"}</button>
              <button type="button" class="fl3-btn" id="fl-nb-export-md">Export .md</button>
              <button type="button" class="fl3-btn primary" id="fl-nb-export-pdf">PDF</button>
            </div>
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
            ${levelTables.map(([id, meta]) => `
              <button type="button" class="fl3-btn ${tblId === id ? "active" : ""}" data-fl-nb-table="${id}">${esc(meta.title)}</button>
            `).join("")}
          </div>

          ${
            tblId === "everyday"
              ? `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;padding:10px 12px;background:rgba(10,25,47,0.85);border:1px solid rgba(255,255,255,0.08);border-radius:12px;">
                  <input type="text" id="fl-nb-add-fi" class="fl3-input-sm" style="flex:1;min-width:140px;" placeholder="Add Finnish word (e.g. omena)..." />
                  <input type="text" id="fl-nb-add-en" class="fl3-input-sm" style="flex:1;min-width:140px;" placeholder="English meaning (e.g. apple)..." />
                  <button type="button" class="fl3-btn primary" id="fl-nb-add-btn" style="padding:8px 14px;">+ Add</button>
                </div>`
              : ""
          }

          <div class="fl3-table-wrap">
            <table class="fl3-table">
              <thead>
                <tr>
                  <th style="width:56%;">Finnish (Suomi)</th>
                  <th>English</th>
                </tr>
              </thead>
              <tbody>
                ${rows
                  .map(
                    (r) => `
                  <tr>
                    <td>
                      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
                        <div>
                          <strong style="color:#FFFFFF;font-size:0.94rem;">${esc(r.fi)}</strong>
                          ${state.showSpokenTable && r.spoken ? `<div style="font-size:0.75rem;color:#38BDF8;margin-top:2px;font-weight:600;">spoken: ${esc(r.spoken)}</div>` : ""}
                          ${r.note ? `<div style="font-size:0.74rem;color:#94A3B8;margin-top:2px;">${esc(r.note)}</div>` : ""}
                        </div>
                        <button type="button" class="fl3-speaker-btn" data-fl-speak-slow="${esc(r.fi)}" title="Listen slowly (0.75×)"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg> 0.75×</button>
                      </div>
                    </td>
                    <td style="color:#38BDF8;font-weight:600;">${esc(r.en)}</td>
                  </tr>
                `
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    `;
  }

  /* ---------- SLIDE-OVER DRAWER (☰: CHATS, FLASHCARDS, NOTES, SETTINGS) ---------- */
  function renderSlideDrawer(settings, prog, dueCount) {
    const t = state.drawerTab;
    const dueCards = state.flashcards.filter((c) => (c.dueAt || 0) <= Date.now());
    const activeCard = dueCards[0] || state.flashcards[0];
    const u = (state.status && state.status.usage) || { used: 0, limit: 60, remaining: 60 };

    return `
      <div class="fl-drawer-backdrop" id="fl-drawer-backdrop">
        <div class="fl-drawer-sheet">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div style="display:inline-flex;align-items:center;gap:8px;min-width:0;">
              <img src="/assets/ilf-heart.png" alt="ILoveFinland" class="fl3-brand-icon" />
              <strong style="font-size:0.96rem;color:#fff;white-space:nowrap;">Finnish Lab</strong>
            </div>
            <div style="display:inline-flex;align-items:center;gap:6px;flex-shrink:0;">
              <button type="button" class="fl-btn sm" id="fl-back-to-studio" title="Go to Studio Dashboard &amp; Articles" style="display:inline-flex;align-items:center;gap:5px;padding:5px 10px;">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
                <span>Studio</span>
              </button>
              <button type="button" class="fl-btn sm" id="fl-close-drawer" aria-label="Close menu">✕</button>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;">
            <button type="button" class="fl-btn sm ${t === "chats" ? "active" : ""}" data-fl-dtab="chats">Chats</button>
            <button type="button" class="fl-btn sm ${t === "flashcards" ? "active" : ""}" data-fl-dtab="flashcards">Cards${dueCount ? ` (${dueCount})` : ""}</button>
            <button type="button" class="fl-btn sm ${t === "notes" ? "active" : ""}" data-fl-dtab="notes">Notes</button>
            <button type="button" class="fl-btn sm ${t === "settings" ? "active" : ""}" data-fl-dtab="settings" aria-label="Settings"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg></button>
          </div>

          ${
            t === "chats"
              ? `<div>
                  <button type="button" class="fl-btn primary sm" id="fl-drawer-new-chat" style="width:100%;margin-bottom:10px;">+ New Chat</button>
                  ${
                    state.conversations.length
                      ? state.conversations
                          .map(
                            (c) => `
                        <div class="fl-vocab-row" style="cursor:pointer;${c.id === state.activeConvId ? "border-color:#38bdf8;" : ""}" data-fl-select-conv="${c.id}">
                          <span style="font-size:0.82rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(c.title)}</span>
                          <button type="button" class="fl-mini-btn" data-fl-del-conv="${c.id}" title="Delete">${ICO.trash}</button>
                        </div>
                      `
                          )
                          .join("")
                      : `<div style="font-size:0.8rem;color:#94a3b8;">No saved chats yet.</div>`
                  }
                </div>`
              : t === "flashcards"
              ? `<div>
                  ${
                    activeCard
                      ? `<div class="fl-flashcard-stage" id="fl-card-flip">
                          <div style="font-size:0.72rem;color:#94a3b8;">${state.flashcardFlipped ? "ENGLISH" : "FINNISH (tap to flip)"}</div>
                          <div style="font-size:1.3rem;font-weight:800;color:#fff;">${esc(state.flashcardFlipped ? activeCard.en : activeCard.fi)}</div>
                        </div>
                        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px;">
                          <button type="button" class="fl-btn danger sm" data-fl-rate-card="${activeCard.id}" data-fl-rating="again">Again</button>
                          <button type="button" class="fl-btn primary sm" data-fl-rate-card="${activeCard.id}" data-fl-rating="good">Good</button>
                          <button type="button" class="fl-btn success sm" data-fl-rate-card="${activeCard.id}" data-fl-rating="easy">Easy</button>
                        </div>
                        <button type="button" class="fl-btn sm" id="fl-cards-to-podcast" style="width:100%;margin-top:8px;">${ICO.headphones} Listen to Saved Words as Podcast</button>`
                      : `<div style="font-size:0.82rem;color:#94a3b8;margin-bottom:10px;">No flashcards yet. Tap the Star icon on any reply or add a word below!</div>`
                  }
                  <div style="display:flex;flex-direction:column;gap:6px;margin-top:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.08);">
                    <input type="text" id="fl-new-card-fi" class="fl-input" placeholder="Finnish word" />
                    <input type="text" id="fl-new-card-en" class="fl-input" placeholder="English meaning" />
                    <button type="button" class="fl-btn primary sm" id="fl-add-custom-card">+ Save Flashcard</button>
                  </div>
                  ${
                    state.flashcards.length
                      ? `<div style="margin-top:14px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.08);">
                           <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                             <strong style="font-size:0.8rem;color:#e2e8f0;">All Saved Words (${state.flashcards.length})</strong>
                           </div>
                           <input type="text" id="fl-card-search" class="fl-input" value="${esc(state.cardSearch || "")}" placeholder="Search Finnish or English..." style="margin-bottom:8px;font-size:0.78rem;padding:7px 10px;" />
                           <div style="display:flex;flex-direction:column;gap:6px;">
                             ${state.flashcards
                               .filter((c) => {
                                 const q = (state.cardSearch || "").trim().toLowerCase();
                                 return !q || (c.fi || "").toLowerCase().includes(q) || (c.en || "").toLowerCase().includes(q);
                               })
                               .map(
                                 (c) => `
                               <div class="fl-vocab-row" style="padding:8px 10px;margin:0;">
                                 <div style="min-width:0;flex:1;">
                                   <div style="font-size:0.82rem;font-weight:700;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(c.fi)}</div>
                                   <div style="font-size:0.73rem;color:#94a3b8;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(c.en)}</div>
                                 </div>
                                 <div style="display:flex;gap:2px;flex-shrink:0;">
                                   <button type="button" class="fl-mini-btn" data-fl-speak="${esc(c.fi)}" title="Hear pronunciation">${ICO.listen}</button>
                                   <button type="button" class="fl-mini-btn" data-fl-del-card="${c.id}" title="Delete card" style="color:#fca5a5;">✕</button>
                                 </div>
                               </div>
                             `
                               )
                               .join("")}
                           </div>
                         </div>`
                      : ""
                  }
                </div>`
              : t === "notes"
              ? `<div>
                  ${
                    state.notes.length
                      ? state.notes
                          .map(
                            (n) => `
                        <div class="fl-vocab-row" style="flex-direction:column;align-items:stretch;">
                          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                            <strong style="font-size:0.82rem;">${esc(n.title)}</strong>
                            <div style="display:flex;gap:4px;">
                              <button type="button" class="fl-mini-btn" data-fl-export-note="${n.id}">⬇️</button>
                              <button type="button" class="fl-mini-btn" data-fl-del-note="${n.id}" title="Delete">${ICO.trash}</button>
                            </div>
                          </div>
                          <div style="font-size:0.76rem;color:#cbd5e1;margin-top:4px;">${renderMarkdownLite((n.content || "").slice(0, 220))}</div>
                        </div>
                      `
                          )
                          .join("")
                      : `<div style="font-size:0.82rem;color:#94a3b8;">No saved notes yet. Tap 💾 Save on any reply!</div>`
                  }
                </div>`
              : `<div style="display:flex;flex-direction:column;gap:10px;font-size:0.82rem;">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;background:rgba(255,255,255,0.05);padding:8px 10px;border-radius:10px;">
                    <div style="min-width:0;">
                      <div style="font-size:0.76rem;font-weight:700;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">👤 ${esc(state.userEmail || "Signed In")}</div>
                      <div style="font-size:0.68rem;color:#6ee7b7;">${state.role === "admin" ? "👑 Admin • Auto-Sync ON" : "🎓 Student • Auto-Sync ON"}</div>
                    </div>
                    <button type="button" class="fl-btn danger sm" id="fl-signout-btn" style="padding:5px 9px;font-size:0.72rem;">Sign Out</button>
                  </div>

                  <div>
                    <label style="color:#94a3b8;font-size:0.74rem;">Level</label>
                    <select id="fl-level-select" class="fl-select">
                      <option value="A1" ${settings.level === "A1" ? "selected" : ""}>A1 (Beginner)</option>
                      <option value="A2" ${settings.level === "A2" ? "selected" : ""}>A2 (Elementary)</option>
                    </select>
                  </div>
                  ${
                    state.role === "admin"
                      ? `<div class="fl-admin-share-card">
                          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                            <strong style="color:#fff;font-size:0.84rem;">👥 Access Requests &amp; Users</strong>
                            <button type="button" class="fl-mini-btn" id="fl-refresh-users-btn" title="Refresh list">↻</button>
                          </div>
                          <div style="font-size:0.73rem;color:#cbd5e1;line-height:1.4;">
                            Share this single link — friends Sign Up, then you approve them here. They see <strong>only</strong> Finnish Lab.
                          </div>
                          <div style="display:flex;gap:6px;">
                            <input type="text" readonly id="fl-student-share-url" class="fl-input" value="${esc(window.location.origin + "/")}" style="font-size:0.74rem;padding:7px 9px;" />
                            <button type="button" class="fl-btn primary sm" id="fl-copy-student-url">📋 Copy</button>
                          </div>
                          ${
                            state.adminUsers.length
                              ? `<div style="display:flex;flex-direction:column;gap:6px;margin-top:4px;">
                                  ${state.adminUsers
                                    .map(
                                      (usr) => `
                                    <div style="background:rgba(15,23,42,0.7);border:1px solid rgba(255,255,255,0.1);border-radius:10px;padding:8px;display:flex;flex-direction:column;gap:5px;">
                                      <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                                        <strong style="font-size:0.78rem;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(usr.name)}</strong>
                                        <span style="font-size:0.68rem;font-weight:700;color:${usr.status === "approved" ? "#6ee7b7" : usr.status === "pending" ? "#fde047" : "#fca5a5"};">
                                          ${usr.status === "approved" ? "✅ Approved" : usr.status === "pending" ? "⏳ Pending" : "🚫 Revoked"}
                                        </span>
                                      </div>
                                      <div style="font-size:0.71rem;color:#94a3b8;overflow:hidden;text-overflow:ellipsis;">${esc(usr.email)} ${usr.email_verified ? "• ✉️ Verified" : "• Unverified"}</div>
                                      ${usr.verify_code ? `<div style="font-size:0.71rem;color:#7dd3fc;">Verify code: <strong>${esc(usr.verify_code)}</strong></div>` : ""}
                                      ${usr.reset_code ? `<div style="font-size:0.71rem;color:#fde047;">Reset code: <strong>${esc(usr.reset_code)}</strong></div>` : ""}
                                      <div style="display:flex;gap:5px;flex-wrap:wrap;">
                                        ${usr.status !== "approved" ? `<button type="button" class="fl-btn success sm" data-fl-user-act="approve" data-fl-user-email="${esc(usr.email)}" style="padding:4px 8px;font-size:0.72rem;">✅ Approve</button>` : ""}
                                        ${usr.status === "approved" ? `<button type="button" class="fl-btn danger sm" data-fl-user-act="revoke" data-fl-user-email="${esc(usr.email)}" style="padding:4px 8px;font-size:0.72rem;">🚫 Revoke</button>` : ""}
                                        <button type="button" class="fl-mini-btn" data-fl-user-act="delete" data-fl-user-email="${esc(usr.email)}" title="Delete user">${ICO.trash}</button>
                                      </div>
                                    </div>
                                  `
                                    )
                                    .join("")}
                                </div>`
                              : `<div style="font-size:0.74rem;color:#94a3b8;padding:4px 0;">No friends signed up yet. Share your link above!</div>`
                          }
                        </div>`
                      : ""
                  }
                  <button type="button" id="fl-roast-toggle" class="fl-btn sm ${isRoastEnabled() ? "active" : ""}">
                    ${isRoastEnabled() ? "😊 Friendly Coach Banter: ON" : "📘 Classic Calm Tutor: ON"}
                  </button>
                  <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.09);border-radius:12px;padding:9px;display:flex;flex-direction:column;gap:6px;">
                    <strong style="font-size:0.76rem;color:#e2e8f0;">🔑 Change Password</strong>
                    <input type="password" id="fl-cur-pass" class="fl-input" placeholder="Current password" style="font-size:0.76rem;padding:6px 8px;" />
                    <input type="password" id="fl-new-pass" class="fl-input" placeholder="New password (min 6 chars)" style="font-size:0.76rem;padding:6px 8px;" />
                    <button type="button" class="fl-btn sm" id="fl-change-pass-btn">Update Password</button>
                  </div>
                  <div style="font-size:0.72rem;color:#94a3b8;line-height:1.45;">
                    💾 <strong>Smart Storage &amp; Sync:</strong> Photos auto-compress (~120 KB), audio auto-clears, and your chats auto-sync across phone, iPad &amp; laptop.
                  </div>
                  ${state.role === "admin" ? `<button type="button" id="fl-focus-toggle" class="fl-btn sm ${state.focusMode ? "active" : ""}">${state.focusMode ? "↙ Show Studio Sidebar" : "⛶ Full-Screen Focus Mode"}</button>` : ""}
                  <div style="color:#94a3b8;display:inline-flex;align-items:center;gap:5px;">${ICO.flame} Streak: ${prog.streakDays || 0}d • AI left today: ${u.remaining}/${u.limit}</div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;padding-top:8px;border-top:1px solid rgba(255,255,255,0.08);">
                    <button type="button" class="fl-btn primary sm" id="fl-export-backup">⬇️ Export</button>
                    <label class="fl-btn sm" style="cursor:pointer;">⬆️ Import<input type="file" id="fl-import-backup" accept="application/json" style="display:none;" /></label>
                    <button type="button" class="fl-btn sm" id="fl-cloud-push">☁️ Save Sync</button>
                    <button type="button" class="fl-btn sm" id="fl-cloud-pull">☁️ Load Sync</button>
                  </div>
                </div>`
          }
        </div>
      </div>
    `;
  }

  /* ---------- FLOATING STUDIO AI LAUNCHER (ADMIN-ONLY, OUTSIDE LAB & STUDIO AI) ---------- */
  function mountFloatingAndSidePanel() {
    if (state.isStudentRoute || state.role === "student") return;
    if (document.getElementById("fl-floating-launcher")) return;
    const launcher = document.createElement("button");
    launcher.id = "fl-floating-launcher";
    launcher.type = "button";
    launcher.className = "fl-floating-launcher";
    launcher.innerHTML = `${ICO.explain}<span>Studio AI</span> <span id="sai-float-open-tab" title="Open Studio AI in New Tab" style="margin-left:6px;padding:1px 6px;background:rgba(255,255,255,0.22);border-radius:6px;font-size:0.75rem;font-weight:800;display:inline-block;">↗</span>`;
    launcher.onclick = (e) => {
      if (e.target && e.target.id === "sai-float-open-tab") {
        e.preventDefault();
        e.stopPropagation();
        window.open("/#studio-ai", "_blank");
        return;
      }
      if (window.openStudioAIChatView) window.openStudioAIChatView();
      else toggleSidePanel(true);
    };
    document.body.appendChild(launcher);

    const panel = document.createElement("aside");
    panel.id = "fl-side-panel";
    panel.className = "fl-side-panel";
    document.body.appendChild(panel);
    renderSidePanel();
  }

  function toggleSidePanel(open) {
    state.sidePanelOpen = typeof open === "boolean" ? open : !state.sidePanelOpen;
    const panel = document.getElementById("fl-side-panel");
    if (panel) panel.classList.toggle("open", state.sidePanelOpen);
    if (state.sidePanelOpen) { renderSidePanel(); scrollChatsToBottom(); }
  }

  function renderSidePanel() {
    const panel = document.getElementById("fl-side-panel");
    if (!panel) return;
    const conv = getActiveConv();
    const msgs = conv ? conv.messages || [] : [];
    panel.innerHTML = `
      <div class="fl-side-header">
        <strong style="color:#fff;font-size:0.9rem;">🇫🇮 Finnish Tutor</strong>
        <div style="display:flex;gap:6px;">
          <button type="button" class="fl-btn primary sm" id="fl-side-expand">⛶ Full Lab</button>
          <button type="button" class="fl-btn sm" id="fl-side-close">✕</button>
        </div>
      </div>
      <div class="fl-side-body">
        <div class="fl-side-messages">
          ${msgs.length ? msgs.slice(-10).map((m, i) => renderMessageBubble(m, i)).join("") : `<div class="fl-msg assistant">Hei! Ask any Finnish question while you work.</div>`}
          ${state.isSending ? `<div class="fl-msg assistant">⏳ Thinking...</div>` : ""}
        </div>
        <div style="display:flex;gap:6px;">
          <input type="text" id="fl-side-input" class="fl-input" style="padding:8px 10px;" placeholder="Ask Finnish Tutor..." />
          <button type="button" class="fl-send-circle" id="fl-side-send" ${state.isSending ? "disabled" : ""}>↑</button>
        </div>
      </div>
    `;
    panel.querySelector("#fl-side-close")?.addEventListener("click", () => toggleSidePanel(false));
    panel.querySelector("#fl-side-expand")?.addEventListener("click", () => { toggleSidePanel(false); window.openFinnishLabView?.(); });
    const sendSide = () => {
      const inp = panel.querySelector("#fl-side-input");
      if (!inp || !inp.value.trim()) return;
      const v = inp.value.trim();
      inp.value = "";
      sendMessage(v);
    };
    panel.querySelector("#fl-side-send")?.addEventListener("click", sendSide);
    panel.querySelector("#fl-side-input")?.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); sendSide(); } });
    bindCommonMessageButtons(panel);
  }

  /* ---------- EVENT WIRING ---------- */
  function bindCommonMessageButtons(container) {
    container.querySelectorAll("[data-fl-speak]").forEach((b) => { b.onclick = () => speakFinnish(b.getAttribute("data-fl-speak"), false, b.getAttribute("data-fl-speak-id")); });
    container.querySelectorAll("[data-fl-speak-slow]").forEach((b) => { b.onclick = () => speakFinnish(b.getAttribute("data-fl-speak-slow"), true, b.getAttribute("data-fl-speak-id")); });
    container.querySelectorAll("[data-fl-stop-speak]").forEach((b) => { b.onclick = () => stopActiveAudio(); });
  }

  function bindMainEvents() {
    const root = document.getElementById("finnish-lab-root");
    if (!root) return;

    // 2 Clean Top Tabs (Chat | Study) + Study Sub-Tabs (Walk & Listen | Notebook & Drills)
    root.querySelectorAll("[data-fl-tab]").forEach((b) => {
      b.onclick = () => {
        const nextTab = b.getAttribute("data-fl-tab") || "chat";
        state.activeTab = nextTab === "study" ? "study" : "chat";
        state.mode = state.activeTab === "chat" ? "chat" : "study";
        state.plusMenuOpen = false;
        renderActiveView();
      };
    });
    root.querySelectorAll("[data-fl-study-sub]").forEach((b) => {
      b.onclick = () => {
        state.activeTab = "study";
        state.studySubTab = b.getAttribute("data-fl-study-sub") === "notebook" ? "notebook" : "walk";
        state.mode = "study";
        renderActiveView();
      };
    });

    root.querySelector("#fl-open-drawer")?.addEventListener("click", () => {
      state.drawerOpen = true;
      renderActiveView();
    });
    root.querySelector("#fl-toggle-rail")?.addEventListener("click", () => {
      state.chatRailOpen = !state.chatRailOpen;
      renderActiveView();
    });
    root.querySelector("#fl-rail-cards-btn")?.addEventListener("click", () => {
      state.drawerTab = "flashcards";
      state.drawerOpen = true;
      renderActiveView();
    });
    root.querySelector("#fl-rail-settings-btn")?.addEventListener("click", () => {
      state.drawerTab = "settings";
      state.drawerOpen = true;
      renderActiveView();
    });

    const startFreshChat = async () => {
      const c = await DB.saveConversation({ title: "New Chat", kind: "chat", messages: [] });
      state.conversations.unshift(c);
      state.activeConvId = c.id;
      state.activeTab = "chat";
      state.mode = "chat";
      state.drawerOpen = false;
      renderActiveView();
    };
    root.querySelector("#fl-new-chat-top")?.addEventListener("click", startFreshChat);
    root.querySelector("#fl-new-chat-mobile")?.addEventListener("click", startFreshChat);
    root.querySelector("#fl-drawer-new-chat")?.addEventListener("click", startFreshChat);

    // Tab 1: AI Finnish Tutor attachments & Send Photo to Walk & Listen
    const handleFileUpload = async (e) => {
      state.plusMenuOpen = false;
      for (const f of Array.from(e.target.files || [])) {
        const att = await fileToAttachment(f);
        if (att) state.pendingAttachments.push(att);
      }
      e.target.value = "";
      renderActiveView();
    };
    root.querySelector("#fl-input-camera")?.addEventListener("change", handleFileUpload);
    root.querySelector("#fl-input-files")?.addEventListener("change", handleFileUpload);
    root.querySelectorAll("[data-fl-rm-pending]").forEach((b) => {
      b.onclick = () => {
        state.pendingAttachments.splice(Number(b.getAttribute("data-fl-rm-pending")), 1);
        renderActiveView();
      };
    });

    root.querySelector("#fl-pending-to-walk")?.addEventListener("click", async () => {
      const imgAtts = state.pendingAttachments.filter((a) => (a.mime_type || "").startsWith("image/"));
      if (!imgAtts.length) return;
      state.pendingAttachments = [];
      state.activeTab = "study";
      state.studySubTab = "walk";
      renderActiveView();
      await createCustomPodcastEpisode("Homework Photo Course", imgAtts);
    });

    root.querySelectorAll("[data-fl-msg-to-walk]").forEach((b) => {
      b.onclick = async () => {
        const conv = getActiveConv();
        const m = conv && conv.messages[Number(b.getAttribute("data-fl-msg-to-walk"))];
        if (!m) return;
        const resolvedAtts = [];
        for (const a of m.attachments || []) {
          if (!(a.mime_type || "").startsWith("image/")) continue;
          const cached = a.id ? state.sessionMediaMap[a.id] : null;
          if (cached && cached.data_base64) {
            resolvedAtts.push({ mime_type: cached.mime_type, data_base64: cached.data_base64 });
          } else if (a.previewUrl && a.previewUrl.startsWith("data:image/")) {
            const b64 = a.previewUrl.split(",")[1] || "";
            if (b64) resolvedAtts.push({ mime_type: "image/jpeg", data_base64: b64 });
          }
        }
        if (!resolvedAtts.length) {
          toast("Upload a fresh homework photo to build a Walk & Listen episode.", "warning");
          return;
        }
        state.activeTab = "study";
        state.studySubTab = "walk";
        renderActiveView();
        await createCustomPodcastEpisode("Homework Photo Course", resolvedAtts);
      };
    });

    root.querySelector("#fl-open-voice-coach")?.addEventListener("click", () => {
      stopActiveAudio(true);
      stopPodcastPlayback(true);
      state.voiceCoachOpen = true;
      renderActiveView();
    });
    root.querySelector("#fl-vc-autotalk-toggle")?.addEventListener("click", () => {
      state.vcAutoTalk = !state.vcAutoTalk;
      toast(
        state.vcAutoTalk
          ? "Hands-Free ON — just speak naturally, no need to tap mic each time!"
          : "Hands-Free OFF — tap orb to speak and tap to send.",
        "info"
      );
      renderActiveView();
    });
    root.querySelector("#fl-vc-close")?.addEventListener("click", () => {
      stopVoiceCoachMic(true);
      stopVoiceCoachPlayback();
      state.voiceCoachOpen = false;
      renderActiveView();
    });
    root.querySelector("#fl-vc-orb")?.addEventListener("click", toggleVoiceCoachOrb);
    const submitVcText = () => {
      const inp = document.getElementById("fl-vc-input");
      const val = inp ? inp.value.trim() : "";
      if (!val || state.vcThinking) return;
      if (inp) inp.value = "";
      sendVoiceCoachTurn(val, null, null);
    };
    root.querySelector("#fl-vc-send")?.addEventListener("click", submitVcText);
    root.querySelector("#fl-vc-input")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); submitVcText(); }
    });
    root.querySelectorAll("[data-fl-vc-prompt]").forEach((b) => {
      b.onclick = () => sendVoiceCoachTurn(b.getAttribute("data-fl-vc-prompt") || "", null, null);
    });
    root.querySelectorAll("[data-fl-vc-replay]").forEach((b) => {
      b.onclick = () => {
        const idx = Number(b.getAttribute("data-fl-vc-replay"));
        const t = (state.vcTurns || [])[idx];
        if (t && t.audioUrl) playVcAudioUrl(t.audioUrl);
      };
    });
    root.querySelector("#fl-start-rec")?.addEventListener("click", startRecording);
    root.querySelector("#fl-stop-rec")?.addEventListener("click", () => stopRecording(false));
    root.querySelector("#fl-send-rec")?.addEventListener("click", () => stopRecording(false));
    root.querySelector("#fl-cancel-rec")?.addEventListener("click", () => stopRecording(true));
    root.querySelectorAll("[data-fl-play-coach]").forEach((b) => {
      b.onclick = () => playVcAudioUrl(b.getAttribute("data-fl-play-coach") || "");
    });

    // Tab 1: Chat scroll-to-latest pill & Silent Live Save Words
    const chatStageEl = root.querySelector("#fl-chat-stage");
    const scrollDownBtn = root.querySelector("#fl-scroll-down-btn");
    if (chatStageEl && scrollDownBtn) {
      const updateScrollPill = () => {
        const gap = chatStageEl.scrollHeight - chatStageEl.scrollTop - chatStageEl.clientHeight;
        scrollDownBtn.style.display = gap > 90 ? "inline-flex" : "none";
      };
      chatStageEl.addEventListener("scroll", updateScrollPill, { passive: true });
      scrollDownBtn.addEventListener("click", () => {
        chatStageEl.scrollTo({ top: chatStageEl.scrollHeight, behavior: "smooth" });
        scrollDownBtn.style.display = "none";
      });
    }

    // Tab 1: On-Demand Silent Classroom Live toggle + Class -> Podcast
    root.querySelector("#fl-toggle-live-panel")?.addEventListener("click", () => {
      if (state.isLiveTranslating) {
        stopLiveTranslation();
        state.livePanelOpen = false;
      } else {
        state.livePanelOpen = !state.livePanelOpen;
      }
      renderActiveView();
    });
    root.querySelector("#fl-close-live-panel")?.addEventListener("click", () => {
      state.livePanelOpen = false;
      renderActiveView();
    });
    root.querySelector("#fl-live-save-words")?.addEventListener("click", () => {
      const conv = getActiveConv();
      const allMsgs = conv ? conv.messages || [] : [];
      const { latest } = parseAllLiveCards(allMsgs);
      if (latest && latest.rawText) {
        extractAndSaveFlashcards({ text: latest.rawText });
      }
    });
    root.querySelector("#fl-live-to-podcast")?.addEventListener("click", async () => {
      const conv = getActiveConv();
      const allMsgs = conv ? conv.messages || [] : [];
      const { latest, history } = parseAllLiveCards(allMsgs);
      const classItems = [latest, ...history]
        .filter((x) => x && x.hasCapture && x.fiHeard)
        .map((x) => `${x.fiHeard} (${x.enMeaning || ""})`)
        .join("; ");
      if (!classItems) {
        toast("Record a few class sentences in Silent Live first!", "warning");
        return;
      }
      if (state.isLiveTranslating) stopLiveTranslation();
      state.livePanelOpen = false;
      state.activeTab = "walk";
      state.mode = "study";
      renderActiveView();
      await createCustomPodcastEpisode(`Class Review: ${classItems.slice(0, 260)}`, []);
    });

    // Tab 1 Right Panel: Silent Classroom Live Card controls (100% silent — never speaks!)
    root.querySelectorAll("[data-fl-live-mode]").forEach((b) => {
      b.onclick = () => {
        const nextMode = b.getAttribute("data-fl-live-mode") === "subtitles" ? "subtitles" : "standby";
        if ((state.liveMode || "standby") === nextMode) return;
        const wasLive = Boolean(state.isLiveTranslating);
        state.liveMode = nextMode;
        if (wasLive) {
          stopLiveTranslation();
          setTimeout(() => toggleLiveTranslation(), 60);
        } else {
          renderActiveView();
        }
      };
    });
    root.querySelector("#fl-live-teacher-asked")?.addEventListener("click", () => {
      if (state.liveTeacherAskedFn) state.liveTeacherAskedFn();
    });
    root.querySelector("#fl-live-btn")?.addEventListener("click", toggleLiveTranslation);
    root.querySelector("#fl-live-now")?.addEventListener("click", () => { if (state.liveForceCutFn) state.liveForceCutFn(); });
    root.querySelector("#fl-stop-live")?.addEventListener("click", stopLiveTranslation);
    root.querySelectorAll("[data-fl-use-reply]").forEach((b) => {
      b.onclick = async () => {
        const phrase = b.getAttribute("data-fl-use-reply") || "";
        if (!phrase) return;
        const inp = document.getElementById("fl-chat-input");
        if (inp) inp.value = phrase;
        if (navigator.clipboard?.writeText) {
          try { await navigator.clipboard.writeText(phrase); } catch (_) {}
        }
        toast(`Copied silent reply: "${phrase}"`, "success");
      };
    });

    const autoResizeChatInput = (el) => {
      if (!el) return;
      el.style.height = "auto";
      const maxH = 120;
      const nextH = Math.min(el.scrollHeight, maxH);
      el.style.height = Math.max(40, nextH) + "px";
      el.style.overflowY = el.scrollHeight > maxH ? "auto" : "hidden";
    };
    const chatInputEl = root.querySelector("#fl-chat-input");
    if (chatInputEl) {
      autoResizeChatInput(chatInputEl);
      chatInputEl.addEventListener("input", () => autoResizeChatInput(chatInputEl));
      chatInputEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); doSend(); }
      });
    }
    const doSend = () => {
      const inp = document.getElementById("fl-chat-input");
      if (!inp) return;
      const v = inp.value.trim();
      inp.value = "";
      autoResizeChatInput(inp);
      sendMessage(v);
    };
    root.querySelector("#fl-chat-send")?.addEventListener("click", doSend);
    root.querySelectorAll("[data-fl-starter]").forEach((b) => {
      b.onclick = () => sendMessage(b.getAttribute("data-fl-starter"));
    });
    root.querySelectorAll("[data-fl-extract-cards]").forEach((b) => {
      b.onclick = () => {
        const conv = getActiveConv();
        const m = conv && conv.messages[Number(b.getAttribute("data-fl-extract-cards"))];
        if (!m) return;
        extractAndSaveFlashcards({ text: m.text });
      };
    });
    root.querySelectorAll("[data-fl-save-note]").forEach((b) => {
      b.onclick = async () => {
        const conv = getActiveConv();
        const m = conv && conv.messages[Number(b.getAttribute("data-fl-save-note"))];
        if (!m) return;
        await DB.saveNote({ title: conv.title, type: "class", content: m.text });
        state.notes = await DB.listNotes();
        scheduleAutoSync();
        toast("Saved to Notes in ☰ menu!", "success");
      };
    });

    // Tab 2: Walk & Listen Pocket Player + Mobile Mini-Player controls
    root.querySelector("#fl-walk-photo-btn")?.addEventListener("click", () => {
      document.getElementById("fl-pod-hw-photo")?.click();
    });
    root.querySelector("#fl-pod-hw-photo")?.addEventListener("change", async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const att = await fileToAttachment(f);
      e.target.value = "";
      if (att) {
        createCustomPodcastEpisode(f.name.replace(/\.[^.]+$/, "") || "Homework Photo", [att]);
      }
    });

    root.querySelectorAll("[data-fl-pod-ep]").forEach((b) => {
      b.onclick = () => {
        stopPodcastPlayback(true);
        state.podcastEpisodeId = b.getAttribute("data-fl-pod-ep");
        state.podcastItemIdx = 0;
        state.podcastCurSec = 0;
        state.podcastTotalDur = 0;
        saveWalkResumeState();
        renderActiveView();
      };
    });

    root.querySelector("#fl-walk-chapter-select")?.addEventListener("change", (e) => {
      stopPodcastPlayback(true);
      state.podcastEpisodeId = e.target.value || "pod_today_a1";
      state.podcastItemIdx = 0;
      state.podcastCurSec = 0;
      state.podcastTotalDur = 0;
      saveWalkResumeState();
      renderActiveView();
    });

    const triggerCustomPodcast = () => {
      const inp = document.getElementById("fl-pod-custom-topic");
      const topic = (inp?.value || "").trim();
      if (!topic) {
        toast("Type a topic first (e.g. fruits, kitchen, doctor, bus)!", "warning");
        return;
      }
      if (inp) inp.value = "";
      createCustomPodcastEpisode(topic, []);
    };
    root.querySelector("#fl-pod-create-btn")?.addEventListener("click", triggerCustomPodcast);
    root.querySelector("#fl-pod-custom-topic")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); triggerCustomPodcast(); }
    });

    root.querySelector("#fl-walk-progress-bar")?.addEventListener("click", (e) => {
      if (!_walkAudioEl || !_walkAudioEl.duration || !isFinite(_walkAudioEl.duration)) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)));
      _walkAudioEl.currentTime = ratio * _walkAudioEl.duration;
      updateWalkProgressDom(_walkAudioEl.currentTime, _walkAudioEl.duration);
    });

    const handlePauseWalk = () => {
      if (_walkAudioEl && !_walkAudioEl.paused) {
        try { _walkAudioEl.pause(); } catch (_) {}
        state.podcastPlaying = false;
        state.podcastPaused = true;
        if ("mediaSession" in navigator) {
          try { navigator.mediaSession.playbackState = "paused"; } catch (_) {}
        }
        renderActiveView();
      } else {
        stopPodcastPlayback();
      }
    };
    const handleNextWalk = () => {
      const ep = getAllPodcastEpisodes().find((x) => x.id === state.podcastEpisodeId) || PODCAST_EPISODES[0];
      const items = getPodcastItems(ep);
      if (!items.length) return;
      state.podcastItemIdx = (state.podcastItemIdx + 1) % items.length;
      if (state.podcastAudioUrl && _walkAudioEl && state.podcastItemOffsets && state.podcastItemOffsets[state.podcastItemIdx] != null) {
        _walkAudioEl.currentTime = state.podcastItemOffsets[state.podcastItemIdx];
        updateWalkActiveCardHighlight(state.podcastItemIdx);
        if (state.podcastPlaying) _walkAudioEl.play().catch(() => {});
        else renderActiveView();
      } else if (state.podcastPlaying) {
        generateAndPlayPodcast(state.podcastEpisodeId, state.podcastItemIdx);
      } else {
        renderActiveView();
      }
    };
    const handlePrevWalk = () => {
      const ep = getAllPodcastEpisodes().find((x) => x.id === state.podcastEpisodeId) || PODCAST_EPISODES[0];
      const items = getPodcastItems(ep);
      if (!items.length) return;
      state.podcastItemIdx = (state.podcastItemIdx - 1 + items.length) % items.length;
      if (state.podcastAudioUrl && _walkAudioEl && state.podcastItemOffsets && state.podcastItemOffsets[state.podcastItemIdx] != null) {
        _walkAudioEl.currentTime = state.podcastItemOffsets[state.podcastItemIdx];
        updateWalkActiveCardHighlight(state.podcastItemIdx);
        if (state.podcastPlaying) _walkAudioEl.play().catch(() => {});
        else renderActiveView();
      } else if (state.podcastPlaying) {
        generateAndPlayPodcast(state.podcastEpisodeId, state.podcastItemIdx);
      } else {
        renderActiveView();
      }
    };

    root.querySelector("#fl-pod-play-btn")?.addEventListener("click", () => generateAndPlayPodcast(state.podcastEpisodeId, state.podcastItemIdx));
    root.querySelector("#fl-pod-pause-btn")?.addEventListener("click", handlePauseWalk);
    root.querySelector("#fl-pod-prev")?.addEventListener("click", handlePrevWalk);
    root.querySelector("#fl-pod-next")?.addEventListener("click", handleNextWalk);
    root.querySelector("#fl-mini-play-btn")?.addEventListener("click", () => generateAndPlayPodcast(state.podcastEpisodeId, state.podcastItemIdx));
    root.querySelector("#fl-mini-pause-btn")?.addEventListener("click", handlePauseWalk);
    root.querySelector("#fl-mini-next-btn")?.addEventListener("click", handleNextWalk);
    root.querySelector("#fl-mini-close-btn")?.addEventListener("click", () => {
      stopPodcastPlayback(true);
      state.miniPlayerDismissed = true;
      renderActiveView();
    });

    root.querySelector("#fl-pod-loop")?.addEventListener("click", () => {
      state.podcastLoop = !state.podcastLoop;
      if (_walkAudioEl) _walkAudioEl.loop = Boolean(state.podcastLoop);
      renderActiveView();
    });
    root.querySelector("#fl-pod-recall")?.addEventListener("click", () => {
      const wasPlaying = Boolean(state.podcastPlaying);
      state.podcastRecallMode = !state.podcastRecallMode;
      state.podcastTrackKey = "";
      toast(
        state.podcastRecallMode
          ? "🧠 Recall Mode ON: English first → 3s pause for you to speak → Finnish!"
          : "🎧 Normal Mode ON: Slow Finnish → English → Repeat",
        "info"
      );
      if (wasPlaying) {
        generateAndPlayPodcast(state.podcastEpisodeId, state.podcastItemIdx);
      } else {
        renderActiveView();
      }
    });
    root.querySelector("#fl-pod-quiz-chapter")?.addEventListener("click", () => {
      state.quizSource = "podcast";
      state.streetIdx = 0;
      state.streetFeedback = null;
      state.activeTab = "notebook";
      state.mode = "study";
      renderActiveView();
    });
    root.querySelector("#fl-pod-create-toggle")?.addEventListener("click", () => {
      state.podcastCreateOpen = !state.podcastCreateOpen;
      if (state.podcastCreateOpen) state.podcastQueueOpen = false;
      renderActiveView();
    });
    root.querySelector("#fl-pod-speed-cycle")?.addEventListener("click", () => {
      const cur = Number(state.podcastSpeed) || 0.85;
      const nextSpeed = cur < 0.8 ? 0.85 : cur < 0.95 ? 1.0 : 0.75;
      const wasPlaying = Boolean(state.podcastPlaying);
      state.podcastSpeed = nextSpeed;
      state.podcastTrackKey = "";
      saveWalkResumeState();
      toast(`Speed: ${nextSpeed === 1 ? "1.0×" : nextSpeed.toFixed(2) + "×"}`, "info");
      if (wasPlaying) generateAndPlayPodcast(state.podcastEpisodeId, state.podcastItemIdx);
      else renderActiveView();
    });
    root.querySelector("#fl-pod-voice-cycle")?.addEventListener("click", () => {
      const cur = state.podcastVoice || "fi-FI-NooraNeural";
      const nextVoice = cur.includes("Selma") ? "fi-FI-NooraNeural" : "fi-FI-SelmaNeural";
      const wasPlaying = Boolean(state.podcastPlaying);
      state.podcastVoice = nextVoice;
      state.podcastTrackKey = "";
      toast(`Voice: ${nextVoice.includes("Selma") ? "Selma (FI)" : "Noora (FI)"}`, "info");
      if (wasPlaying) generateAndPlayPodcast(state.podcastEpisodeId, state.podcastItemIdx);
      else renderActiveView();
    });
    root.querySelector("#fl-pod-queue-toggle")?.addEventListener("click", () => {
      state.podcastQueueOpen = !state.podcastQueueOpen;
      renderActiveView();
    });
    root.querySelector("#fl-pod-queue-clear")?.addEventListener("click", () => {
      state.podcastQueue = [];
      renderActiveView();
    });
    root.querySelectorAll("[data-fl-queue-chk]").forEach((chk) => {
      chk.onchange = () => {
        const id = chk.getAttribute("data-fl-queue-chk");
        if (!id) return;
        const cur = Array.isArray(state.podcastQueue) ? [...state.podcastQueue] : [];
        if (chk.checked && !cur.includes(id)) cur.push(id);
        else if (!chk.checked) {
          const i = cur.indexOf(id);
          if (i >= 0) cur.splice(i, 1);
        }
        state.podcastQueue = cur;
        renderActiveView();
      };
    });
    root.querySelector("#fl-pod-queue-play")?.addEventListener("click", () => {
      const q = Array.isArray(state.podcastQueue) ? state.podcastQueue : [];
      if (!q.length) return;
      state.podcastQueueOpen = false;
      state.podcastEpisodeId = q[0];
      state.podcastChunk = "all";
      state.podcastItemIdx = 0;
      state.podcastTrackKey = "";
      generateAndPlayPodcast(q[0], 0);
    });
    root.querySelectorAll("[data-fl-pod-chunk]").forEach((b) => {
      b.onclick = () => {
        const nextChunk = b.getAttribute("data-fl-pod-chunk") || "all";
        if ((state.podcastChunk || "all") === nextChunk) return;
        const wasPlaying = Boolean(state.podcastPlaying);
        state.podcastChunk = nextChunk;
        state.podcastItemIdx = 0;
        state.podcastCurSec = 0;
        state.podcastTotalDur = 0;
        state.podcastTrackKey = "";
        if (wasPlaying) {
          generateAndPlayPodcast(state.podcastEpisodeId, 0);
        } else {
          renderActiveView();
        }
      };
    });
    root.querySelectorAll("[data-fl-pod-voice]").forEach((b) => {
      b.onclick = () => {
        const nextVoice = b.getAttribute("data-fl-pod-voice") || "fi-FI-NooraNeural";
        const wasPlaying = Boolean(state.podcastPlaying);
        state.podcastVoice = nextVoice;
        state.podcastTrackKey = "";
        toast(`Voice set to ${nextVoice.includes("Selma") ? "Selma (Native Finnish)" : "Noora (Native Finnish)"}`, "info");
        if (wasPlaying) {
          generateAndPlayPodcast(state.podcastEpisodeId, state.podcastItemIdx);
        } else {
          renderActiveView();
        }
      };
    });
    root.querySelectorAll("[data-fl-pod-speed]").forEach((b) => {
      b.onclick = () => {
        const nextSpeed = parseFloat(b.getAttribute("data-fl-pod-speed")) || 0.85;
        const wasPlaying = Boolean(state.podcastPlaying);
        state.podcastSpeed = nextSpeed;
        state.podcastTrackKey = "";
        saveWalkResumeState();
        toast(`Speed set to ${state.podcastSpeed === 1 ? "1.0×" : state.podcastSpeed.toFixed(2) + "×"}`, "info");
        if (wasPlaying) {
          generateAndPlayPodcast(state.podcastEpisodeId, state.podcastItemIdx);
        } else {
          renderActiveView();
        }
      };
    });
    root.querySelectorAll("[data-fl-pod-jump]").forEach((b) => {
      b.onclick = () => {
        const idx = Number(b.getAttribute("data-fl-pod-jump") || 0);
        if (state.podcastAudioUrl && _walkAudioEl && state.podcastItemOffsets && state.podcastItemOffsets[idx] != null && state.podcastPlaying) {
          _walkAudioEl.currentTime = state.podcastItemOffsets[idx];
          updateWalkActiveCardHighlight(idx);
          _walkAudioEl.play().catch(() => {});
        } else {
          generateAndPlayPodcast(state.podcastEpisodeId, idx);
        }
      };
    });
    root.querySelector("#fl-pod-export-md")?.addEventListener("click", () => exportWalkAndListenGoodnotes(state.podcastEpisodeId, "md"));

    // Tab 3: Notebook & Drills (Quick A1 Practice Quiz + Goodnotes Master Tables)
    root.querySelectorAll("[data-fl-nb-table]").forEach((b) => {
      b.onclick = () => {
        state.notebookTableId = b.getAttribute("data-fl-nb-table") || "olla";
        renderActiveView();
      };
    });
    root.querySelector("#fl-nb-spoken-toggle")?.addEventListener("click", () => {
      state.showSpokenTable = !state.showSpokenTable;
      renderActiveView();
    });
    const addNotebookWord = async () => {
      const fiInp = document.getElementById("fl-nb-add-fi");
      const enInp = document.getElementById("fl-nb-add-en");
      const fi = (fiInp?.value || "").trim();
      const en = (enInp?.value || "").trim();
      if (!fi || !en) {
        toast("Enter both a Finnish word and its English meaning.", "warning");
        return;
      }
      await DB.addFlashcard({ fi, en });
      state.flashcards = await DB.listFlashcards();
      scheduleAutoSync();
      toast(`Added "${fi}" — now in Vocabulary, Walk & Listen, and Quiz!`, "success");
      renderActiveView();
    };
    root.querySelector("#fl-nb-add-btn")?.addEventListener("click", addNotebookWord);
    root.querySelector("#fl-nb-add-en")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); addNotebookWord(); }
    });
    root.querySelector("#fl-nb-export-md")?.addEventListener("click", () => exportNotebookGoodnotes("md"));
    root.querySelector("#fl-nb-export-pdf")?.addEventListener("click", () => exportNotebookGoodnotes("pdf"));

    root.querySelectorAll("[data-fl-nb-level]").forEach((b) => {
      b.onclick = () => {
        const lvl = b.getAttribute("data-fl-nb-level") === "A2" ? "A2" : "A1";
        state.notebookLevel = lvl;
        const firstForLevel = Object.entries(NOTEBOOK_MASTER_TABLES).find(([, meta]) => (meta.level || "A1") === lvl);
        if (firstForLevel) state.notebookTableId = firstForLevel[0];
        renderActiveView();
      };
    });

    root.querySelectorAll("[data-fl-quiz-source]").forEach((b) => {
      b.onclick = () => {
        state.quizSource = b.getAttribute("data-fl-quiz-source") || "mixed";
        state.streetIdx = 0;
        state.streetFeedback = null;
        renderActiveView();
      };
    });
    root.querySelectorAll("[data-fl-quiz-mode]").forEach((b) => {
      b.onclick = () => {
        state.quizInputMode = b.getAttribute("data-fl-quiz-mode") || "mc";
        state.streetFeedback = null;
        renderActiveView();
      };
    });

    const evaluateQuizAnswer = (rawPicked) => {
      const q = getActiveQuizQuestion();
      const norm = (s) => String(s || "").toLowerCase().replace(/[.,!?;:"'()]/g, "").replace(/\s+/g, " ").trim();
      const picked = norm(rawPicked);
      const ans = norm(q.answer);
      const alt = norm(q.altAnswer || "");
      const ok = Boolean(
        picked &&
          (picked === ans ||
            (ans.length >= 3 && (picked.startsWith(ans) || ans.startsWith(picked))) ||
            (alt && (picked === alt || (alt.length >= 3 && picked.startsWith(alt)))))
      );
      if (ok) {
        state.streetScore++;
        if (state.weakQuizQueue && state.weakQuizQueue.length && state.weakQuizQueue[0].promptFi === q.promptFi) {
          state.weakQuizQueue.shift();
        }
        // Clear from persistent Mistake Bank once answered correctly
        const curMistakes = loadMistakeBank();
        const filtered = curMistakes.filter((m) => m.promptFi !== q.promptFi);
        if (filtered.length !== curMistakes.length) saveMistakeBank(filtered);
        getRoastLine(false);
        state.streetFeedback = { ok: true, roast: "" };
      } else {
        const cleanMissed = Object.assign({}, q, { topic: "Review Missed" });
        if (state.weakQuizQueue && !state.weakQuizQueue.some((w) => w.promptFi === q.promptFi)) {
          state.weakQuizQueue.push(cleanMissed);
        }
        // Persist in localStorage Mistake Bank
        const curMistakes = loadMistakeBank();
        if (!curMistakes.some((m) => m.promptFi === q.promptFi)) {
          curMistakes.unshift(cleanMissed);
          saveMistakeBank(curMistakes);
        }
        state.streetFeedback = { ok: false, roast: getRoastLine(true) };
      }
      renderActiveView();
    };

    root.querySelectorAll("[data-fl-street-ans]").forEach((b) => {
      b.onclick = () => evaluateQuizAnswer(b.getAttribute("data-fl-street-ans") || "");
    });
    const submitTypedQuiz = () => {
      const inp = document.getElementById("fl-quiz-type-input");
      if (!inp || !inp.value.trim()) return;
      evaluateQuizAnswer(inp.value.trim());
    };
    root.querySelector("#fl-quiz-type-submit")?.addEventListener("click", submitTypedQuiz);
    root.querySelector("#fl-quiz-type-input")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); submitTypedQuiz(); }
    });
    root.querySelector("#fl-street-next")?.addEventListener("click", () => {
      state.streetIdx++;
      state.streetFeedback = null;
      renderActiveView();
    });

    // Slide Drawer events
    root.querySelector("#fl-back-to-studio")?.addEventListener("click", () => {
      state.drawerOpen = false;
      renderActiveView();
      const dashBtn = document.getElementById("nav-item-projects");
      if (dashBtn) dashBtn.click();
      else window.location.hash = "#projects";
    });
    root.querySelector("#fl-close-drawer")?.addEventListener("click", () => { state.drawerOpen = false; renderActiveView(); });
    root.querySelector("#fl-drawer-backdrop")?.addEventListener("click", (e) => { if (e.target.id === "fl-drawer-backdrop") { state.drawerOpen = false; renderActiveView(); } });
    root.querySelectorAll("[data-fl-dtab]").forEach((b) => { b.onclick = () => { state.drawerTab = b.getAttribute("data-fl-dtab"); renderActiveView(); }; });
    root.querySelectorAll("[data-fl-select-conv]").forEach((el) => {
      el.onclick = (e) => {
        if (e.target.closest("button")) return;
        state.activeConvId = el.getAttribute("data-fl-select-conv");
        state.drawerOpen = false;
        state.activeTab = "chat";
        state.mode = "chat";
        renderActiveView();
        scrollChatsToBottom();
      };
    });
    root.querySelectorAll("[data-fl-del-conv]").forEach((b) => {
      b.onclick = async () => {
        const id = b.getAttribute("data-fl-del-conv");
        await DB.deleteConversation(id);
        state.conversations = state.conversations.filter((x) => x.id !== id);
        if (state.activeConvId === id) state.activeConvId = state.conversations[0]?.id || null;
        renderActiveView();
      };
    });
    root.querySelector("#fl-card-flip")?.addEventListener("click", () => { state.flashcardFlipped = !state.flashcardFlipped; renderActiveView(); });
    root.querySelectorAll("[data-fl-rate-card]").forEach((b) => {
      b.onclick = async () => { await DB.reviewFlashcard(b.getAttribute("data-fl-rate-card"), b.getAttribute("data-fl-rating")); state.flashcards = await DB.listFlashcards(); state.flashcardFlipped = false; renderActiveView(); };
    });
    root.querySelector("#fl-add-custom-card")?.addEventListener("click", async () => {
      const fi = (document.getElementById("fl-new-card-fi")?.value || "").trim();
      const en = (document.getElementById("fl-new-card-en")?.value || "").trim();
      if (!fi || !en) return;
      await DB.addFlashcard({ fi, en });
      state.flashcards = await DB.listFlashcards();
      scheduleAutoSync();
      toast("Card saved!", "success");
      renderActiveView();
    });
    root.querySelector("#fl-card-search")?.addEventListener("input", (e) => {
      state.cardSearch = e.target.value || "";
      renderActiveView();
      const inp = document.getElementById("fl-card-search");
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });
    root.querySelectorAll("[data-fl-del-card]").forEach((b) => {
      b.onclick = async () => {
        const id = b.getAttribute("data-fl-del-card");
        await DB.deleteFlashcard(id);
        state.flashcards = await DB.listFlashcards();
        scheduleAutoSync();
        toast("Flashcard removed.", "info");
        renderActiveView();
      };
    });
    root.querySelector("#fl-cards-to-podcast")?.addEventListener("click", () => {
      state.drawerOpen = false;
      state.activeTab = "walk";
      state.mode = "study";
      state.podcastEpisodeId = "pod_today_a1";
      state.podcastAudioUrl = null;
      renderActiveView();
    });
    root.querySelectorAll("[data-fl-export-note]").forEach((b) => {
      b.onclick = () => { const n = state.notes.find((x) => x.id === b.getAttribute("data-fl-export-note")); if (n) downloadTextFile(`${n.date}-${n.id}.txt`, `${n.title}\n\n${n.content}`); };
    });
    root.querySelectorAll("[data-fl-del-note]").forEach((b) => {
      b.onclick = async () => { await DB.deleteNote(b.getAttribute("data-fl-del-note")); state.notes = await DB.listNotes(); renderActiveView(); };
    });
    root.querySelector("#fl-level-select")?.addEventListener("change", (e) => { DB.saveSettings({ level: e.target.value }); renderActiveView(); });
    root.querySelector("#fl-roast-toggle")?.addEventListener("click", () => {
      const next = !isRoastEnabled();
      DB.saveSettings({ roastMode: next });
      toast(next ? "😊 Friendly Coach Banter ON!" : "📘 Classic Calm Tutor ON", "info");
      renderActiveView();
    });
    root.querySelector("#fl-focus-toggle")?.addEventListener("click", () => { state.focusMode = !state.focusMode; document.body.classList.toggle("fl-focus-mode", state.focusMode); renderActiveView(); });
    root.querySelector("#fl-copy-student-url")?.addEventListener("click", async () => {
      const url = window.location.origin + "/";
      try { await navigator.clipboard.writeText(url); toast("Link copied! Send to your wife or friends to Sign Up.", "success"); }
      catch (_) { const inp = document.getElementById("fl-student-share-url"); inp?.select(); document.execCommand("copy"); toast("Link copied!", "success"); }
    });
    root.querySelector("#fl-refresh-users-btn")?.addEventListener("click", async () => {
      await refreshAdminUsers();
      renderActiveView();
      toast("Users list refreshed!", "info");
    });
    root.querySelectorAll("[data-fl-user-act]").forEach((b) => {
      b.onclick = async () => {
        const email = b.getAttribute("data-fl-user-email");
        const action = b.getAttribute("data-fl-user-act");
        if (!email || !action) return;
        try {
          const res = await flApi("/api/finnish-lab/admin/users", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, action }),
          });
          state.adminUsers = res.users || [];
          toast(action === "approve" ? `Approved ${email}! ✅` : action === "revoke" ? `Revoked ${email}.` : `Deleted ${email}.`, "success");
          renderActiveView();
        } catch (err) { toast(err.message, "error"); }
      };
    });
    root.querySelector("#fl-change-pass-btn")?.addEventListener("click", async () => {
      const current_password = document.getElementById("fl-cur-pass")?.value || "";
      const new_password = document.getElementById("fl-new-pass")?.value || "";
      if (!current_password || new_password.length < 6) {
        toast("Enter current password and a new password (min 6 chars).", "warning");
        return;
      }
      try {
        const res = await flApi("/api/auth/change-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ current_password, new_password }),
        });
        toast(res.message || "Password updated!", "success");
        const cEl = document.getElementById("fl-cur-pass");
        const nEl = document.getElementById("fl-new-pass");
        if (cEl) cEl.value = "";
        if (nEl) nEl.value = "";
      } catch (err) { toast(err.message, "error"); }
    });
    root.querySelector("#fl-signout-btn")?.addEventListener("click", async () => {
      try { await fetch("/api/auth/logout", { method: "POST" }); } catch (_) {}
      window.location.href = "/";
    });
    root.querySelector("#fl-export-backup")?.addEventListener("click", async () => { downloadTextFile(`finnish-lab-backup-${DB.todayStr()}.json`, JSON.stringify(await DB.exportAllData(), null, 2)); toast("Backup exported!", "success"); });
    root.querySelector("#fl-import-backup")?.addEventListener("change", async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try { await DB.importAllData(JSON.parse(await f.text())); await loadAllData(); toast("Backup restored!", "success"); renderActiveView(); } catch (err) { toast(err.message, "error"); }
    });
    root.querySelector("#fl-cloud-push")?.addEventListener("click", async () => {
      try { await flApi("/api/finnish-lab/sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ snapshot: await DB.exportAllData() }) }); toast("Sync saved!", "success"); } catch (err) { toast(err.message, "error"); }
    });
    root.querySelector("#fl-cloud-pull")?.addEventListener("click", async () => {
      try { const r = await flApi("/api/finnish-lab/sync"); if (r.has_snapshot && r.snapshot) { await DB.importAllData(r.snapshot); await loadAllData(); toast("Sync loaded!", "success"); renderActiveView(); } else toast("No sync found.", "info"); } catch (err) { toast(err.message, "error"); }
    });

    bindCommonMessageButtons(root);
  }

  /* ---------- SMART BACK BUTTON HANDLER ---------- */
  function handleBack() {
    const cropModal = document.getElementById("fl-crop-modal");
    if (cropModal) {
      cropModal.remove();
      return true;
    }
    if (state.drawerOpen) {
      state.drawerOpen = false;
      renderActiveView();
      return true;
    }
    if (state.activeTab !== "chat") {
      state.activeTab = "chat";
      state.mode = "chat";
      renderActiveView();
      return true;
    }
    if (state.isStudentRoute) {
      return true;
    }
    return false;
  }

  /* ---------- SMART AUTO-REFRESH (NEW VERSION & ADMIN PENDING USERS) ---------- */
  function startSmartAutoRefresh() {
    if (window.__flAutoRefreshStarted) return;
    window.__flAutoRefreshStarted = true;

    const checkVersion = async () => {
      try {
        const res = await fetch("/api/health", { cache: "no-store" });
        const d = await res.json().catch(() => ({}));
        if (!d.app_version) return;
        if (!state.knownAppVersion) {
          state.knownAppVersion = d.app_version;
          return;
        }
        if (d.app_version !== state.knownAppVersion) {
          const inp = document.getElementById("fl-chat-input");
          const isTyping = inp && inp.value && inp.value.trim().length > 0;
          if (!state.isRecording && !state.isLiveTranslating && !state.isSending && !state.speakRecording && !isTyping) {
            toast("✨ New update ready — refreshing...", "info");
            setTimeout(() => window.location.reload(), 900);
          }
        }
      } catch (_) {}
    };
    checkVersion();
    setInterval(checkVersion, 60000);

    setInterval(async () => {
      if (state.role === "admin" && state.drawerOpen && state.drawerTab === "settings") {
        const prevLen = (state.adminUsers || []).length;
        await refreshAdminUsers();
        if ((state.adminUsers || []).length !== prevLen) {
          renderActiveView();
        }
      }
    }, 15000);
  }

  async function openStoryInTutor(payload) {
    state.activeTab = "chat";
    state.mode = "chat";
    renderActiveView();
    const title = (payload && (payload.headline || payload.title)) || "Finnish Article";
    const summary = (payload && (payload.summary || payload.body || "")).slice(0, 600);
    await sendMessage(
      `Turn this ilovefinland.net story into a concise A1 Finnish study card (3 simple Finnish sentences + English meanings + 4 key vocabulary words):\nTitle: ${title}\n${summary}`,
      { mode: "quick_answer" }
    );
  }

  /* ---------- INIT ---------- */
  async function initFinnishLab() {
    loadWalkResumeState();
    await refreshRole();
    await loadAllData();
    mountFloatingAndSidePanel();
    renderActiveView();
    startSmartAutoRefresh();
    if (window.__pendingStoryLesson) {
      const p = window.__pendingStoryLesson;
      window.__pendingStoryLesson = null;
      openStoryInTutor(p);
    }
    if (state.role !== "guest") {
      refreshStatus();
      autoPullSync();
    }
  }

  window.FinnishLab = {
    init: initFinnishLab,
    render: renderActiveView,
    refreshAuth: refreshAuthAndSync,
    toggleSidePanel,
    handleBack,
    openStoryInTutor,
    setTab(tabId) {
      state.activeTab = tabId || "chat";
      state.mode = state.activeTab === "chat" ? "chat" : "study";
      renderActiveView();
    },
    isRecording: () => state.isRecording || state.isLiveTranslating,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFinnishLab);
  } else {
    initFinnishLab();
  }
})();
