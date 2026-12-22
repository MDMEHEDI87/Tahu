/**
 * Main interactive state machine for "A Letter for You".
 * Manages:
 *  - Choreographed wax seal -> flap -> letter slide -> unfold transition
 *  - Separate multi-page chapter reader with visible Back/Next arrows ONLY (zero swipe)
 *  - Instant English / Bangla switching preserving chapter, answer & audio state
 *  - Continuous Web Audio playback & celebration chime
 *  - Native Android Share bridge or Web Share API / Clipboard fallback
 */
(function () {
  const state = {
    scene: "desk",       // "desk" | "opening" | "reading" | "outcome"
    chapterIndex: 0,     // 0 .. 4
    language: "en",      // "en" | "bn"
    selectedAnswer: null,// "yes" | "more_time" | null
    isTurning: false,
    toastTimer: null
  };

  let els = {};
  let particles = null;
  const audio = window.RomanticLetter.audio;
  const content = window.RomanticLetter.content;

  function cacheElements() {
    els = {
      shell: document.getElementById("app-shell"),
      bgDesk: document.querySelector(".bg-desk"),
      bgProposal: document.querySelector(".bg-proposal"),
      canvas: document.getElementById("particle-canvas"),

      btnLangEn: document.getElementById("btn-lang-en"),
      btnLangBn: document.getElementById("btn-lang-bn"),
      btnAudioPlay: document.getElementById("btn-audio-play"),
      btnAudioMute: document.getElementById("btn-audio-mute"),

      sceneDesk: document.getElementById("scene-desk"),
      sceneReading: document.getElementById("scene-reading"),
      sceneOutcome: document.getElementById("scene-outcome"),

      deskEyebrow: document.getElementById("desk-eyebrow"),
      deskHint: document.getElementById("desk-hint"),
      envTrigger: document.getElementById("envelope-trigger"),
      envToLabel: document.getElementById("env-to-label"),
      envRecipient: document.getElementById("env-recipient"),
      envLetterSalutation: document.getElementById("env-letter-salutation"),
      unfoldSheet: document.getElementById("unfold-sheet"),
      btnOpen: document.getElementById("btn-open-letter"),
      btnOpenLabel: document.getElementById("btn-open-label"),
      deskFrom: document.getElementById("desk-from"),

      pageFrame: document.getElementById("page-frame"),
      chapterRoman: document.getElementById("chapter-roman"),
      chapterLabel: document.getElementById("chapter-label"),
      chapterTitle: document.getElementById("chapter-title"),
      chapterSalutation: document.getElementById("chapter-salutation"),
      chapterBody: document.getElementById("chapter-body"),
      proposalPanel: document.getElementById("proposal-panel"),
      proposalQuestion: document.getElementById("proposal-question"),
      proposalSubtext: document.getElementById("proposal-subtext"),
      btnYes: document.getElementById("btn-answer-yes"),
      btnTime: document.getElementById("btn-answer-time"),
      chapterSignature: document.getElementById("chapter-signature"),

      btnPrev: document.getElementById("btn-prev"),
      btnNext: document.getElementById("btn-next"),
      btnPrevLabel: document.getElementById("btn-prev-label"),
      btnNextLabel: document.getElementById("btn-next-label"),
      pageCounter: document.getElementById("page-counter"),
      chapterDots: document.getElementById("chapter-dots"),

      outcomeCard: document.getElementById("outcome-card"),
      outcomeKicker: document.getElementById("outcome-kicker"),
      outcomeTitle: document.getElementById("outcome-title"),
      outcomeBody: document.getElementById("outcome-body"),
      outcomeClosing: document.getElementById("outcome-closing"),
      btnShare: document.getElementById("btn-share-reply"),
      btnShareLabel: document.getElementById("btn-share-label"),
      btnRevisit: document.getElementById("btn-revisit"),
      btnRevisitLabel: document.getElementById("btn-revisit-label"),

      toast: document.getElementById("toast")
    };
  }

  function dict() {
    return content[state.language];
  }

  function updateAudioUi(status) {
    const d = dict();
    els.btnAudioPlay.classList.toggle("playing", status.playing);
    els.btnAudioPlay.classList.toggle("is-active", status.playing);
    els.btnAudioPlay.setAttribute("aria-label", status.playing ? d.audioPauseLabel : d.audioPlayLabel);
    els.btnAudioPlay.setAttribute("title", status.playing ? d.audioPauseLabel : d.audioPlayLabel);

    els.btnAudioMute.classList.toggle("muted", status.muted);
    els.btnAudioMute.setAttribute("aria-label", status.muted ? d.audioUnmuteLabel : d.audioMuteLabel);
    els.btnAudioMute.setAttribute("title", status.muted ? d.audioUnmuteLabel : d.audioMuteLabel);
  }

  function applyStaticText() {
    const d = dict();
    document.title = d.pageTitle;
    document.documentElement.lang = state.language === "bn" ? "bn" : "en";
    document.body.classList.toggle("lang-bn", state.language === "bn");
    document.body.classList.toggle("lang-en", state.language === "en");

    els.btnLangEn.classList.toggle("active", state.language === "en");
    els.btnLangEn.setAttribute("aria-pressed", String(state.language === "en"));
    els.btnLangBn.classList.toggle("active", state.language === "bn");
    els.btnLangBn.setAttribute("aria-pressed", String(state.language === "bn"));
    els.btnLangEn.parentElement.setAttribute("aria-label", d.langAriaLabel);

    // Desk scene copy
    els.deskEyebrow.textContent = d.deskEyebrow;
    els.deskHint.textContent = d.deskHint;
    els.envToLabel.textContent = d.envToLabel;
    els.envRecipient.textContent = d.envRecipient;
    els.envLetterSalutation.textContent = d.envLetterSalutation;
    els.btnOpenLabel.textContent = d.btnOpenLetter;
    els.envTrigger.setAttribute("aria-label", d.btnOpenLetter);
    els.deskFrom.textContent = d.deskFrom;

    // Navigation buttons
    els.btnPrevLabel.textContent = d.prevLabel;
    els.btnNextLabel.textContent = d.nextLabel;
    els.btnPrev.setAttribute("aria-label", d.prevAria);
    els.btnNext.setAttribute("aria-label", d.nextAria);

    updateAudioUi({ playing: audio.isPlaying, muted: audio.isMuted });
  }

  function renderChapter() {
    const d = dict();
    const ch = d.chapters[state.chapterIndex];
    const total = d.chapters.length;

    els.chapterRoman.textContent = ch.roman;
    els.chapterLabel.textContent = ch.label;
    els.chapterTitle.textContent = ch.title;
    els.chapterSalutation.textContent = ch.salutation || "";

    // Paragraphs
    els.chapterBody.innerHTML = "";
    ch.paragraphs.forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      p.setAttribute("data-zone", "paper");
      els.chapterBody.appendChild(p);
    });

    // Proposal panel on Chapter 5
    const isProposal = Boolean(ch.isProposal);
    els.pageFrame.classList.toggle("is-proposal-page", isProposal);
    els.proposalPanel.classList.toggle("hidden", !isProposal);

    if (isProposal) {
      els.proposalQuestion.textContent = ch.question;
      els.proposalSubtext.textContent = ch.subtext;
      els.btnYes.textContent = ch.yesLabel;
      els.btnTime.textContent = ch.timeLabel;
    }

    // Optional closing signature
    if (ch.signature) {
      els.chapterSignature.classList.remove("hidden");
      els.chapterSignature.innerHTML = "";
      const small = document.createElement("small");
      small.textContent = ch.signature.prefix;
      const nameNode = document.createTextNode(ch.signature.name);
      els.chapterSignature.appendChild(small);
      els.chapterSignature.appendChild(nameNode);
    } else {
      els.chapterSignature.classList.add("hidden");
    }

    // Counter & indicator dots
    els.pageCounter.textContent = d.pageCounter(state.chapterIndex + 1, total);
    const dots = els.chapterDots.querySelectorAll("i");
    dots.forEach((dot, idx) => dot.classList.toggle("active", idx === state.chapterIndex));

    // Back / Next button visibility & disabled state
    els.btnPrev.disabled = state.chapterIndex === 0;
    els.btnNext.disabled = state.chapterIndex === total - 1;

    // Background atmosphere shifts to candlelit burgundy on proposal chapter
    syncBackdrop();
  }

  function renderOutcome() {
    if (!state.selectedAnswer) return;
    const o = dict().outcomes[state.selectedAnswer];
    els.outcomeCard.classList.toggle("is-yes", state.selectedAnswer === "yes");
    els.outcomeKicker.textContent = o.kicker;
    els.outcomeTitle.textContent = o.title;
    els.outcomeBody.textContent = o.body;
    els.outcomeClosing.textContent = o.closing;
    els.btnShareLabel.textContent = o.shareLabel;
    els.btnRevisitLabel.textContent = o.revisitLabel;
  }

  function syncBackdrop() {
    const useProposalBg =
      state.scene === "outcome" ||
      (state.scene === "reading" && state.chapterIndex === content.en.chapters.length - 1);
    els.bgDesk.classList.toggle("active", !useProposalBg);
    els.bgProposal.classList.toggle("active", useProposalBg);
  }

  function showScene(name) {
    state.scene = name;
    els.shell.setAttribute("data-scene", name);
    els.sceneDesk.classList.toggle("active", name === "desk" || name === "opening");
    els.sceneReading.classList.toggle("active", name === "reading");
    els.sceneOutcome.classList.toggle("active", name === "outcome");
    syncBackdrop();
  }

  function setLanguage(lang) {
    if (lang !== "en" && lang !== "bn") return;
    if (state.language === lang) return;
    state.language = lang;
    applyStaticText();
    // Preserve current chapter, scene, answer, audio playback, and avoid re-animating paragraphs
    if (state.scene === "reading") {
      els.pageFrame.classList.add("page-instant");
      renderChapter();
      requestAnimationFrame(() => els.pageFrame.classList.remove("page-instant"));
    } else if (state.scene === "outcome") {
      renderOutcome();
    }
  }

  function openLetter() {
    if (state.scene !== "desk") return;
    state.scene = "opening";

    // Start soft piano & strings loop strictly on first user gesture
    audio.start();

    // Step 1: Crack wax seal + gold/petal burst
    els.envTrigger.classList.add("is-opening", "stage-seal");
    if (particles) particles.spawnSealBurst();

    // Step 2: Lift envelope flap in 3D
    window.setTimeout(() => {
      els.envTrigger.classList.add("stage-flap");
    }, 460);

    // Step 3: Slide folded letter out
    window.setTimeout(() => {
      els.envTrigger.classList.add("stage-slide");
    }, 980);

    // Step 4: Realistic unfolding paper overlay
    window.setTimeout(() => {
      els.unfoldSheet.classList.add("active");
    }, 1520);

    // Step 5: Reveal Chapter 1 smoothly
    window.setTimeout(() => {
      state.chapterIndex = 0;
      renderChapter();
      showScene("reading");
      els.unfoldSheet.classList.add("fade-out");
    }, 2240);

    window.setTimeout(() => {
      els.unfoldSheet.classList.remove("active", "fade-out");
      els.envTrigger.classList.remove("is-opening", "stage-seal", "stage-flap", "stage-slide");
    }, 2740);
  }

  function turnPage(delta) {
    if (state.isTurning || state.scene !== "reading") return;
    const total = content.en.chapters.length;
    const target = state.chapterIndex + delta;
    if (target < 0 || target >= total) return;

    state.isTurning = true;
    const bookStage = els.pageFrame.parentElement;

    // Gentle synthesized paper rustle sound
    if (audio && typeof audio.playPageRustle === "function") {
      audio.playPageRustle();
    }

    window.RomanticLetter.runPageCurl(
      bookStage,
      els.pageFrame,
      delta,
      () => {
        state.chapterIndex = target;
        renderChapter();
      },
      () => {
        state.isTurning = false;
      }
    );
  }

  function selectAnswer(choice) {
    state.selectedAnswer = choice;
    renderOutcome();
    showScene("outcome");
    if (choice === "yes") {
      audio.playCelebration();
      if (particles) particles.setCelebration(true);
    } else {
      if (particles) particles.setCelebration(false);
    }
  }

  function revisitLetter() {
    if (particles) particles.setCelebration(false);
    state.chapterIndex = 0;
    renderChapter();
    showScene("reading");
  }

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add("visible");
    if (state.toastTimer) window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => {
      els.toast.classList.remove("visible");
    }, 2800);
  }

  async function shareReply() {
    if (!state.selectedAnswer) return;
    const d = dict();
    const o = d.outcomes[state.selectedAnswer];

    // Native Android Share Sheet bridge when running inside the Android preview app
    if (window.AndroidBridge && typeof window.AndroidBridge.shareMessage === "function") {
      window.AndroidBridge.shareMessage(o.shareText, o.shareTitle);
      return;
    }

    // Standard Web Share API for mobile browsers on GitHub Pages
    if (navigator.share) {
      try {
        await navigator.share({ title: o.shareTitle, text: o.shareText });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }

    // Graceful clipboard fallback
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(o.shareText);
        showToast(d.copiedToast);
        return;
      } catch (_) { /* fall through */ }
    }

    // Legacy fallback copy
    const ta = document.createElement("textarea");
    ta.value = o.shareText;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(d.shareUnavailableToast);
    } catch (_) { /* ignore */ }
    document.body.removeChild(ta);
  }

  function bindEvents() {
    // Opening triggers
    els.envTrigger.addEventListener("click", openLetter);
    els.btnOpen.addEventListener("click", openLetter);

    // Language toggle
    els.btnLangEn.addEventListener("click", () => setLanguage("en"));
    els.btnLangBn.addEventListener("click", () => setLanguage("bn"));

    // Persistent audio controls
    els.btnAudioPlay.addEventListener("click", () => audio.togglePlay());
    els.btnAudioMute.addEventListener("click", () => audio.toggleMute());
    audio.onStateChange = updateAudioUi;

    // Book reader arrow navigation ONLY (no swipe/drag listeners anywhere)
    els.btnPrev.addEventListener("click", () => turnPage(-1));
    els.btnNext.addEventListener("click", () => turnPage(1));

    // Proposal answers
    els.btnYes.addEventListener("click", () => selectAnswer("yes"));
    els.btnTime.addEventListener("click", () => selectAnswer("more_time"));

    // Outcome actions
    els.btnShare.addEventListener("click", shareReply);
    els.btnRevisit.addEventListener("click", revisitLetter);

    // Touch & mouse romantic particle effects (skip utility/nav buttons to avoid repetitive bursts)
    els.shell.addEventListener("pointerdown", (e) => {
      if (!particles) return;
      const target = e.target;
      if (target && target.closest && target.closest(".chapter-nav, .top-bar")) {
        return;
      }
      let zone = "open";
      if (target && target.closest) {
        if (target.closest("[data-zone='floral']")) {
          zone = "floral";
        } else if (target.closest("[data-zone='paper']")) {
          zone = "paper";
        } else if (target.closest(".btn-primary-wax, .btn-answer-yes, .wax-seal, .envelope-wrapper")) {
          zone = "open";
        } else if (target.closest("[data-zone='bg']")) {
          zone = "bg";
        }
      }
      particles.spawnTouch(e.clientX, e.clientY, zone);
    }, { passive: true });
  }

  // Optional hook for Android edge-to-edge safe-area insets
  window.RomanticLetter.applySafeInsets = function (topPx, bottomPx, leftPx, rightPx) {
    const root = document.documentElement.style;
    root.setProperty("--safe-top", `${topPx}px`);
    root.setProperty("--safe-bottom", `${bottomPx}px`);
    root.setProperty("--safe-left", `${leftPx}px`);
    root.setProperty("--safe-right", `${rightPx}px`);
  };

  // Optional hook for Android Back button so it navigates gracefully inside the letter
  window.RomanticLetter.handleBack = function () {
    if (state.scene === "outcome") {
      if (particles) particles.setCelebration(false);
      state.chapterIndex = content.en.chapters.length - 1;
      renderChapter();
      showScene("reading");
      return true;
    }
    if (state.scene === "reading") {
      if (state.chapterIndex > 0) {
        turnPage(-1);
        return true;
      }
      showScene("desk");
      return true;
    }
    return false;
  };

  function init() {
    cacheElements();
    particles = window.RomanticLetter.createParticles(els.canvas);
    particles.init();
    applyStaticText();
    renderChapter();
    bindEvents();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
