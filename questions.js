var questions = [];
var count = 0;
var score = 0;
var Ansgiven = [];
var topicName = "";
const submitSound = document.getElementById("submit-sound");
let timeLeft = 30 * 60;
let timerId = null;

/* ─────────────────────────────────────────────
   PAGINATION STATE
───────────────────────────────────────────── */
var currentQuestionIndex = 0;
var orderedQuestions = [];

const uniqueKey = "OC_MathsMockTest-II";

function saveToLocalStorage(key, value) {
  let storageData = JSON.parse(localStorage.getItem(uniqueKey)) || {};
  storageData[key] = value;
  localStorage.setItem(uniqueKey, JSON.stringify(storageData));
}

function getFromLocalStorage(key) {
  let storageData = JSON.parse(localStorage.getItem(uniqueKey)) || {};
  return storageData[key];
}

fetch("questions.json")
  .then((response) => response.json())
  .then((data) => {
    const urlParams = new URLSearchParams(window.location.search);
    topicName = urlParams.get("topic");
    const selectedTopic = data.topics.find((t) => t.heading === topicName);

    if (selectedTopic) {
      questions = selectedTopic.questions;
      count = questions.length;
      saveToLocalStorage(topicName + "_totalQuestions", count);

      const headingEl = document.getElementById("heading");
      if (headingEl) headingEl.style.display = "none";

      loadAllQuestions();
      startTimer();
      const topics = JSON.parse(localStorage.getItem("topics")) || [];
      if (!topics.find((t) => t.heading === topicName)) {
        topics.push(selectedTopic);
        saveToLocalStorage("topics", topics);
      }
    } else {
      const headingEl = document.getElementById("heading");
      if (headingEl) headingEl.innerText = "Topic not found";
      document.getElementById("questiondiv").innerHTML =
        "No questions available for this topic.";
    }
  });

/* ─────────────────────────────────────────────
   WORD-LIKE EDITOR STYLES (injected once)
───────────────────────────────────────────── */
function injectWordEditorStyles() {
  if (document.getElementById("word-editor-styles")) return;
  const style = document.createElement("style");
  style.id = "word-editor-styles";
  style.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Merriweather:ital,wght@0,400;0,700;1,400&family=Inter:wght@400;500;600&display=swap');

    /* ── GLOBAL BOX SIZING ── */
    *, *::before, *::after {
      box-sizing: border-box !important;
    }

    /* ── HTML & BODY: no overflow, no scrollbars except vertical ── */
    html {
  overflow: hidden !important;
  margin: 0 !important;
  padding: 0 !important;
  width: 100% !important;
  height: 100% !important;
  font-size: 20px !important;
}

body {
  overflow: hidden !important;
  margin: 0 !important;
  padding: 0 !important;
  background: #f2f2f2 !important;
  width: 100% !important;
  height: 100% !important;
}
      

    /* ── BOOTSTRAP RESET: only fix position/transform, keep auto margins ── */
    .container, .row, .maindiv, main {
      position: static !important;
      transform: none !important;
      overflow: visible !important;
    }

    /* ── HIDE original heading ── */
    #heading { display: none !important; }

    /* ── HEADER ── */
    header.header {
      position: relative !important;
      width: 100% !important;
      max-width: 100% !important;
      margin: 0 !important;
      padding: 0 !important;
      display: flex !important;
      align-items: center !important;
      z-index: 9997 !important;
      overflow: hidden !important;
    }

    /* ── TOP COUNTER BAR ── */
    .nav-top-bar {
      position: sticky !important;
      top: 0 !important;
      left: 0 !important;
      width: 100% !important;
      height: 48px !important;
      background: #dce6f4;
      border-bottom: 2px solid #b0c4de;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      z-index: 9999 !important;
      margin: 0 !important;
      padding: 0 !important;
    }

    .question-counter {
      font-family: 'Inter', sans-serif;
      font-size: clamp(14px, 2vw, 20px);
      font-weight: 700;
      color: #1a3a6b;
      text-align: center;
      letter-spacing: 0.05em;
    }

    /* ── BOTTOM NAV BAR ── */
    .nav-bottom-bar {
      position: fixed !important;
      bottom: 0 !important;
      left: clamp(16px, 4vw, 60px) !important;
      right: clamp(16px, 4vw, 60px) !important;
      width: auto !important;
      max-width: 1200px !important;
      margin: 0 auto !important;
      height: 56px !important;
      background: #e8e8e8 !important;
      display: flex !important;
      align-items: stretch !important;
      z-index: 9999 !important;
      box-shadow: 0 -2px 12px rgba(0,0,0,0.1);
      overflow: hidden !important;
      border-top: 1px solid #d0d0d0;
    }

    .nav-btn-back,
    .nav-btn-next,
    .nav-btn-submit {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      flex: 0 0 140px;
      width: 140px;
      height: 100%;
      background: #1a3a6b;
      color: #fff;
      border: none;
      font-family: 'Inter', sans-serif;
      font-size: clamp(13px, 1.8vw, 16px);
      font-weight: 700;
      cursor: pointer;
      letter-spacing: 0.03em;
      transition: background 0.15s;
      white-space: nowrap;
    }
    .nav-btn-back   { border-right: none; }
    .nav-btn-next   { border-left:  none; }
    .nav-btn-submit { border-left:  none; }
    .nav-btn-back:hover,
    .nav-btn-next:hover,
    .nav-btn-submit:hover { background: #14305a; }
    .nav-btn-back .arrow,
    .nav-btn-next .arrow  { font-size: clamp(0.9rem, 2vw, 1.3rem); font-weight: 900; }

    /* spacer — fills the middle, same navy as bar */
    .nav-center-block {
      flex: 1 1 0;
      min-width: 0;
      height: 100%;
      background: transparent;
    }

    /* flag block — fixed width, gray, sits right before Next */
    .nav-flag-block {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100%;
      background: #d1d5db;
      flex: 0 0 auto;
      flex-shrink: 0;
    }

    .nav-flag-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      background: transparent;
      border: none;
      color: #1a3a6b;
      font-family: 'Inter', sans-serif;
      font-size: clamp(13px, 1.8vw, 16px);
      font-weight: 600;
      cursor: pointer;
      padding: 0 20px;
      height: 100%;
      transition: color 0.15s, background 0.15s;
      white-space: nowrap;
    }
    .nav-flag-btn:hover  { background: rgba(0,0,0,0.05); }
    .nav-flag-btn.flagged { color: #f5c842; }
    .nav-flag-btn svg { flex-shrink: 0; width: 15px; height: 17px; fill: currentColor; }

    /* ── QUESTION DIV & PAGE WRAPPER ── */
    #questiondiv {
      width: 100% !important;
      overflow: visible !important;
      padding: 0 !important;
    }

    .maindiv { overflow: visible !important; }

    /* ── SINGLE QUESTION PAGE: this is what centers everything ── */
    .single-question-page {
      width: 100%;
      padding: 0 clamp(16px, 4vw, 60px); 
      display: flex;
      justify-content: center;
      align-items: flex-start;
    }

    /* Full-width pages for split-screen question types */
    .single-question-page.fullwidth-page {
      padding: 0 !important;
    }

        /* ── SHORT QUESTION CARD ── */
    .short-q-card {
      background: #fff;
      border: 1px solid #e0e0e0;
      border-radius: 10px;
      padding: clamp(14px, 3vw, 24px) clamp(14px, 3vw, 28px);
      box-shadow: 0 1px 4px rgba(0,0,0,0.07);
      width: 100%;
      max-width: 1200px;
    }

    .short-q-card .sq-label {
      font-family: 'Inter', sans-serif;
      font-size: clamp(1rem, 2.2vw, 1.5rem);
      font-weight: 600;
      color: #1a1a1a;
      margin-bottom: 12px;
      line-height: 1.6;
    }

    .short-q-card textarea {
      width: 100%;
      height: calc(100vh - 280px);
      min-height: 120px;
      max-height: 70vh;
      border: 2px solid #C9A84C;
      border-radius: 6px;
      padding: 14px 16px;
      font-family: 'Merriweather', Georgia, serif;
      font-size: clamp(0.9rem, 1.8vw, 1rem);
      line-height: 1.8;
      color: #111;
      resize: none;
      outline: none;
      background: #fff;
      transition: border-color 0.15s;
      overflow-y: auto;
      overflow-x: hidden;
    }
    .short-q-card textarea:focus        { border-color: #a07830; }
    .short-q-card textarea::placeholder { color: #bbb; font-style: italic; }

    /* ── LONG QUESTION — SPLIT WORD LAYOUT ── */
    .word-activity-wrap {
      display: flex;
      border: 1px solid #d0d0d0;
      border-radius: 10px;
      overflow: hidden;
      background: #e8e8e8;
       height: calc(100vh - 164px);
      min-height: 320px;
      width: 100%;
      max-width: 1400px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.09);
      font-family: 'Inter', sans-serif;
      position: relative;
    }

    /* LEFT prompt pane */
    .word-prompt-pane {
      width: 44%;
      min-width: 180px;
      max-width: 60%;
      flex-shrink: 0;
      background: #fff;
      border-right: 1px solid #d8d8d8;
      padding: clamp(14px, 2.5vw, 28px) clamp(12px, 2vw, 22px);
      overflow-y: auto;
      overflow-x: hidden;
      height: 100%;
      position: relative;
      transition: width 0.25s ease, min-width 0.25s ease, padding 0.25s ease, opacity 0.2s ease;
    }

    .word-prompt-pane.collapsed {
      width: 0 !important;
      min-width: 0 !important;
      padding: 0 !important;
      opacity: 0;
      overflow: hidden;
      border-right: none;
    }

    .word-prompt-pane .q-number {
      display: inline-block;
      background: #1a3a6b;
      color: #fff;
      font-size: 0.72rem;
      font-weight: 600;
      letter-spacing: 0.08em;
      padding: 4px 12px;
      border-radius: 20px;
      margin-bottom: 16px;
      text-transform: uppercase;
      font-family: 'Inter', sans-serif;
    }

    .word-prompt-pane .q-text {
      font-family: 'Merriweather', Georgia, serif;
      font-size: clamp(0.9rem, 1.8vw, 1.5rem);
      line-height: 1.85;
      color: #222;
    }
    .word-prompt-pane .q-text b { color: #1a1a1a; font-weight: 700; }
    .word-prompt-pane ul,
    .word-prompt-pane ol        { padding-left: 20px; margin: 10px 0; }
    .word-prompt-pane li        { margin-bottom: 6px; font-size: clamp(0.9rem, 1.8vw, 1.5rem); line-height: 1.7; }

    /* TOGGLE BUTTON */
    .word-toggle-btn {
      position: absolute;
      top: 50%;
      right: -18px;
      transform: translateY(-50%);
      z-index: 20;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: #1a3a6b;
      border: 2px solid #fff;
      box-shadow: 0 2px 8px rgba(0,0,0,0.18);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-size: 13px;
      font-weight: bold;
      transition: background 0.15s;
      flex-shrink: 0;
    }
    .word-toggle-btn:hover { background: #14305a; }

    /* DRAG HANDLE */
    .word-drag-handle {
      width: 5px;
      background: #d0d0d0;
      cursor: col-resize;
      flex-shrink: 0;
      position: relative;
      transition: background 0.15s;
      z-index: 5;
    }
    .word-drag-handle:hover { background: #a0b0c8; }
    .word-drag-handle::after {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 2px;
      height: 28px;
      background: #aaa;
      border-radius: 2px;
    }

    /* RIGHT editor pane */
    .word-editor-pane {
      flex: 1;
      display: flex;
      flex-direction: column;
      background: #e8e8e8;
      min-width: 0;
      overflow: hidden;
      height: 100%;
      transition: flex 0.25s ease, opacity 0.2s ease;
    }
    .word-editor-pane.collapsed {
      flex: 0 !important;
      min-width: 0 !important;
      width: 0 !important;
      opacity: 0;
      overflow: hidden;
      pointer-events: none;
    }

    /* TOOLBAR */
    .word-toolbar {
      display: flex;
      align-items: center;
      gap: 2px;
      background: #f5f5f5;
      border-bottom: 1px solid #d8d8d8;
      padding: 5px 10px;
      flex-wrap: wrap;
      flex-shrink: 0;
      overflow: hidden;
    }

    .word-toolbar select {
      font-size: 0.83rem;
      padding: 3px 6px;
      border: 1px solid #ccc;
      border-radius: 4px;
      background: #fff;
      height: 28px;
      margin-right: 4px;
      cursor: pointer;
      color: #333;
      font-family: 'Inter', sans-serif;
      max-width: 100px;
    }
    .word-toolbar .tb-sep {
      width: 1px;
      height: 20px;
      background: #d0d0d0;
      margin: 0 4px;
    }
    .tb-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      border: none;
      background: transparent;
      border-radius: 4px;
      cursor: pointer;
      font-size: 13px;
      color: #333;
      transition: background 0.12s;
      font-family: 'Inter', sans-serif;
      flex-shrink: 0;
    }
    .tb-btn:hover  { background: #e2e8f0; }
    .tb-btn.active { background: #c8d8ea; }

    /* PAPER AREA — ONLY this scrolls vertically */
    .word-paper-bg {
      flex: 1;
      overflow-y: auto;
      overflow-x: hidden;
      padding: clamp(12px, 2vw, 24px) clamp(12px, 2vw, 28px);
      display: flex;
      justify-content: center;
      background: #e8e8e8;
      min-height: 0;
    }

    .word-page {
      background: #fff;
      width: 100%;
      max-width: 100%;
      box-shadow: 0 1px 6px rgba(0,0,0,0.12);
      padding: clamp(16px, 3vw, 36px) clamp(16px, 3vw, 40px);
      border-radius: 3px;
      height: fit-content;
    }

    .word-content-area {
      width: 100%;
      min-height: 500px;
      outline: none;
      font-family: 'Merriweather', Georgia, serif;
      font-size: clamp(0.9rem, 1.8vw, 1.5rem);
      line-height: 1.95;
      color: #111;
      caret-color: #1a3a6b;
      word-break: break-word;
      overflow-wrap: break-word;
    }
    .word-content-area:empty::before {
      content: attr(data-placeholder);
      color: #bbb;
      font-style: italic;
      pointer-events: none;
    }
    .word-content-area:focus { outline: none; }

    .word-statusbar { display: none !important; }

    /* SECTION HEADERS */
    .q-section-header {
      display: flex;
      align-items: center;
      gap: 10px;
      margin: 20px 0 10px;
    }
    .q-section-header .sec-badge {
      background: #1a3a6b;
      color: #fff;
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      padding: 5px 14px;
      border-radius: 20px;
      font-family: 'Inter', sans-serif;
      white-space: nowrap;
    }
    .q-section-header hr { flex: 1; border: none; border-top: 1.5px solid #e0e0e0; }

    /* ── RESPONSIVE: tablets (≤ 1024px) ── */
    @media (max-width: 1024px) {
      .word-activity-wrap {
        height: calc(100vh - 164px);
      }
      .word-prompt-pane {
        width: 40%;
      }
    }

    /* ── RESPONSIVE: mobile (≤ 700px) ── */
    @media (max-width: 700px) {
      .single-question-page {
        padding: 10px 10px 10px;
      }
      .word-activity-wrap {
        flex-direction: column;
        height: auto;
        max-height: none;
      }
      .word-prompt-pane {
        width: 100% !important;
        max-width: 100% !important;
        border-right: none;
        border-bottom: 1px solid #d0d0d0;
        height: auto;
        max-height: 35vh;
        overflow-y: auto;
        min-width: unset;
      }
      .word-prompt-pane.collapsed {
        height: 0 !important;
        max-height: 0 !important;
        padding: 0 !important;
        opacity: 0;
      }
      .word-editor-pane {
        height: calc(100vh - 380px);
        min-height: 200px;
      }
      .word-drag-handle { display: none; }
      .word-toggle-btn {
        top: auto;
        bottom: -18px;
        right: 50%;
        transform: translateX(50%);
      }
      .nav-btn-back,
      .nav-btn-next,
      .nav-btn-submit {
        font-size: 0.78rem;
        gap: 4px;
        flex: 0 0 90px;
        width: 90px;
      }
      .nav-flag-btn {
        font-size: 0.78rem;
        padding: 0 10px;
      }
      .short-q-card textarea {
        height: calc(100vh - 320px);
        min-height: 100px;
      }
    }

    /* ═══════════════════════════════════════════════════
       TYPE 1 — READING MCQ  (passage + radio options)
    ═══════════════════════════════════════════════════ */
    .rmcq-wrap {
      display: flex;
      width: 100%;
      max-width: 1400px;
      height: calc(100vh - 164px);
      min-height: 320px;
      border: 1px solid #d0d0d0;
      border-radius: 10px;
      overflow: hidden;
      overflow-x: auto;
      background: #fff;
      box-shadow: 0 2px 10px rgba(0,0,0,0.09);
      font-family: 'Inter', sans-serif;
    }
    .rmcq-left {
      width: 50%;
      min-width: 180px;
      border-right: 2px solid #d0d0d0;
      overflow-y: auto;
      overflow-x: hidden;
      padding: clamp(10px,2vw,24px) clamp(10px,1.8vw,20px) clamp(10px,2vw,24px) clamp(10px,1.8vw,20px);
      background: #fff;
      height: 100%;
      word-break: break-word;
      overflow-wrap: break-word;
    }
    .rmcq-left .rmcq-instruction {
      font-size: clamp(1rem,1.8vw,1.15rem);
      font-weight: 700;
      color: #1a3a6b;
      margin-bottom: 14px;
      font-family: 'Inter', sans-serif;
    }
    .rmcq-left .rmcq-passage-title {
      font-family: 'Merriweather', Georgia, serif;
      font-size: clamp(1.2rem,2.2vw,1.6rem);
      font-weight: 700;
      text-align: center;
      margin-bottom: 16px;
      color: #111;
    }
    .rmcq-left .rmcq-passage {
      font-family: 'Merriweather', Georgia, serif;
      font-size: clamp(1rem,1.8vw,1.2rem);
      line-height: 1.85;
      color: #222;
    }
    .rmcq-left .rmcq-passage img {
      max-width: 100%;
      height: auto;
      display: block;
      margin: 8px auto;
      object-fit: contain;
    }
    .rmcq-left.expanded-pane .rmcq-passage img {
      max-width: 390px !important;
      max-height: 290px;
      width: auto !important;
    }
    .rmcq-right {
      flex: 1;
      overflow-y: auto;
      overflow-x: hidden;
      padding: clamp(10px,2vw,24px) clamp(10px,1.8vw,20px);
      background: #f8f9fb;
      height: 100%;
      word-break: break-word;
      overflow-wrap: break-word;
    }
    .rmcq-question-block {
      margin-bottom: 28px;
      padding: 16px 18px;
      background: #fff;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }
    .rmcq-question-block .rmcq-q-text {
      font-family: 'Inter', sans-serif;
      font-size: clamp(1rem,1.8vw,1.2rem);
      font-weight: 600;
      color: #1a1a1a;
      margin-bottom: 14px;
      line-height: 1.55;
    }
    .rmcq-option {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 10px 12px;
      border-radius: 6px;
      cursor: pointer;
      margin-bottom: 8px;
      border: 2px solid transparent;
      transition: background 0.12s, border-color 0.12s;
      font-family: 'Inter', sans-serif;
      font-size: clamp(1rem,1.8vw,1.15rem);
      color: #222;
      line-height: 1.5;
      background: #f8f9fb;
    }
    .rmcq-option:hover { background: #eef2f8; border-color: #b0c4de; }
    .rmcq-option.selected { background: #dce6f4; border-color: #1a3a6b; }
    .rmcq-radio {
      width: 18px; height: 18px;
      border: 2px solid #aaa;
      border-radius: 50%;
      flex-shrink: 0;
      margin-top: 2px;
      display: flex; align-items: center; justify-content: center;
      transition: border-color 0.12s;
    }
    .rmcq-option.selected .rmcq-radio {
      border-color: #1a3a6b;
      background: #1a3a6b;
      box-shadow: inset 0 0 0 3px #fff;
    }

    /* Image options — grid layout */
    .rmcq-option.rmcq-option-image {
      align-items: center;
      padding: 8px 10px;
    }
    .rmcq-option-img {
      max-width: 100%;
      max-height: 160px;
      border-radius: 6px;
      display: block;
      object-fit: contain;
    }
    /* When options contain images, lay them out 2-per-row */
    .rmcq-question-block:has(.rmcq-option-image) {
      display: block;
    }
    .rmcq-question-block:has(.rmcq-option-image) .rmcq-option {
      display: inline-flex;
      width: calc(50% - 6px);
      margin-right: 6px;
      margin-bottom: 8px;
      vertical-align: top;
      box-sizing: border-box;
    }
    .rmcq-question-block:has(.rmcq-option-image) .rmcq-option:nth-child(even) {
      margin-right: 0;
    }
    @media (max-width: 700px) {
      .rmcq-wrap { flex-direction: column; height: auto; }
      .rmcq-left { width: 100%; border-right: none; border-bottom: 2px solid #d0d0d0; max-height: 40vh; }
      .rmcq-right { height: auto; }
    }

    /* ═══════════════════════════════════════════════════
       TYPE 2 — INLINE DROPDOWN  (cloze with selects)
    ═══════════════════════════════════════════════════ */
    .idrop-wrap {
      width: 100%;
      max-width: 1100px;
      background: #fff;
      border: 1px solid #e0e0e0;
      border-radius: 10px;
      padding: clamp(18px,3vw,36px) clamp(18px,3vw,40px);
      box-shadow: 0 1px 4px rgba(0,0,0,0.07);
      overflow-y: auto;
      max-height: calc(100vh - 164px);
    }
    .idrop-title {
      font-family: 'Merriweather', Georgia, serif;
      font-size: clamp(1.2rem,2.2vw,1.55rem);
      font-weight: 700;
      text-align: center;
      margin-bottom: 18px;
      color: #111;
    }
    .idrop-instruction {
      font-family: 'Inter', sans-serif;
      font-size: clamp(1rem,1.8vw,1.15rem);
      color: #555;
      margin-bottom: 18px;
      font-style: italic;
    }
    .idrop-body {
      font-family: 'Merriweather', Georgia, serif;
      font-size: clamp(1.05rem,1.9vw,1.25rem);
      line-height: 2.1;
      color: #222;
    }
    .idrop-select {
      display: inline-block;
      vertical-align: middle;
      font-family: 'Inter', sans-serif;
      font-size: clamp(1rem,1.8vw,1.15rem);
      border: 2px solid #b0c4de;
      border-radius: 4px;
      padding: 2px 22px 2px 6px;
      background: #f0f5ff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%231a3a6b'/%3E%3C/svg%3E") no-repeat right 6px center;
      -webkit-appearance: none;
      appearance: none;
      cursor: pointer;
      color: #1a3a6b;
      font-weight: 600;
      min-width: 90px;
      transition: border-color 0.12s;
    }
    .idrop-select:focus { outline: none; border-color: #1a3a6b; }
    .idrop-select.answered { background-color: #eef2f8; }

    /* ═══════════════════════════════════════════════════
       TYPE 3 — SENTENCE GAP  (click-to-select + click gap)
    ═══════════════════════════════════════════════════ */
    .sgap-wrap {
      display: flex;
      width: 100%;
      max-width: 1400px;
      height: calc(100vh - 164px);
      min-height: 320px;
      border: 1px solid #d0d0d0;
      border-radius: 10px;
      overflow: hidden;
      background: #fff;
      box-shadow: 0 2px 10px rgba(0,0,0,0.09);
      font-family: 'Inter', sans-serif;
    }
    .sgap-left {
      width: 50%;
      min-width: 180px;
      border-right: 2px solid #d0d0d0;
      overflow-y: auto;
      overflow-x: hidden;
      padding: clamp(10px,2vw,24px) clamp(10px,1.8vw,20px);
      background: #fff;
      height: 100%;
      word-break: break-word;
      overflow-wrap: break-word;
    }
    .sgap-left .sgap-instruction {
      font-size: clamp(1rem,1.8vw,1.15rem);
      font-weight: 700;
      color: #1a3a6b;
      margin-bottom: 14px;
    }
    .sgap-left .sgap-passage-title {
      font-family: 'Merriweather', Georgia, serif;
      font-size: clamp(1.2rem,2.2vw,1.55rem);
      font-weight: 700;
      text-align: center;
      margin-bottom: 16px;
      color: #111;
    }
    .sgap-left .sgap-passage {
      font-family: 'Merriweather', Georgia, serif;
      font-size: clamp(1rem,1.8vw,1.2rem);
      line-height: 1.85;
      color: #222;
    }
    .sgap-gap-target {
      display: inline-block;
      min-width: 120px;
      border-bottom: 2px dashed #1a3a6b;
      padding: 2px 8px;
      margin: 0 2px;
      cursor: pointer;
      color: #1a3a6b;
      font-weight: 600;
      border-radius: 3px;
      transition: background 0.12s;
      font-family: 'Inter', sans-serif;
      font-size: 0.9em;
    }
    .sgap-gap-target:hover { background: #eef2f8; }
    .sgap-gap-target.filled { background: #dce6f4; border-bottom-style: solid; color: #111; }
    .sgap-gap-target.active-target { background: #fff3cd; border-color: #f5a623; }
    .sgap-right {
      flex: 1;
      overflow-y: auto;
      overflow-x: hidden;
      padding: clamp(10px,2vw,24px) clamp(10px,1.8vw,20px);
      background: #f8f9fb;
      height: 100%;
      display: flex;
      flex-direction: column;
      gap: 0;
      word-break: break-word;
      overflow-wrap: break-word;
    }
    .sgap-right-instruction {
      font-family: 'Inter', sans-serif;
      font-size: clamp(1rem,1.8vw,1.15rem);
      font-weight: 700;
      color: #1a3a6b;
      margin-bottom: 14px;
      white-space: pre-line;
      line-height: 1.6;
    }
    .sgap-sentences-pool {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-bottom: 20px;
    }
    .sgap-sentence-chip {
      padding: 10px 14px;
      background: #1a3a6b;
      color: #fff;
      border-radius: 6px;
      cursor: pointer;
      font-family: 'Inter', sans-serif;
      font-size: clamp(1rem,1.8vw,1.15rem);
      line-height: 1.5;
      border: 2px solid transparent;
      transition: background 0.12s, border-color 0.12s, opacity 0.12s;
      text-align: center;
    }
    .sgap-sentence-chip:hover { background: #14305a; }
    .sgap-sentence-chip.selected { background: #f5a623; color: #111; border-color: #d4880a; }
    .sgap-sentence-chip.used { opacity: 0.4; cursor: default; pointer-events: none; }
    .sgap-gaps-table {
      border-top: 1px solid #d0d0d0;
      padding-top: 14px;
    }
    .sgap-gap-row {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 10px;
    }
    .sgap-gap-label {
      font-family: 'Inter', sans-serif;
      font-size: clamp(1rem,1.8vw,1.15rem);
      font-weight: 700;
      color: #1a3a6b;
      min-width: 52px;
    }
    .sgap-gap-slot {
      flex: 1;
      min-height: 36px;
      border: 2px dashed #b0c4de;
      border-radius: 6px;
      padding: 6px 10px;
      font-family: 'Inter', sans-serif;
      font-size: clamp(1rem,1.8vw,1.1rem);
      color: #222;
      background: #fff;
      cursor: pointer;
      transition: background 0.12s, border-color 0.12s;
      display: flex;
      align-items: center;
    }
    .sgap-gap-slot:hover { background: #eef2f8; border-color: #1a3a6b; }
    .sgap-gap-slot.filled { border-style: solid; border-color: #1a3a6b; background: #dce6f4; }
    .sgap-gap-slot.active-slot { border-color: #f5a623; background: #fff3cd; }
    .sgap-clear-btn {
      background: none;
      border: none;
      color: #c0392b;
      font-size: 1rem;
      cursor: pointer;
      padding: 2px 6px;
      border-radius: 4px;
      font-family: 'Inter', sans-serif;
      flex-shrink: 0;
    }
    .sgap-clear-btn:hover { background: #fdecea; }
    @media (max-width: 700px) {
      .sgap-wrap { flex-direction: column; height: auto; }
      .sgap-left { width: 100%; border-right: none; border-bottom: 2px solid #d0d0d0; max-height: 40vh; }
      .sgap-right { height: auto; }
    }

    /* ═══════════════════════════════════════════════════
       TYPE 4 — MULTI EXTRACT  (tabs + dropdown questions)
    ═══════════════════════════════════════════════════ */
    .mext-wrap {
      display: flex;
      width: 100%;
      max-width: 1400px;
      height: calc(100vh - 164px);
      min-height: 320px;
      border: 1px solid #d0d0d0;
      border-radius: 10px;
      overflow: hidden;
      background: #fff;
      box-shadow: 0 2px 10px rgba(0,0,0,0.09);
      font-family: 'Inter', sans-serif;
    }
    .mext-left {
      width: 50%;
      min-width: 180px;
      border-right: 2px solid #d0d0d0;
      overflow-y: auto;
      overflow-x: hidden;
      background: #fff;
      height: 100%;
      display: flex;
      flex-direction: column;
      word-break: break-word;
      overflow-wrap: break-word;
    }
    .mext-tabs {
      display: flex;
      border-bottom: 2px solid #d0d0d0;
      background: #f0f4f8;
      flex-shrink: 0;
      flex-wrap: wrap;
    }
    .mext-tab {
      padding: 10px 18px;
      font-family: 'Inter', sans-serif;
      font-size: clamp(1rem,1.8vw,1.1rem);
      font-weight: 600;
      color: #555;
      cursor: pointer;
      border-bottom: 3px solid transparent;
      transition: color 0.12s, border-color 0.12s, background 0.12s;
      white-space: nowrap;
    }
    .mext-tab:hover { color: #1a3a6b; background: #e4ecf7; }
    .mext-tab.active { color: #1a3a6b; border-bottom-color: #1a3a6b; background: #fff; }
    .mext-extract-content {
      flex: 1;
      overflow-y: auto;
      padding: clamp(14px,2.5vw,28px) clamp(12px,2vw,22px);
    }
    .mext-extract-label {
      font-family: 'Inter', sans-serif;
      font-size: clamp(1rem,1.8vw,1.15rem);
      font-weight: 700;
      color: #1a3a6b;
      margin-bottom: 10px;
    }
    .mext-extract-instruction {
      font-family: 'Inter', sans-serif;
      font-size: clamp(1rem,1.8vw,1.1rem);
      color: #555;
      margin-bottom: 14px;
      font-weight: 600;
    }
    .mext-extract-body {
      font-family: 'Merriweather', Georgia, serif;
      font-size: clamp(1rem,1.8vw,1.2rem);
      line-height: 1.85;
      color: #222;
    }
    .mext-right {
      flex: 1;
      overflow-y: auto;
      overflow-x: hidden;
      padding: clamp(10px,2vw,24px) clamp(10px,1.8vw,20px);
      background: #f8f9fb;
      height: 100%;
      word-break: break-word;
      overflow-wrap: break-word;
    }
    .mext-right-instruction {
      font-family: 'Inter', sans-serif;
      font-size: clamp(1rem,1.8vw,1.15rem);
      font-weight: 600;
      color: #333;
      margin-bottom: 6px;
      line-height: 1.5;
    }
    .mext-right-prefix {
      font-family: 'Inter', sans-serif;
      font-size: clamp(1rem,1.8vw,1.2rem);
      font-weight: 700;
      color: #1a1a1a;
      margin-bottom: 16px;
    }
    .mext-q-row {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      margin-bottom: 14px;
      padding: 10px 12px;
      background: #fff;
      border: 1px solid #e0e0e0;
      border-radius: 6px;
    }
    .mext-q-text {
      flex: 1;
      font-family: 'Inter', sans-serif;
      font-size: clamp(1rem,1.8vw,1.15rem);
      color: #222;
      line-height: 1.5;
    }
    .mext-select {
      display: inline-block;
      font-family: 'Inter', sans-serif;
      font-size: clamp(1rem,1.8vw,1.15rem);
      border: 2px solid #b0c4de;
      border-radius: 4px;
      padding: 4px 24px 4px 8px;
      background: #f0f5ff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%231a3a6b'/%3E%3C/svg%3E") no-repeat right 6px center;
      -webkit-appearance: none;
      appearance: none;
      cursor: pointer;
      color: #1a3a6b;
      font-weight: 700;
      min-width: 60px;
      flex-shrink: 0;
      transition: border-color 0.12s;
    }
    .mext-select:focus { outline: none; border-color: #1a3a6b; }
    .mext-select.answered { background-color: #eef2f8; }
    @media (max-width: 700px) {
      .mext-wrap { flex-direction: column; height: auto; }
      .mext-left { width: 100%; border-right: none; border-bottom: 2px solid #d0d0d0; max-height: 45vh; }
      .mext-right { height: auto; }
    }
  

    /* ═══════════════════════════════════════════════════
       PROGRESS GRID OVERLAY
    ═══════════════════════════════════════════════════ */
    .pgrid-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.45);
      z-index: 99998;
      display: flex;
      align-items: flex-start;
      justify-content: center;
      padding-top: 60px;
    }
    .pgrid-modal {
      background: #fff;
      border-radius: 12px;
      box-shadow: 0 8px 40px rgba(0,0,0,0.22);
      width: min(560px, 94vw);
      max-height: 80vh;
      overflow-y: auto;
      font-family: 'Inter', sans-serif;
      animation: pgridIn 0.18s ease;
    }
    @keyframes pgridIn {
      from { opacity:0; transform: translateY(-16px); }
      to   { opacity:1; transform: translateY(0); }
    }
    .pgrid-header {
      background: #dce6f4;
      border-radius: 12px 12px 0 0;
      padding: 14px 20px;
      font-size: 1rem;
      font-weight: 700;
      color: #1a3a6b;
      text-align: center;
      border-bottom: 2px solid #b0c4de;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .pgrid-close {
      background: none;
      border: none;
      font-size: 1.2rem;
      cursor: pointer;
      color: #1a3a6b;
      line-height: 1;
      padding: 2px 6px;
      border-radius: 4px;
    }
    .pgrid-close:hover { background: rgba(26,58,107,0.1); }
    .pgrid-legend {
      display: flex;
      flex-wrap: wrap;
      gap: 10px 18px;
      padding: 14px 20px 10px;
      border-bottom: 1px solid #eee;
      align-items: center;
    }
    .pgrid-legend-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 1rem;
      color: #333;
      cursor: pointer;
      padding: 4px 8px;
      border-radius: 6px;
      border: 2px solid transparent;
      transition: border-color 0.12s;
    }
    .pgrid-legend-item.active { border-color: #1a3a6b; background: #eef2f8; }
    .pgrid-legend-dot {
      width: 18px; height: 18px;
      border-radius: 3px;
      flex-shrink: 0;
      display: flex; align-items: center; justify-content: center;
      font-size: 0.65rem; font-weight: 700; color: #fff;
    }
    .pgrid-legend-dot.answered   { background: #1a3a6b; }
    .pgrid-legend-dot.unanswered { background: #ccc; color: #555; }
    .pgrid-legend-dot.flagged    { background: #fff; border: 2px solid #e67e22; color: #e67e22; }
    .pgrid-legend-dot.showall    { background: #555; }
    .pgrid-legend-count {
      font-weight: 700;
      font-size: 1rem;
      min-width: 18px;
      text-align: center;
    }
    .pgrid-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      padding: 16px 20px 20px;
    }
    .pgrid-cell {
      width: 44px; height: 44px;
      border-radius: 6px;
      border: 2px solid #ccc;
      background: #f5f5f5;
      display: flex; align-items: center; justify-content: center;
      font-family: 'Inter', sans-serif;
      font-size: 1.05rem;
      font-weight: 700;
      color: #555;
      cursor: pointer;
      transition: transform 0.1s, box-shadow 0.1s;
      position: relative;
    }
    .pgrid-cell:hover { transform: scale(1.08); box-shadow: 0 2px 8px rgba(0,0,0,0.15); }
    .pgrid-cell.answered { background: #1a3a6b; border-color: #1a3a6b; color: #fff; }
    .pgrid-cell.current  { box-shadow: 0 0 0 3px #f5a623; }
    .pgrid-cell.flagged-cell::after {
      content: '';
      position: absolute;
      top: 2px; right: 2px;
      width: 8px; height: 8px;
      background: #e67e22;
      border-radius: 50%;
    }
    .pgrid-cell.hidden-cell { display: none; }
    .nav-grid-btn {
      background: transparent;
      border: none;
      cursor: pointer;
      color: #1a3a6b;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 4px 6px;
      border-radius: 6px;
      transition: background 0.12s;
      flex-shrink: 0;
    }
    .nav-grid-btn:hover { background: rgba(26,58,107,0.15); }
    .nav-grid-btn svg { width: 20px; height: 20px; }

    /* ═══════════════════════════════════════════════════
       READING MCQ — SUB-QUESTION NAVIGATION
    ═══════════════════════════════════════════════════ */
    .rmcq-right-inner {
      display: flex;
      flex-direction: column;
      height: 100%;
    }
    .rmcq-sub-content {
      flex: 1;
      overflow-y: auto;
      padding: clamp(14px,2.5vw,28px) clamp(12px,2vw,22px);
    }
    .rmcq-sub-nav {
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 16px;
      border-top: 2px solid #e0e0e0;
      background: #f0f4f8;
    }
    .rmcq-sub-counter {
      font-family: 'Inter', sans-serif;
      font-size: 1rem;
      font-weight: 700;
      color: #1a3a6b;
    }
    .rmcq-sub-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      background: #1a3a6b;
      color: #fff;
      border: none;
      border-radius: 6px;
      padding: 7px 16px;
      font-family: 'Inter', sans-serif;
      font-size: 1rem;
      font-weight: 700;
      cursor: pointer;
      transition: background 0.12s;
    }
    .rmcq-sub-btn:hover { background: #14305a; }
    .rmcq-sub-btn:disabled { background: #ccc; cursor: default; }
    .rmcq-sub-btn.ghost {
      background: transparent;
      color: #1a3a6b;
      border: 2px solid #1a3a6b;
    }
    .rmcq-sub-btn.ghost:hover { background: #eef2f8; }
    .rmcq-sub-btn.ghost:disabled { border-color: #ccc; color: #ccc; background: transparent; }

    /* ═══════════════════════════════════════════════════
       ZOOM BUTTON & PANEL
    ═══════════════════════════════════════════════════ */
    /* zoom button styled inline */

    .zoom-panel {
      position: fixed;
      top: 110px;
      left: 16px;
      background: #fff;
      border: 2px solid #1a3a6b;
      border-radius: 8px;
      box-shadow: 0 4px 18px rgba(0,0,0,0.18);
      z-index: 99999;
      overflow: hidden;
      min-width: 90px;
      animation: zoomPanelIn 0.15s ease;
    }
    @keyframes zoomPanelIn {
      from { opacity:0; transform: translateY(-8px); }
      to   { opacity:1; transform: translateY(0); }
    }
    .zoom-panel-option {
      display: block;
      width: 100%;
      padding: 11px 20px;
      text-align: center;
      font-family: 'Inter', sans-serif;
      font-size: 1rem;
      font-weight: 700;
      color: #1a3a6b;
      background: transparent;
      border: none;
      border-bottom: 1px solid #e0e0e0;
      cursor: pointer;
      transition: background 0.1s;
    }
    .zoom-panel-option:last-child { border-bottom: none; }
    .zoom-panel-option:hover { background: #eef2f8; }
    .zoom-panel-option.active { background: #1a3a6b; color: #fff; }
  `;
  document.head.appendChild(style);
}
/* ─────────────────────────────────────────────
   TOOLBAR BUILDER
───────────────────────────────────────────── */
function buildToolbar(editorId) {
  const toolbar = document.createElement("div");
  toolbar.className = "word-toolbar";

  const sel = document.createElement("select");
  sel.title = "Font size";
  ["Font Sizes", "10", "12", "14", "16", "18", "20", "24"].forEach((s, i) => {
    const o = document.createElement("option");
    o.value = s;
    o.textContent = s;
    if (i === 0) o.disabled = true;
    sel.appendChild(o);
  });
  sel.value = "Font Sizes";
  sel.onchange = () => {
    document.execCommand("fontSize", false, "3");
    const ed = document.getElementById(editorId);
    if (ed) {
      ed.querySelectorAll('font[size="3"]').forEach((el) => {
        el.removeAttribute("size");
        el.style.fontSize = sel.value + "px";
      });
    }
    sel.value = "Font Sizes";
  };
  toolbar.appendChild(sel);

  const sep = () => {
    const d = document.createElement("div");
    d.className = "tb-sep";
    return d;
  };

  const btn = (label, title, cmd, val) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "tb-btn";
    b.title = title;
    b.innerHTML = label;
    b.onmousedown = (e) => {
      e.preventDefault();
      document.execCommand(cmd, false, val || null);
    };
    return b;
  };

  toolbar.appendChild(
    btn(
      '<b style="font-family:Georgia,serif;font-size:15px;font-weight:900;color:#222;">B</b>',
      "Bold",
      "bold",
    ),
  );
  toolbar.appendChild(
    btn(
      '<i style="font-family:Georgia,serif;font-size:15px;font-style:italic;color:#222;">I</i>',
      "Italic",
      "italic",
    ),
  );
  toolbar.appendChild(
    btn(
      '<span style="font-size:14px;text-decoration:underline;color:#222;font-family:Arial,sans-serif;">U</span>',
      "Underline",
      "underline",
    ),
  );
  toolbar.appendChild(sep());

  const makeBtn = (inner, title, cmd) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "tb-btn";
    b.title = title;
    b.innerHTML = inner;
    b.style.cssText = "font-size:16px;color:#333;width:30px;height:28px;";
    b.onmousedown = (e) => {
      e.preventDefault();
      document.execCommand(cmd, false, null);
    };
    return b;
  };

  toolbar.appendChild(
    makeBtn(
      '<span style="font-size:13px;letter-spacing:-1px;line-height:1;display:inline-block;">&#8676;</span>',
      "Align left",
      "justifyLeft",
    ),
  );
  toolbar.appendChild(
    makeBtn(
      '<span style="font-size:13px;letter-spacing:-1px;line-height:1;display:inline-block;">&#8660;</span>',
      "Align center",
      "justifyCenter",
    ),
  );
  toolbar.appendChild(
    makeBtn(
      '<span style="font-size:13px;letter-spacing:-1px;line-height:1;display:inline-block;">&#8677;</span>',
      "Align right",
      "justifyRight",
    ),
  );
  toolbar.appendChild(sep());

  const bUL = document.createElement("button");
  bUL.type = "button";
  bUL.className = "tb-btn";
  bUL.title = "Bullet list";
  bUL.innerHTML =
    '<span style="font-size:13px;font-family:Arial,sans-serif;color:#333;white-space:nowrap;">&#8226;&#8212;</span>';
  bUL.style.cssText = "width:34px;height:28px;";
  bUL.onmousedown = (e) => {
    e.preventDefault();
    document.execCommand("insertUnorderedList");
  };

  const bOL = document.createElement("button");
  bOL.type = "button";
  bOL.className = "tb-btn";
  bOL.title = "Numbered list";
  bOL.innerHTML =
    '<span style="font-size:11px;font-family:Arial,sans-serif;color:#333;white-space:nowrap;">1&#8212;</span>';
  bOL.style.cssText = "width:34px;height:28px;";
  bOL.onmousedown = (e) => {
    e.preventDefault();
    document.execCommand("insertOrderedList");
  };

  toolbar.appendChild(bUL);
  toolbar.appendChild(bOL);

  return toolbar;
}

/* ─────────────────────────────────────────────
   WORD COUNT HELPER
───────────────────────────────────────────── */
function wordCount(el) {
  const text = el.innerText || el.textContent || "";
  const words = text
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0);
  return words.length;
}

/* ─────────────────────────────────────────────
   LONG QUESTION → WORD-LIKE EDITOR
───────────────────────────────────────────── */
function createWordEditor(question, questionIndex) {
  injectWordEditorStyles();

  const wrap = document.createElement("div");
  wrap.className = "word-activity-wrap";

  /* LEFT: prompt pane */
  const leftPane = document.createElement("div");
  leftPane.className = "word-prompt-pane";
  leftPane.style.position = "relative";

  const badge = document.createElement("span");
  badge.className = "q-number";
  badge.textContent = `Question ${questionIndex + 1}`;

  const qtxt = document.createElement("div");
  qtxt.className = "q-text";
  qtxt.innerHTML = question.question;

  leftPane.appendChild(badge);
  leftPane.appendChild(qtxt);

  /* TOGGLE BUTTON */
  const toggleBtn = document.createElement("button");
  toggleBtn.className = "word-toggle-btn";
  toggleBtn.type = "button";
  toggleBtn.title = "Collapse editor to read question";
  toggleBtn.innerHTML = "&#9654;";
  leftPane.appendChild(toggleBtn);

  /* DRAG HANDLE */
  const handle = document.createElement("div");
  handle.className = "word-drag-handle";

  /* RIGHT: editor pane */
  const rightPane = document.createElement("div");
  rightPane.className = "word-editor-pane";

  const editorId = "editor-" + questionIndex;
  const toolbar = buildToolbar(editorId);
  rightPane.appendChild(toolbar);

  const paperBg = document.createElement("div");
  paperBg.className = "word-paper-bg";

  const page = document.createElement("div");
  page.className = "word-page";

  const contentArea = document.createElement("div");
  contentArea.id = editorId;
  contentArea.className = "word-content-area";
  contentArea.contentEditable = "true";
  contentArea.setAttribute("data-placeholder", "Start writing here...");
  contentArea.spellcheck = true;

  if (Ansgiven[questionIndex]) {
    contentArea.innerHTML = Ansgiven[questionIndex];
  }

  contentArea.addEventListener("input", () => {
    saveAnswer(questionIndex, contentArea.innerHTML);
  });

  page.appendChild(contentArea);
  paperBg.appendChild(page);
  rightPane.appendChild(paperBg);

  const statusbar = document.createElement("div");
  statusbar.className = "word-statusbar";
  rightPane.appendChild(statusbar);

  wrap.appendChild(leftPane);
  wrap.appendChild(handle);
  wrap.appendChild(rightPane);

  /* COLLAPSE / EXPAND */
  let isCollapsed = false;

  toggleBtn.addEventListener("click", () => {
    isCollapsed = !isCollapsed;
    if (isCollapsed) {
      rightPane.style.display = "none";
      handle.style.display = "none";
      toggleBtn.innerHTML = "&#9664;";
      toggleBtn.title = "Expand editor";
      leftPane.style.width = "100%";
      leftPane.style.maxWidth = "100%";
      wrap.style.height = "calc(100vh - 164px)";
    } else {
      rightPane.style.display = "flex";
      handle.style.display = "";
      toggleBtn.innerHTML = "&#9654;";
      toggleBtn.title = "Collapse editor to read question";
      leftPane.style.width = "44%";
      leftPane.style.maxWidth = "60%";
      wrap.style.height = "calc(100vh - 164px)";
    }
  });

  /* DRAG-TO-RESIZE */
  let dragging = false,
    startX = 0,
    startLeftW = 0;

  handle.addEventListener("mousedown", (e) => {
    if (isCollapsed) return;
    dragging = true;
    startX = e.clientX;
    startLeftW = leftPane.offsetWidth;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  });
  document.addEventListener("mousemove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    const totalW = wrap.offsetWidth;
    const pct = Math.min(65, Math.max(20, ((startLeftW + dx) / totalW) * 100));
    leftPane.style.width = pct + "%";
  });
  document.addEventListener("mouseup", () => {
    if (dragging) {
      dragging = false;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    }
  });

  return wrap;
}

/* ─────────────────────────────────────────────
   SHORT QUESTION → CARD STYLE
───────────────────────────────────────────── */
function createShortWritingQuestion(question, questionIndex) {
  injectWordEditorStyles();

  const card = document.createElement("div");
  card.className = "short-q-card";

  const label = document.createElement("div");
  label.className = "sq-label";
  label.innerHTML = `<strong>Question ${questionIndex + 1}:</strong> ${question.question}`;

  const ta = document.createElement("textarea");
  ta.placeholder = "Enter your answer here...";
  ta.rows = 5;

  if (Ansgiven[questionIndex]) {
    ta.value = Ansgiven[questionIndex];
  }

  ta.addEventListener("input", () => {
    saveAnswer(questionIndex, ta.value);
  });

  card.appendChild(label);
  card.appendChild(ta);
  return card;
}

/* ─────────────────────────────────────────────
   MAIN LOADER
───────────────────────────────────────────── */
function loadAllQuestions() {
  injectWordEditorStyles();

  const questionDiv = document.getElementById("questiondiv");
  questionDiv.innerHTML = "";

  // Build ordered list. reading_mcq expands: each sub-question = its own page.
  const shortQs = questions.filter(
    (q) =>
      q.type === "short" || (q.text_area !== undefined && q.type !== "long"),
  );
  const longQs = questions.filter((q) => q.type === "long");
  const otherQs = questions.filter(
    (q) => q.type !== "short" && q.type !== "long" && q.text_area === undefined,
  );

  const expandedOtherQs = [];
  otherQs.forEach((q) => {
    if (q.type === "reading_mcq" && q.questions && q.questions.length > 0) {
      const parentRealIdx = questions.indexOf(q);
      q.questions.forEach((subQ, subIdx) => {
        expandedOtherQs.push({
          _isRmcqSub: true,
          _rmcqParent: q,
          _subIdx: subIdx,
          _subTotal: q.questions.length,
          _realIdx: parentRealIdx,
          type: "reading_mcq_sub",
          passage_title: q.passage_title,
          passage: q.passage,
          instruction: q.instruction,
          subQuestion: subQ,
        });
      });
    } else {
      expandedOtherQs.push(q);
    }
  });

  orderedQuestions = [...shortQs, ...expandedOtherQs, ...longQs];

  orderedQuestions.forEach((q, pageIdx) => {
    const realIdx =
      q._realIdx !== undefined ? q._realIdx : questions.indexOf(q);
    if (q._realIdx === undefined) q._realIdx = realIdx;

    let el;
    if (q.type === "reading_mcq_sub") {
      el = createReadingMCQSub(q);
    } else if (q.type === "long" && q.text_area !== undefined) {
      el = createWordEditor(q, realIdx);
    } else if (q.text_area !== undefined) {
      el = createShortWritingQuestion(q, realIdx);
    } else {
      el = buildGenericQuestion(q, realIdx);
    }

    const pageDiv = document.createElement("div");
    const fullWidthTypes = [
      "reading_mcq",
      "reading_mcq_sub",
      "sentence_gap",
      "multi_extract",
    ];
    pageDiv.className =
      "single-question-page" +
      (fullWidthTypes.includes(q.type) ? " fullwidth-page" : "");
    pageDiv.dataset.pageIndex = pageIdx;
    pageDiv.style.display = "none";
    pageDiv.appendChild(el);
    questionDiv.appendChild(pageDiv);
  });

  /* TOP COUNTER BAR */
  const topBar = document.createElement("div");
  topBar.className = "nav-top-bar";
  topBar.id = "nav-top-bar";

  /* CENTER: counter + grid icon */
  const centerWrap = document.createElement("div");
  centerWrap.style.cssText =
    "display:flex;align-items:center;gap:10px;justify-content:center;";
  const counter = document.createElement("div");
  counter.className = "question-counter";
  counter.id = "question-counter";
  centerWrap.appendChild(counter);
  const gridBtn = document.createElement("button");
  gridBtn.className = "nav-grid-btn";
  gridBtn.id = "nav-grid-btn";
  gridBtn.title = "Progress Summary";
  gridBtn.innerHTML = `<svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="2" y="2" width="6" height="6" rx="1" fill="currentColor"/>
    <rect x="12" y="2" width="6" height="6" rx="1" fill="currentColor"/>
    <rect x="2" y="12" width="6" height="6" rx="1" fill="currentColor"/>
    <rect x="12" y="12" width="6" height="6" rx="1" fill="currentColor"/>
  </svg>`;
  gridBtn.onclick = () => showProgressGrid();
  centerWrap.appendChild(gridBtn);
  topBar.appendChild(centerWrap);

  const headerEl = document.querySelector("header.header");
  if (headerEl && headerEl.parentNode) {
    headerEl.parentNode.insertBefore(topBar, headerEl.nextSibling);
  } else {
    document.body.insertBefore(topBar, document.body.firstChild);
  }

  /* BOTTOM NAV BAR */
  const navBar = document.createElement("div");
  navBar.className = "nav-bottom-bar";
  navBar.id = "nav-bottom-bar";

  const backBtn = document.createElement("button");
  backBtn.className = "nav-btn-back";
  backBtn.id = "nav-back-btn";
  backBtn.innerHTML = '<span class="arrow">&#9664;</span> Back';
  backBtn.onclick = () => navigateTo(currentQuestionIndex - 1);

  const centerBlock = document.createElement("div");
  centerBlock.className = "nav-center-block";
  // spacer — intentionally empty

  const flagBlock = document.createElement("div");
  flagBlock.className = "nav-flag-block";

  const flagBtn = document.createElement("button");
  flagBtn.className = "nav-flag-btn";
  flagBtn.id = "nav-flag-btn";
  flagBtn.innerHTML = `
    <svg width="18" height="20" viewBox="0 0 14 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M1 1v14M1 1h8l-2 4 2 4H1" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
    Flag
  `;
  window._flagged = window._flagged || [];
  let flagged = window._flagged;
  flagBtn.onclick = () => {
    const idx = currentQuestionIndex;
    if (flagged[idx]) {
      flagged[idx] = false;
      flagBtn.classList.remove("flagged");
      flagBtn.querySelector("svg path").style.fill = "none";
    } else {
      flagged[idx] = true;
      flagBtn.classList.add("flagged");
    }
    updateProgressGrid();
  };
  flagBlock.appendChild(flagBtn);

  const nextBtn = document.createElement("button");
  nextBtn.className = "nav-btn-next";
  nextBtn.id = "nav-next-btn";
  nextBtn.innerHTML = 'Next <span class="arrow">&#9654;</span>';
  nextBtn.onclick = () => navigateTo(currentQuestionIndex + 1);

  const submitBtn = document.createElement("button");
  submitBtn.className = "nav-btn-submit";
  submitBtn.id = "nav-submit-btn";
  submitBtn.innerHTML = "Submit &#10003;";
  submitBtn.onclick = submitAllAnswers;

  navBar.appendChild(backBtn);
  navBar.appendChild(centerBlock);
  navBar.appendChild(flagBlock);
  navBar.appendChild(nextBtn);
  navBar.appendChild(submitBtn);

  document.body.appendChild(navBar);

  navigateTo(0);

  /* Restore saved zoom level */
  try {
    const savedZoom = parseInt(localStorage.getItem("wts_zoom")) || 100;
    if (savedZoom !== 100) applyZoom(savedZoom);
  } catch (e) {}
}

/* ─────────────────────────────────────────────
   NAVIGATE
───────────────────────────────────────────── */
function navigateTo(index) {
  const total = orderedQuestions.length;
  if (index < 0 || index >= total) return;

  const pages = document.querySelectorAll(".single-question-page");
  pages.forEach((p) => (p.style.display = "none"));
  pages[index].style.display = "flex";

  currentQuestionIndex = index;

  const counter = document.getElementById("question-counter");
  if (counter) counter.textContent = `Question ${index + 1} of ${total}`;

  const backBtn = document.getElementById("nav-back-btn");
  const nextBtn = document.getElementById("nav-next-btn");
  const submitBtn = document.getElementById("nav-submit-btn");

  if (backBtn) backBtn.style.visibility = index === 0 ? "hidden" : "visible";
  if (nextBtn) nextBtn.style.display = index === total - 1 ? "none" : "flex";
  if (submitBtn)
    submitBtn.style.display = index === total - 1 ? "flex" : "none";

  const questionDiv = document.getElementById("questiondiv");
  if (questionDiv)
    questionDiv.scrollIntoView({ behavior: "smooth", block: "start" });

  /* sync flag button state */
  const flagBtnEl = document.getElementById("nav-flag-btn");
  if (flagBtnEl) {
    if (window._flagged && window._flagged[index]) {
      flagBtnEl.classList.add("flagged");
    } else {
      flagBtnEl.classList.remove("flagged");
    }
  }

  updateProgressGrid();
}

/* ─────────────────────────────────────────────
   FALLBACK for other question types
───────────────────────────────────────────── */
function buildGenericQuestion(question, index) {
  // New question types
  if (question.type === "reading_mcq") return createReadingMCQ(question, index);
  if (question.type === "inline_dropdown")
    return createInlineDropdown(question, index);
  if (question.type === "sentence_gap")
    return createSentenceGap(question, index);
  if (question.type === "multi_extract")
    return createMultiExtract(question, index);

  // Legacy types
  const container = document.createElement("div");
  container.style.cssText =
    "margin-bottom:30px;padding:20px;border:1px solid #ddd;border-radius:8px;background:#fff;font-size:1.6rem;width:100%;max-width:1200px;";
  const qText = document.createElement("div");
  if (Array.isArray(question.question)) {
    const prefix = document.createElement("strong");
    prefix.textContent = `Question ${index + 1}: `;
    qText.appendChild(prefix);
    const span = document.createElement("span");
    renderQuestionText(question.question, span);
    qText.appendChild(span);
  } else {
    qText.innerHTML = `<strong>Question ${index + 1}:</strong> ${question.question}`;
  }
  container.appendChild(qText);
  if (question.type === "table" && question.table) {
    container.appendChild(createTableQuestion(question, index));
  } else if (question.input) {
    container.appendChild(createInputQuestion(question, index));
  } else if (question.options && Array.isArray(question.options)) {
    container.appendChild(createRadioQuestion(question, index));
  }
  return container;
}

/* ─────────────────────────────────────────────
   ORIGINAL helpers kept intact
───────────────────────────────────────────── */
function createTextAreaQuestion(question, questionIndex) {
  return createShortWritingQuestion(question, questionIndex);
}

function createTableQuestion(question, questionIndex) {
  const tableContainer = document.createElement("div");
  tableContainer.style.marginTop = "20px";
  const table = document.createElement("table");
  table.style.border = "2px solid #D6B65B";
  table.style.borderCollapse = "collapse";
  table.style.width = "100%";
  const headerRow = document.createElement("tr");
  question.table.columns.forEach((col) => {
    const th = document.createElement("th");
    th.textContent = col;
    th.style.cssText =
      "border:1px solid #D6B65B;padding:10px;background:#f0f0f0;font-size:20px;text-align:center;";
    headerRow.appendChild(th);
  });
  table.appendChild(headerRow);
  question.table.rows.forEach((row, rowIndex) => {
    const tr = document.createElement("tr");
    row.forEach((cellValue, colIndex) => {
      const td = document.createElement("td");
      td.style.cssText =
        "border:1px solid #D6B65B;padding:10px;font-size:18px;text-align:center;";
      if (cellValue && cellValue.trim() !== "") {
        td.innerHTML = `<span style="font-size:18px;">${cellValue}</span>`;
      } else {
        const input = document.createElement("input");
        input.type = "text";
        input.style.cssText =
          "width:100%;text-align:center;font-size:18px;border:none;background:#f9f9f9;";
        if (Ansgiven[questionIndex]?.[rowIndex]?.[colIndex])
          input.value = Ansgiven[questionIndex][rowIndex][colIndex];
        input.oninput = (e) => {
          if (!Ansgiven[questionIndex]) Ansgiven[questionIndex] = [];
          if (!Ansgiven[questionIndex][rowIndex])
            Ansgiven[questionIndex][rowIndex] = [];
          Ansgiven[questionIndex][rowIndex][colIndex] = e.target.value;
          saveToLocalStorage("Ansgiven", Ansgiven);
        };
        td.appendChild(input);
      }
      tr.appendChild(td);
    });
    table.appendChild(tr);
  });
  tableContainer.appendChild(table);
  return tableContainer;
}

function createInputQuestion(question, questionIndex) {
  const inputContainer = document.createElement("div");
  inputContainer.style.cssText =
    "margin-top:20px;display:flex;gap:10px;align-items:center;";
  const answers = Ansgiven[questionIndex] || [];
  question.input.forEach((field, idx) => {
    if (field.operand !== "") answers[idx] = field.operand;
  });
  Ansgiven[questionIndex] = answers;
  saveAnswer(questionIndex, answers);
  question.input.forEach((field, fieldIndex) => {
    if (field.operand !== "") {
      const fi = document.createElement("input");
      fi.type = "text";
      fi.value = field.operand;
      fi.disabled = true;
      fi.style.cssText =
        "width:50px;height:50px;font-size:24px;text-align:center;border:none;";
      inputContainer.appendChild(fi);
    } else {
      const fi = document.createElement("input");
      fi.type = "text";
      fi.style.cssText =
        "width:70px;height:50px;font-size:24px;text-align:center;border:2px solid #D6B65B;border-radius:4px;";
      fi.oninput = (e) => {
        const a = Ansgiven[questionIndex] || [];
        a[fieldIndex] = e.target.value;
        saveAnswer(questionIndex, a);
      };
      inputContainer.appendChild(fi);
    }
  });
  return inputContainer;
}

function createRadioQuestion(question, questionIndex) {
  const optionsContainer = document.createElement("div");
  const hasImageOptions = question.options?.some((opt) => opt.image) || false;
  optionsContainer.style.cssText = hasImageOptions
    ? "display:grid;grid-template-columns:repeat(2,1fr);gap:1rem;"
    : "display:flex;flex-direction:column;gap:10px;";
  question.options.forEach((option, optIndex) => {
    optionsContainer.appendChild(
      createOptionElement(option, questionIndex, optIndex),
    );
  });
  return optionsContainer;
}

function createOptionElement(option, questionIndex, optionIndex) {
  const w = document.createElement("div");
  w.style.cssText =
    "position:relative;display:flex;align-items:center;gap:10px;cursor:pointer;";
  const radio = document.createElement("input");
  radio.type = "radio";
  radio.name = `question${questionIndex}`;
  radio.value = optionIndex;
  radio.style.marginRight = "10px";
  if (option.image) {
    const img = document.createElement("img");
    img.src = option.image;
    img.alt = "Option";
    img.style.cssText = "height:150px;border-radius:12px;cursor:pointer;";
    if (option.sound) img.onmouseover = () => playOptionSound(option.sound);
    w.appendChild(radio);
    w.appendChild(img);
  } else {
    const sp = document.createElement("span");
    sp.innerHTML = option.text;
    sp.style.flex = "1";
    w.appendChild(radio);
    w.appendChild(sp);
  }
  w.addEventListener("click", () => {
    radio.checked = true;
    saveAnswer(questionIndex, optionIndex);
  });
  return w;
}

/* ─────────────────────────────────────────────
   OPTION HELPERS — image or text detection
───────────────────────────────────────────── */

function renderQuestionText(questionParts, questionElement) {
  questionElement.innerHTML = "";
  questionParts.forEach((part) => {
    if (typeof part === "string") {
      const tempDiv = document.createElement("div");
      tempDiv.innerHTML = part;
      if (part.includes("<") && part.includes(">")) {
        while (tempDiv.firstChild) {
          questionElement.appendChild(tempDiv.firstChild);
        }
      } else {
        questionElement.appendChild(document.createTextNode(part));
      }
    } else if (part.fraction) {
      const { whole, numerator, denominator } = part.fraction;
      const span = document.createElement("span");
      span.className = "mixed-fraction";
      if (whole !== undefined && whole !== "") {
        span.innerHTML = `<span class="whole">${whole}</span><span class="fraction"><span class="numerator">${numerator}</span><span class="denominator">${denominator}</span></span>`;
      } else {
        span.innerHTML = `<span class="fraction"><span class="numerator">${numerator}</span><span class="denominator">${denominator}</span></span>`;
      }
      questionElement.appendChild(span);
    }
  });
}

function formatTextPartsForDisplay(textParts) {
  if (!Array.isArray(textParts)) return textParts;
  return textParts
    .map(function (part) {
      if (typeof part === "string") {
        return part;
      } else if (part.fraction) {
        const { whole, numerator, denominator } = part.fraction;
        let wholeHtml =
          whole !== undefined && whole !== ""
            ? `<span class="whole-part">${whole}</span>`
            : "";
        return `<span class="display-fraction">${wholeHtml}<span class="fraction-part"><span class="numerator">${numerator}</span><span class="denominator">${denominator}</span></span></span>`;
      }
      return "";
    })
    .join("");
}

function isImageOption(opt) {
  if (typeof opt !== "string") return false;
  return /\.(png|jpg|jpeg|gif|svg|webp)(\?.*)?$/i.test(opt.trim());
}

function buildOptionContent(opt) {
  if (isImageOption(opt)) {
    const img = document.createElement("img");
    img.src = opt.trim();
    img.alt = "Option";
    img.className = "rmcq-option-img";
    return img;
  }
  const span = document.createElement("span");
  if (Array.isArray(opt)) {
    renderQuestionText(opt, span);
  } else {
    span.innerHTML = opt;
  }
  return span;
}

/* ─────────────────────────────────────────────
   TYPE 1 — READING MCQ
   Left: scrollable passage | Right: radio MCQs
───────────────────────────────────────────── */
function createReadingMCQ(question, questionIndex) {
  injectWordEditorStyles();

  const totalSubQs = (question.questions || []).length;
  let currentSubQ = 0;

  const wrap = document.createElement("div");
  wrap.className = "rmcq-wrap";

  /* ── LEFT: passage (stays fixed) ── */
  const left = document.createElement("div");
  left.className = "rmcq-left";

  if (question.instruction) {
    const instr = document.createElement("div");
    instr.className = "rmcq-instruction";
    instr.textContent = question.instruction;
    left.appendChild(instr);
  }

  if (question.passage_title) {
    const title = document.createElement("div");
    title.className = "rmcq-passage-title";
    title.textContent = question.passage_title;
    left.appendChild(title);
  }

  const passage = document.createElement("div");
  passage.className = "rmcq-passage";
  if (Array.isArray(question.passage)) {
    renderQuestionText(question.passage, passage);
  } else {
    passage.innerHTML = question.passage || "";
  }
  left.appendChild(passage);

  /* ── RIGHT: one sub-question at a time ── */
  const right = document.createElement("div");
  right.className = "rmcq-right";
  right.style.cssText =
    "display:flex;flex-direction:column;height:100%;padding:0;";

  /* scrollable content area */
  const subContent = document.createElement("div");
  subContent.className = "rmcq-sub-content";

  /* sub-nav bar at bottom */
  const subNav = document.createElement("div");
  subNav.className = "rmcq-sub-nav";

  const subBackBtn = document.createElement("button");
  subBackBtn.className = "rmcq-sub-btn ghost";
  subBackBtn.innerHTML = "&#9664; Back";

  const subCounter = document.createElement("div");
  subCounter.className = "rmcq-sub-counter";

  const subNextBtn = document.createElement("button");
  subNextBtn.className = "rmcq-sub-btn";
  subNextBtn.innerHTML = "Next &#9654;";

  subNav.appendChild(subBackBtn);
  subNav.appendChild(subCounter);
  subNav.appendChild(subNextBtn);

  right.appendChild(subContent);
  right.appendChild(subNav);

  /* ── Render a single sub-question ── */
  function renderSubQ(idx) {
    subContent.innerHTML = "";
    const qItem = question.questions[idx];
    const savedAnswers = Ansgiven[questionIndex] || {};

    const block = document.createElement("div");
    block.className = "rmcq-question-block";
    block.style.margin = "0";

    const qText = document.createElement("div");
    qText.className = "rmcq-q-text";
    qText.textContent = qItem.question;
    block.appendChild(qText);

    qItem.options.forEach((optText, optIdx) => {
      const opt = document.createElement("div");
      opt.className = "rmcq-option";
      if (isImageOption(optText)) opt.classList.add("rmcq-option-image");
      if (savedAnswers[idx] === optIdx) opt.classList.add("selected");

      const radio = document.createElement("div");
      radio.className = "rmcq-radio";

      opt.appendChild(radio);
      opt.appendChild(buildOptionContent(optText));

      opt.addEventListener("click", () => {
        block
          .querySelectorAll(".rmcq-option")
          .forEach((o) => o.classList.remove("selected"));
        opt.classList.add("selected");
        const ans = Ansgiven[questionIndex] || {};
        ans[idx] = optIdx;
        saveAnswer(questionIndex, ans);
        updateProgressGrid();
      });

      block.appendChild(opt);
    });

    subContent.appendChild(block);

    /* update counter and buttons */
    subCounter.textContent = `Question ${idx + 1} of ${totalSubQs}`;
    subBackBtn.disabled = idx === 0;
    subNextBtn.disabled = idx === totalSubQs - 1;
    subNextBtn.innerHTML =
      idx === totalSubQs - 1 ? "Done &#10003;" : "Next &#9654;";
  }

  subBackBtn.addEventListener("click", () => {
    if (currentSubQ > 0) {
      currentSubQ--;
      renderSubQ(currentSubQ);
    }
  });

  subNextBtn.addEventListener("click", () => {
    if (currentSubQ < totalSubQs - 1) {
      currentSubQ++;
      renderSubQ(currentSubQ);
    }
  });

  renderSubQ(0);

  /* ── TOGGLE BUTTON (collapse/expand left pane) ── */
  left.style.position = "relative";
  const toggleBtn_rmcqSub = document.createElement("button");
  toggleBtn_rmcqSub.className = "word-toggle-btn";
  toggleBtn_rmcqSub.type = "button";
  toggleBtn_rmcqSub.title = "Expand reading pane";
  toggleBtn_rmcqSub.innerHTML = "&#9654;";
  left.appendChild(toggleBtn_rmcqSub);

  let collapsed_rmcqSub = false;
  toggleBtn_rmcqSub.addEventListener("click", () => {
    collapsed_rmcqSub = !collapsed_rmcqSub;
    if (collapsed_rmcqSub) {
      right.style.display = "none";
      toggleBtn_rmcqSub.innerHTML = "&#9664;";
      toggleBtn_rmcqSub.title = "Show reading pane";
      left.style.width = "100%";
      left.style.maxWidth = "100%";
      left.style.borderRight = "none";
      left.classList.add("expanded-pane");
    } else {
      right.style.display = "";
      toggleBtn_rmcqSub.innerHTML = "&#9654;";
      toggleBtn_rmcqSub.title = "Expand reading pane";
      left.style.width = "";
      left.style.maxWidth = "";
      left.style.borderRight = "";
      left.classList.remove("expanded-pane");
    }
  });

  wrap.appendChild(left);
  wrap.appendChild(right);
  return wrap;
}

/* ─────────────────────────────────────────────
   READING MCQ SUB-PAGE
   Same passage left, single question right.
   Main Back/Next handles navigation.
───────────────────────────────────────────── */
function createReadingMCQSub(q) {
  injectWordEditorStyles();
  const realIdx = q._realIdx;
  const subIdx = q._subIdx;
  const subTotal = q._subTotal;
  const qItem = q.subQuestion;

  const wrap = document.createElement("div");
  wrap.className = "rmcq-wrap";

  const left = document.createElement("div");
  left.className = "rmcq-left";
  if (q.instruction) {
    const instr = document.createElement("div");
    instr.className = "rmcq-instruction";
    instr.textContent = q.instruction;
    left.appendChild(instr);
  }
  if (q.passage_title) {
    const title = document.createElement("div");
    title.className = "rmcq-passage-title";
    title.textContent = q.passage_title;
    left.appendChild(title);
  }
  const passage = document.createElement("div");
  passage.className = "rmcq-passage";
  if (Array.isArray(q.passage)) {
    renderQuestionText(q.passage, passage);
  } else {
    passage.innerHTML = q.passage || "";
  }
  left.appendChild(passage);

  const right = document.createElement("div");
  right.className = "rmcq-right";

  const block = document.createElement("div");
  block.className = "rmcq-question-block";

  // const badge = document.createElement("div");
  // badge.style.cssText =
  //   "font-family:Inter,sans-serif;font-size:1.05rem;font-weight:700;color:#1a3a6b;margin-bottom:10px;letter-spacing:0.05em;text-transform:uppercase;";
  // badge.textContent = `Question ${subIdx + 1} of ${subTotal}`;
  // block.appendChild(badge);

  const qText = document.createElement("div");
  qText.className = "rmcq-q-text";
  if (Array.isArray(qItem.question)) {
    renderQuestionText(qItem.question, qText);
  } else {
    qText.textContent = qItem.question;
  }
  block.appendChild(qText);

  const savedAnswers = Ansgiven[realIdx] || {};

  qItem.options.forEach((optText, optIdx) => {
    const opt = document.createElement("div");
    opt.className = "rmcq-option";
    if (isImageOption(optText)) opt.classList.add("rmcq-option-image");
    if (savedAnswers[subIdx] === optIdx) opt.classList.add("selected");
    const radio = document.createElement("div");
    radio.className = "rmcq-radio";
    opt.appendChild(radio);
    opt.appendChild(buildOptionContent(optText));
    opt.addEventListener("click", () => {
      block
        .querySelectorAll(".rmcq-option")
        .forEach((o) => o.classList.remove("selected"));
      opt.classList.add("selected");
      const ans = Ansgiven[realIdx] || {};
      ans[subIdx] = optIdx;
      saveAnswer(realIdx, ans);
      updateProgressGrid();
    });
    block.appendChild(opt);
  });

  right.appendChild(block);

  /* ── TOGGLE BUTTON: collapse/expand passage pane ── */
  left.style.position = "relative";
  const toggleBtn_sub = document.createElement("button");
  toggleBtn_sub.className = "word-toggle-btn";
  toggleBtn_sub.type = "button";
  toggleBtn_sub.title = "Expand passage";
  toggleBtn_sub.innerHTML = "&#9654;";
  left.appendChild(toggleBtn_sub);

  let collapsed_sub = false;
  toggleBtn_sub.addEventListener("click", () => {
    collapsed_sub = !collapsed_sub;
    if (collapsed_sub) {
      right.style.display = "none";
      toggleBtn_sub.innerHTML = "&#9664;";
      toggleBtn_sub.title = "Show question";
      left.style.width = "100%";
      left.style.maxWidth = "100%";
      left.style.borderRight = "none";
      left.classList.add("expanded-pane");
    } else {
      right.style.display = "";
      toggleBtn_sub.innerHTML = "&#9654;";
      toggleBtn_sub.title = "Expand passage";
      left.style.width = "";
      left.style.maxWidth = "";
      left.style.borderRight = "";
      left.classList.remove("expanded-pane");
    }
  });

  wrap.appendChild(left);
  wrap.appendChild(right);
  return wrap;
}

/* ─────────────────────────────────────────────
   TYPE 2 — INLINE DROPDOWN (cloze)
   Paragraph with embedded <select> dropdowns
───────────────────────────────────────────── */
function createInlineDropdown(question, questionIndex) {
  injectWordEditorStyles();

  const wrap = document.createElement("div");
  wrap.className = "idrop-wrap";

  if (question.title) {
    const title = document.createElement("div");
    title.className = "idrop-title";
    title.textContent = question.title;
    wrap.appendChild(title);
  }

  if (question.instruction) {
    const instr = document.createElement("div");
    instr.className = "idrop-instruction";
    instr.textContent = question.instruction;
    wrap.appendChild(instr);
  }

  const body = document.createElement("div");
  body.className = "idrop-body";

  const savedAnswers = Ansgiven[questionIndex] || {};
  let blankIndex = 0;

  (question.segments || []).forEach((seg) => {
    if (!seg.blank) {
      const span = document.createElement("span");
      span.innerHTML = seg.text || "";
      body.appendChild(span);
    } else {
      const bIdx = blankIndex++;
      const sel = document.createElement("select");
      sel.className = "idrop-select";

      const placeholder = document.createElement("option");
      placeholder.value = "";
      placeholder.textContent = "▼";
      placeholder.disabled = true;
      placeholder.selected = savedAnswers[bIdx] === undefined;
      sel.appendChild(placeholder);

      (seg.options || []).forEach((opt, oIdx) => {
        const o = document.createElement("option");
        o.value = oIdx;
        o.textContent = opt;
        if (savedAnswers[bIdx] === oIdx) o.selected = true;
        sel.appendChild(o);
      });

      if (savedAnswers[bIdx] !== undefined) sel.classList.add("answered");

      sel.addEventListener("change", () => {
        const ans = Ansgiven[questionIndex] || {};
        ans[bIdx] = parseInt(sel.value);
        saveAnswer(questionIndex, ans);
        sel.classList.add("answered");
      });

      body.appendChild(sel);
    }
  });

  wrap.appendChild(body);
  return wrap;
}

/* ─────────────────────────────────────────────
   TYPE 3 — SENTENCE GAP
   Left: passage with (A)…(F) gaps
   Right: sentence chips + gap slots (click-click)
───────────────────────────────────────────── */
function createSentenceGap(question, questionIndex) {
  injectWordEditorStyles();

  const wrap = document.createElement("div");
  wrap.className = "sgap-wrap";

  /* ── LEFT: passage ── */
  const left = document.createElement("div");
  left.className = "sgap-left";

  if (question.instruction) {
    const instr = document.createElement("div");
    instr.className = "sgap-instruction";
    instr.innerHTML = question.instruction;
    left.appendChild(instr);
  }

  if (question.passage_title) {
    const title = document.createElement("div");
    title.className = "sgap-passage-title";
    title.textContent = question.passage_title;
    left.appendChild(title);
  }

  const passage = document.createElement("div");
  passage.className = "sgap-passage";
  if (Array.isArray(question.passage)) {
    renderQuestionText(question.passage, passage);
  } else {
    passage.innerHTML = question.passage || "";
  }
  left.appendChild(passage);

  /* ── RIGHT: sentences + gap table ── */
  const right = document.createElement("div");
  right.className = "sgap-right";

  if (question.right_instruction) {
    const ri = document.createElement("div");
    ri.className = "sgap-right-instruction";
    ri.textContent = question.right_instruction;
    right.appendChild(ri);
  }

  const savedAnswers = Ansgiven[questionIndex] || {};
  // savedAnswers: { gapIndex: sentenceIndex }
  // reverse map: sentenceIndex -> gapIndex
  const usedSentences = {};
  Object.entries(savedAnswers).forEach(([gIdx, sIdx]) => {
    if (sIdx !== null && sIdx !== undefined)
      usedSentences[sIdx] = parseInt(gIdx);
  });

  let selectedSentenceIdx = null;
  const chipEls = [];
  const slotEls = [];

  /* Sentence pool */
  const pool = document.createElement("div");
  pool.className = "sgap-sentences-pool";

  (question.sentences || []).forEach((sent, sIdx) => {
    const chip = document.createElement("div");
    chip.className = "sgap-sentence-chip";
    chip.textContent = sent;
    chip.dataset.sIdx = sIdx;

    if (usedSentences[sIdx] !== undefined) chip.classList.add("used");

    chip.addEventListener("click", () => {
      if (chip.classList.contains("used")) return;
      // Deselect all
      chipEls.forEach((c) => c.classList.remove("selected"));
      slotEls.forEach((s) => s.classList.remove("active-slot"));
      if (selectedSentenceIdx === sIdx) {
        selectedSentenceIdx = null;
        return;
      }
      selectedSentenceIdx = sIdx;
      chip.classList.add("selected");
    });

    chipEls.push(chip);
    pool.appendChild(chip);
  });

  right.appendChild(pool);

  /* Gap table */
  const gapTable = document.createElement("div");
  gapTable.className = "sgap-gaps-table";

  (question.gaps || []).forEach((gapLabel, gIdx) => {
    const row = document.createElement("div");
    row.className = "sgap-gap-row";

    const label = document.createElement("div");
    label.className = "sgap-gap-label";
    label.textContent = "Gap " + gapLabel;

    const slot = document.createElement("div");
    slot.className = "sgap-gap-slot";
    slot.dataset.gIdx = gIdx;

    const savedSIdx = savedAnswers[gIdx];
    if (savedSIdx !== undefined && savedSIdx !== null) {
      slot.textContent = question.sentences[savedSIdx] || "";
      slot.classList.add("filled");
    } else {
      slot.textContent = "";
    }

    const clearBtn = document.createElement("button");
    clearBtn.className = "sgap-clear-btn";
    clearBtn.textContent = "✕";
    clearBtn.title = "Clear this gap";
    clearBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const prevSIdx = savedAnswers[gIdx];
      if (prevSIdx !== undefined && prevSIdx !== null) {
        chipEls[prevSIdx].classList.remove("used");
        delete usedSentences[prevSIdx];
      }
      delete savedAnswers[gIdx];
      slot.textContent = "";
      slot.classList.remove("filled", "active-slot");
      saveAnswer(questionIndex, { ...savedAnswers });
    });

    slot.addEventListener("click", () => {
      if (selectedSentenceIdx !== null) {
        // Place selected sentence into this gap
        const prevSIdx = savedAnswers[gIdx];
        if (prevSIdx !== undefined && prevSIdx !== null) {
          chipEls[prevSIdx].classList.remove("used");
          delete usedSentences[prevSIdx];
        }
        savedAnswers[gIdx] = selectedSentenceIdx;
        usedSentences[selectedSentenceIdx] = gIdx;
        slot.textContent = question.sentences[selectedSentenceIdx];
        slot.classList.add("filled");
        slot.classList.remove("active-slot");
        chipEls[selectedSentenceIdx].classList.add("used");
        chipEls[selectedSentenceIdx].classList.remove("selected");
        selectedSentenceIdx = null;
        slotEls.forEach((s) => s.classList.remove("active-slot"));
        saveAnswer(questionIndex, { ...savedAnswers });
      } else {
        // Highlight slot as active target
        slotEls.forEach((s) => s.classList.remove("active-slot"));
        slot.classList.add("active-slot");
      }
    });

    slotEls.push(slot);
    row.appendChild(label);
    row.appendChild(slot);
    row.appendChild(clearBtn);
    gapTable.appendChild(row);
  });

  right.appendChild(gapTable);
  /* ── TOGGLE BUTTON ── */
  left.style.position = "relative";
  const toggleBtn_sgap = document.createElement("button");
  toggleBtn_sgap.className = "word-toggle-btn";
  toggleBtn_sgap.type = "button";
  toggleBtn_sgap.title = "Expand reading pane";
  toggleBtn_sgap.innerHTML = "&#9654;";
  left.appendChild(toggleBtn_sgap);

  let collapsed_sgap = false;
  toggleBtn_sgap.addEventListener("click", () => {
    collapsed_sgap = !collapsed_sgap;
    if (collapsed_sgap) {
      right.style.display = "none";
      toggleBtn_sgap.innerHTML = "&#9664;";
      toggleBtn_sgap.title = "Show questions";
      left.style.width = "100%";
      left.style.maxWidth = "100%";
      left.style.borderRight = "none";
    } else {
      right.style.display = "";
      toggleBtn_sgap.innerHTML = "&#9654;";
      toggleBtn_sgap.title = "Expand reading pane";
      left.style.width = "";
      left.style.maxWidth = "";
      left.style.borderRight = "";
    }
  });

  wrap.appendChild(left);
  wrap.appendChild(right);
  return wrap;
}

/* ─────────────────────────────────────────────
   TYPE 4 — MULTI EXTRACT
   Left: tabbed extracts A/B/C/D
   Right: questions with dropdown (A/B/C/D)
───────────────────────────────────────────── */
function createMultiExtract(question, questionIndex) {
  injectWordEditorStyles();

  const wrap = document.createElement("div");
  wrap.className = "mext-wrap";

  /* ── LEFT: tabs + extract content ── */
  const left = document.createElement("div");
  left.className = "mext-left";

  const tabs = document.createElement("div");
  tabs.className = "mext-tabs";

  const contentArea = document.createElement("div");
  contentArea.className = "mext-extract-content";

  (question.extracts || []).forEach((ext, eIdx) => {
    const tab = document.createElement("div");
    tab.className = "mext-tab" + (eIdx === 0 ? " active" : "");
    tab.textContent = ext.label;
    tab.addEventListener("click", () => {
      tabs
        .querySelectorAll(".mext-tab")
        .forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      renderExtract(eIdx);
    });
    tabs.appendChild(tab);
  });

  function renderExtract(eIdx) {
    contentArea.innerHTML = "";
    const ext = question.extracts[eIdx];

    if (question.instruction) {
      const instr = document.createElement("div");
      instr.className = "mext-extract-instruction";
      instr.innerHTML = question.instruction;
      contentArea.appendChild(instr);
    }

    const lbl = document.createElement("div");
    lbl.className = "mext-extract-label";
    lbl.textContent = ext.label;
    contentArea.appendChild(lbl);

    const body = document.createElement("div");
    body.className = "mext-extract-body";
    body.innerHTML = ext.content || "";
    contentArea.appendChild(body);
  }

  renderExtract(0);

  left.appendChild(tabs);
  left.appendChild(contentArea);

  /* ── RIGHT: questions ── */
  const right = document.createElement("div");
  right.className = "mext-right";

  if (question.right_instruction) {
    const ri = document.createElement("div");
    ri.className = "mext-right-instruction";
    ri.textContent = question.right_instruction;
    right.appendChild(ri);
  }

  if (question.right_question_prefix) {
    const prefix = document.createElement("div");
    prefix.className = "mext-right-prefix";
    prefix.textContent = question.right_question_prefix;
    right.appendChild(prefix);
  }

  const savedAnswers = Ansgiven[questionIndex] || {};

  (question.questions || []).forEach((qItem, qIdx) => {
    const row = document.createElement("div");
    row.className = "mext-q-row";

    const qText = document.createElement("div");
    qText.className = "mext-q-text";
    qText.textContent = qItem.question;

    const sel = document.createElement("select");
    sel.className = "mext-select";

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "▼";
    placeholder.disabled = true;
    placeholder.selected = savedAnswers[qIdx] === undefined;
    sel.appendChild(placeholder);

    (qItem.options || []).forEach((opt, oIdx) => {
      const o = document.createElement("option");
      o.value = oIdx;
      o.textContent = opt;
      if (savedAnswers[qIdx] === oIdx) o.selected = true;
      sel.appendChild(o);
    });

    if (savedAnswers[qIdx] !== undefined) sel.classList.add("answered");

    sel.addEventListener("change", () => {
      const ans = Ansgiven[questionIndex] || {};
      ans[qIdx] = parseInt(sel.value);
      saveAnswer(questionIndex, ans);
      sel.classList.add("answered");
    });

    row.appendChild(qText);
    row.appendChild(sel);
    right.appendChild(row);
  });

  /* ── TOGGLE BUTTON ── */
  left.style.position = "relative";
  const toggleBtn_mext = document.createElement("button");
  toggleBtn_mext.className = "word-toggle-btn";
  toggleBtn_mext.type = "button";
  toggleBtn_mext.title = "Expand reading pane";
  toggleBtn_mext.innerHTML = "&#9654;";
  left.appendChild(toggleBtn_mext);

  let collapsed_mext = false;
  toggleBtn_mext.addEventListener("click", () => {
    collapsed_mext = !collapsed_mext;
    if (collapsed_mext) {
      right.style.display = "none";
      toggleBtn_mext.innerHTML = "&#9664;";
      toggleBtn_mext.title = "Show questions";
      left.style.width = "100%";
      left.style.maxWidth = "100%";
      left.style.borderRight = "none";
    } else {
      right.style.display = "";
      toggleBtn_mext.innerHTML = "&#9654;";
      toggleBtn_mext.title = "Expand reading pane";
      left.style.width = "";
      left.style.maxWidth = "";
      left.style.borderRight = "";
    }
  });

  wrap.appendChild(left);
  wrap.appendChild(right);
  return wrap;
}
function saveAnswer(questionIndex, answer) {
  Ansgiven[questionIndex] = answer;
  saveToLocalStorage("Ansgiven", Ansgiven);
}

/* ─────────────────────────────────────────────
   SUBMIT & REVIEW
───────────────────────────────────────────── */
/* ─────────────────────────────────────────────
   PROGRESS GRID — show/update
───────────────────────────────────────────── */
function updateProgressGrid() {
  const cells = document.querySelectorAll(".pgrid-cell");
  cells.forEach((cell, i) => {
    const q = orderedQuestions[i];
    if (!q) return;
    const realIdx = q._realIdx !== undefined ? q._realIdx : i;
    const isAnswered = isQuestionAnswered(realIdx, q);
    const isFlagged = window._flagged && window._flagged[i];
    const isCurrent = i === currentQuestionIndex;

    cell.classList.toggle("answered", isAnswered);
    cell.classList.toggle("flagged-cell", !!isFlagged);
    cell.classList.toggle("current", isCurrent);
  });

  /* update legend counts */
  const total = orderedQuestions.length;
  const answered = orderedQuestions.filter((q, i) =>
    isQuestionAnswered(q._realIdx !== undefined ? q._realIdx : i, q),
  ).length;
  const flaggedCnt = (window._flagged || []).filter(Boolean).length;

  const elAns = document.getElementById("pgrid-count-answered");
  const elNot = document.getElementById("pgrid-count-not");
  const elFlag = document.getElementById("pgrid-count-flagged");
  if (elAns) elAns.textContent = answered;
  if (elNot) elNot.textContent = total - answered;
  if (elFlag) elFlag.textContent = flaggedCnt;
}

function isQuestionAnswered(realIdx, q) {
  if (q && q.type === "reading_mcq_sub") {
    const ans = Ansgiven[realIdx];
    if (!ans || typeof ans !== "object") return false;
    return ans[q._subIdx] !== undefined && ans[q._subIdx] !== null;
  }
  const ans = Ansgiven[realIdx];
  if (ans === undefined || ans === null) return false;
  if (typeof ans === "string") return ans.trim() !== "";
  if (typeof ans === "object" && !Array.isArray(ans))
    return Object.keys(ans).length > 0;
  if (Array.isArray(ans))
    return ans.some((v) => v !== undefined && v !== null && v !== "");
  return false;
}

function showProgressGrid() {
  /* remove existing */
  const existing = document.getElementById("pgrid-backdrop");
  if (existing) {
    existing.remove();
    return;
  }

  const total = orderedQuestions.length;
  const answered = orderedQuestions.filter((q, i) =>
    isQuestionAnswered(q._realIdx !== undefined ? q._realIdx : i, q),
  ).length;
  const flaggedCnt = (window._flagged || []).filter(Boolean).length;

  /* backdrop */
  const backdrop = document.createElement("div");
  backdrop.className = "pgrid-backdrop";
  backdrop.id = "pgrid-backdrop";
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) backdrop.remove();
  });

  /* modal */
  const modal = document.createElement("div");
  modal.className = "pgrid-modal";

  /* header */
  const header = document.createElement("div");
  header.className = "pgrid-header";
  const headerTitle = document.createElement("span");
  headerTitle.textContent = "Progress Summary";
  const closeBtn = document.createElement("button");
  closeBtn.className = "pgrid-close";
  closeBtn.innerHTML = "&#10005;";
  closeBtn.onclick = () => backdrop.remove();
  header.appendChild(headerTitle);
  header.appendChild(closeBtn);

  /* legend / filter bar */
  const legend = document.createElement("div");
  legend.className = "pgrid-legend";

  let activeFilter = "all";

  function makeFilter(label, cls, countId, countVal, filterKey) {
    const item = document.createElement("div");
    item.className =
      "pgrid-legend-item" + (filterKey === "all" ? " active" : "");
    item.dataset.filter = filterKey;

    const dot = document.createElement("div");
    dot.className = "pgrid-legend-dot " + cls;
    dot.textContent = cls === "showall" ? "■" : "";

    const countEl = document.createElement("span");
    countEl.className = "pgrid-legend-count";
    countEl.id = countId;
    countEl.textContent = countVal;

    const lbl = document.createElement("span");
    lbl.textContent = label;

    item.appendChild(dot);
    item.appendChild(countEl);
    item.appendChild(lbl);

    item.addEventListener("click", () => {
      activeFilter = filterKey;
      legend
        .querySelectorAll(".pgrid-legend-item")
        .forEach((el) => el.classList.remove("active"));
      item.classList.add("active");
      applyFilter(filterKey);
    });

    return item;
  }

  legend.appendChild(
    makeFilter("Show all", "showall", "pgrid-count-all", total, "all"),
  );
  legend.appendChild(
    makeFilter(
      "Answered",
      "answered",
      "pgrid-count-answered",
      answered,
      "answered",
    ),
  );
  legend.appendChild(
    makeFilter(
      "Not answered",
      "unanswered",
      "pgrid-count-not",
      total - answered,
      "not",
    ),
  );
  legend.appendChild(
    makeFilter(
      "Flagged",
      "flagged",
      "pgrid-count-flagged",
      flaggedCnt,
      "flagged",
    ),
  );

  /* grid */
  const grid = document.createElement("div");
  grid.className = "pgrid-grid";

  orderedQuestions.forEach((q, i) => {
    const realIdx = q._realIdx !== undefined ? q._realIdx : i;
    const isAnswered = isQuestionAnswered(realIdx, q);
    const isFlagged = window._flagged && window._flagged[i];
    const isCurrent = i === currentQuestionIndex;

    const cell = document.createElement("div");
    cell.className = "pgrid-cell";
    cell.dataset.qIndex = i;
    cell.textContent = i + 1;

    if (isAnswered) cell.classList.add("answered");
    if (isFlagged) cell.classList.add("flagged-cell");
    if (isCurrent) cell.classList.add("current");

    cell.addEventListener("click", () => {
      backdrop.remove();
      navigateTo(i);
    });

    grid.appendChild(cell);
  });

  function applyFilter(filter) {
    grid.querySelectorAll(".pgrid-cell").forEach((cell, i) => {
      const q = orderedQuestions[i];
      if (!q) return;
      const realIdx = q._realIdx !== undefined ? q._realIdx : i;
      const isAnswered = isQuestionAnswered(realIdx, q);
      const isFlagged = window._flagged && window._flagged[i];

      let show = true;
      if (filter === "answered") show = isAnswered;
      if (filter === "not") show = !isAnswered;
      if (filter === "flagged") show = !!isFlagged;

      cell.classList.toggle("hidden-cell", !show);
    });
  }

  modal.appendChild(header);
  modal.appendChild(legend);
  modal.appendChild(grid);
  backdrop.appendChild(modal);
  document.body.appendChild(backdrop);
}
/* ─────────────────────────────────────────────
   ZOOM PANEL
───────────────────────────────────────────── */
let currentZoom = 100;

function applyZoom(pct) {
  currentZoom = pct;
  // Set a CSS custom property on :root so all rem-based sizes scale
  // This avoids transform:scale() which clips content and breaks scrolling
  const base = pct / 100; // 1 = 100%, 1.5 = 150%, etc.
  document.documentElement.style.setProperty("--zoom", base);

  // Apply font-size scaling to the question content area only
  const qDiv = document.getElementById("questiondiv");
  if (qDiv) {
    qDiv.style.fontSize = base + "rem";
    // Remove any old transform
    qDiv.style.transform = "";
    qDiv.style.transformOrigin = "";
    qDiv.style.marginBottom = "";
  }

  // Also scale the split-pane text areas
  const scalableEls = document.querySelectorAll(
    ".rmcq-passage, .rmcq-q-text, .rmcq-option, .rmcq-instruction, .rmcq-passage-title," +
      ".sgap-passage, .sgap-instruction, .sgap-sentence-chip, .sgap-gap-slot," +
      ".mext-extract-body, .mext-q-text, .idrop-body," +
      ".word-content-area, .word-prompt-pane .q-text",
  );
  scalableEls.forEach((el) => {
    el.style.fontSize = base + "rem";
  });

  // Allow body to scroll when zoomed in
  if (pct > 100) {
    document.body.style.overflow = "auto";
    document.documentElement.style.overflow = "auto";
  } else {
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
  }

  // Update active state on panel options
  document.querySelectorAll(".zoom-panel-option").forEach((btn) => {
    btn.classList.toggle("active", parseInt(btn.dataset.zoom) === pct);
  });
  // Save preference
  try {
    localStorage.setItem("wts_zoom", pct);
  } catch (e) {}
}

function showZoomPanel() {
  // Toggle: if panel exists, remove it
  const existing = document.getElementById("zoom-panel");
  if (existing) {
    existing.remove();
    return;
  }

  const panel = document.createElement("div");
  panel.className = "zoom-panel";
  panel.id = "zoom-panel";

  [100, 125, 150, 200].forEach((pct) => {
    const btn = document.createElement("button");
    btn.className = "zoom-panel-option";
    btn.dataset.zoom = pct;
    btn.textContent = pct + "%";
    if (pct === currentZoom) btn.classList.add("active");
    btn.addEventListener("click", () => {
      applyZoom(pct);
      panel.remove();
    });
    panel.appendChild(btn);
  });

  document.body.appendChild(panel);

  // Close when clicking outside
  setTimeout(() => {
    document.addEventListener("click", function closePanel(e) {
      if (
        !panel.contains(e.target) &&
        e.target.id !== "nav-zoom-btn" &&
        !e.target.closest("#nav-zoom-btn")
      ) {
        panel.remove();
        document.removeEventListener("click", closePanel);
      }
    });
  }, 10);
}

/* ─────────────────────────────────────────────
   CALCULATE SCORE
   Returns { correct, total } across all scoreable questions
───────────────────────────────────────────── */
function calculateScore() {
  let correct = 0;
  let total = 0;

  questions.forEach((q, index) => {
    if (q.type === "reading_mcq") {
      // Each sub-question is scoreable
      const userAns = Ansgiven[index] || {};
      (q.questions || []).forEach((subQ, subIdx) => {
        total++;
        if (userAns[subIdx] !== undefined && userAns[subIdx] === subQ.answer)
          correct++;
      });
    } else if (q.type === "inline_dropdown") {
      // Each blank is scoreable
      const userAns = Ansgiven[index] || {};
      let blankIdx = 0;
      (q.segments || []).forEach((seg) => {
        if (seg.blank) {
          total++;
          if (
            userAns[blankIdx] !== undefined &&
            userAns[blankIdx] === seg.answer
          )
            correct++;
          blankIdx++;
        }
      });
    } else if (q.type === "sentence_gap") {
      // Each gap is scoreable
      const userAns = Ansgiven[index] || {};
      (q.gaps || []).forEach((gap, gIdx) => {
        total++;
        if (userAns[gIdx] !== undefined && userAns[gIdx] === q.answer[gIdx])
          correct++;
      });
    } else if (q.type === "multi_extract") {
      // Each question is scoreable
      const userAns = Ansgiven[index] || {};
      (q.questions || []).forEach((qItem, qIdx) => {
        total++;
        if (userAns[qIdx] !== undefined && userAns[qIdx] === qItem.answer)
          correct++;
      });
    }
    // long/short writing: not auto-scored
  });

  return { correct, total };
}
function submitAllAnswers() {
  try {
    if (timerId) {
      clearInterval(timerId);
      const td = document.getElementById("timer");
      if (td) td.remove();
    }
    if (!questions || !Array.isArray(questions) || questions.length === 0)
      throw new Error("No questions available");
    if (!Ansgiven) Ansgiven = [];

    const sound1 = new Audio("./assests/sounds/submit.mp3");
    sound1.onerror = () => {};
    sound1.play().catch(() => {});

    if (!topicName) topicName = "default_topic";

    // Calculate and save score
    try {
      const scoreData = calculateScore();
      saveToLocalStorage(topicName + "_score_correct", scoreData.correct);
      saveToLocalStorage(topicName + "_score_total", scoreData.total);
      saveToLocalStorage(
        topicName + "_score_label",
        scoreData.correct + " / " + scoreData.total,
      );
    } catch (e) {}

    try {
      saveToLocalStorage(topicName + "_completed", "true");
    } catch (e) {}

    const home =
      "<a href='./graph.html'><b class='btn btn-success next-btn-progress'>Click here to View Report</b></a><br>";
    try {
      saveToLocalStorage(topicName + "_results_content", home);
    } catch (e) {}

    let questionContent = generateQuestionReview();
    try {
      saveToLocalStorage(topicName + "_question_content", questionContent);
    } catch (e) {}

    const qd = document.getElementById("questiondiv");
    if (qd) qd.style.display = "none";

    try {
      confetti({ particleCount: 200, spread: 70, origin: { y: 0.6 } });
    } catch (e) {}
    try {
      const s = new Audio("./assests/sounds/well-done.mp3");
      s.play().catch(() => {});
    } catch (e) {}

    window.location.href = "./graph.html";
  } catch (error) {
    console.error("Error in submitAllAnswers:", error);
    alert("There was an error submitting your answers. Please try again.");
  }
}

function generateQuestionReview() {
  try {
    let questionContent = "";
    const itemsPerPage = 3;
    for (let i = 0; i < questions.length; i += itemsPerPage) {
      const pageIndex = Math.floor(i / itemsPerPage);
      const display = pageIndex === 0 ? "block" : "none";
      let pageDiv = `<div class="question-page" style="display:${display};padding:20px;">`;

      for (let j = 0; j < itemsPerPage && i + j < questions.length; j++) {
        pageDiv += generateQuestionReviewItem(questions[i + j], i + j);
      }

      pageDiv += "</div>";
      questionContent += pageDiv;
    }
    return questionContent;
  } catch (e) {
    return "<div>Error generating question review</div>";
  }
}

function generateQuestionReviewItem(question, index) {
  try {
    const ques =
      question.question ||
      question.passage_title ||
      question.title ||
      "Question not available";
    const qNum = `<strong style="font-size:1.1rem;">Q.${index + 1}</strong>`;
    const cardStyle =
      "padding:18px;border:1px solid #ddd;border-radius:10px;margin-bottom:24px;background:#fff;font-family:'Inter',sans-serif;font-size:1rem;line-height:1.6;";
    const correctColor = "#1a7a3a";
    const wrongColor = "#c0392b";
    const neutralColor = "#555";

    /* ── TABLE ── */
    if (question.type === "table" && question.table) {
      const userAns = Ansgiven[index] || [];
      const smeAns = question.answer || [];
      const baseRows = question.table.rows;
      let userTable = `<table style="width:100%;border-collapse:collapse;border:1px solid #ccc;margin-top:10px;"><tr>${question.table.columns.map((c) => `<th style="border:1px solid #ccc;padding:8px;background:#f5f5f5;">${c}</th>`).join("")}</tr>`;
      baseRows.forEach((row, rIndex) => {
        userTable += "<tr>";
        row.forEach((orig, cIndex) => {
          let val = orig && orig.trim() !== "" ? orig : "";
          if (userAns?.[rIndex]?.[cIndex]) val = userAns[rIndex][cIndex];
          userTable += `<td style="border:1px solid #ccc;padding:8px;text-align:center;">${val.trim() === "" ? "<span style='color:red'>__</span>" : val}</td>`;
        });
        userTable += "</tr>";
      });
      userTable += "</table>";
      return `<div style="${cardStyle}">${qNum}: ${ques}<br><br><strong>Your Answer:</strong><br>${userTable}</div>`;
    }

    /* ── LONG / SHORT WRITING ── */
    if (question.text_area !== undefined) {
      const rawAnswer = Ansgiven[index] || "";
      const tmp = document.createElement("div");
      tmp.innerHTML = rawAnswer;
      const isEmpty = (tmp.textContent || tmp.innerText || "").trim() === "";
      const userAnswer = isEmpty
        ? "<span style='color:gray;font-style:italic;'>Not Answered</span>"
        : rawAnswer;
      return `<div style="${cardStyle}">
        ${qNum}: <span style="font-size:0.95rem;">${ques}</span>
        <br><br>
        <strong>Your Answer:</strong>
        <div style="padding:12px 14px;background:#f9f9f9;border-left:4px solid #C9A84C;border-radius:4px;margin-top:8px;font-family:'Merriweather',Georgia,serif;font-size:0.95rem;line-height:1.8;">${userAnswer}</div>
      </div>`;
    }

    /* ── READING MCQ SUB ── */
    if (question.type === "reading_mcq_sub") {
      const userAns = Ansgiven[question._realIdx] || {};
      const subIdx = question._subIdx;
      const qItem = question.subQuestion;
      const userChoice = userAns[subIdx];
      const correct = qItem.answer;
      const notAnswered = userChoice === undefined || userChoice === null;
      let html = `<div style="${cardStyle}">`;
      html += `<div style="font-weight:700;color:#1a3a6b;margin-bottom:6px;font-size:0.9rem;">${question.passage_title || ""} — Q${subIdx + 1} of ${question._subTotal}</div>`;
      if (question.passage) {
        html += `<div style="margin-bottom:10px;font-size:0.9rem;color:#444;background:#f9f9f9;padding:10px;border-radius:4px;border:1px solid #eee;">${question.passage}</div>`;
      }
      html += `<div style="font-weight:600;margin-bottom:10px;color:#111;font-size:0.95rem;">${Array.isArray(qItem.question) ? formatTextPartsForDisplay(qItem.question) : qItem.question || ""}</div>`;

      const correctOpt = qItem.options[correct];
      let correctContent = isImageOption(correctOpt)
        ? `<img src="${correctOpt.trim()}" style="max-height:60px; max-width: 100%; border-radius: 4px; vertical-align: middle; margin-left: 5px;">`
        : Array.isArray(correctOpt)
          ? formatTextPartsForDisplay(correctOpt)
          : correctOpt;
      html += `<div style="padding:6px 10px;border-radius:4px;background:#e8f5e9;color:${correctColor};font-weight:700;margin-bottom:4px;display:flex;align-items:center;"><span>✓ </span><span style="margin-left:4px;">${correctContent}</span> <span style="margin-left:8px;font-size:0.8em;color:#555;">(Correct Answer)</span></div>`;

      if (!notAnswered && userChoice !== correct) {
        const userOpt = qItem.options[userChoice];
        let userContent = isImageOption(userOpt)
          ? `<img src="${userOpt.trim()}" style="max-height:60px; max-width: 100%; border-radius: 4px; vertical-align: middle; margin-left: 5px;">`
          : Array.isArray(userOpt)
            ? formatTextPartsForDisplay(userOpt)
            : userOpt;
        html += `<div style="padding:6px 10px;border-radius:4px;background:#fdecea;color:${wrongColor};font-weight:700;margin-bottom:4px;display:flex;align-items:center;"><span>✗ </span><span style="margin-left:4px;">${userContent}</span> <span style="margin-left:8px;font-size:0.8em;color:#555;">(Your Answer)</span></div>`;
      } else if (notAnswered) {
        html += `<div style="color:${neutralColor};font-style:italic;font-size:0.85rem;margin-top:4px;">Not answered</div>`;
      }
      html += `</div>`;
      return html;
    }

    /* ── READING MCQ ── */
    if (question.type === "reading_mcq") {
      const userAns = Ansgiven[index] || {};
      let html = `<div style="${cardStyle}">`;
      html += `<div style="font-weight:700;color:#1a3a6b;margin-bottom:10px;font-size:1rem;">Reading Comprehension — ${question.passage_title || ""}</div>`;
      if (question.passage) {
        html += `<div style="margin-bottom:15px;font-size:0.95rem;color:#333;background:#fdfdfd;padding:12px;border-radius:6px;border:1px solid #eee;">${question.passage}</div>`;
      }
      (question.questions || []).forEach((qItem, qIdx) => {
        const userChoice = userAns[qIdx];
        const correct = qItem.answer;
        const isCorrect = userChoice === correct;
        const notAnswered = userChoice === undefined || userChoice === null;
        html += `<div style="margin-bottom:14px;padding:12px;border-radius:6px;background:#f8f9fb;border:1px solid #e0e0e0;">`;
        if (qItem.question) {
          html += `<div style="font-weight:600;margin-bottom:8px;color:#111;">${Array.isArray(qItem.question) ? formatTextPartsForDisplay(qItem.question) : qItem.question}</div>`;
        }

        const correctOpt = qItem.options[correct];
        let correctContent = isImageOption(correctOpt)
          ? `<img src="${correctOpt.trim()}" style="max-height:60px; max-width: 100%; border-radius: 4px; vertical-align: middle; margin-left: 5px;">`
          : Array.isArray(correctOpt)
            ? formatTextPartsForDisplay(correctOpt)
            : correctOpt;
        html += `<div style="padding:6px 10px;border-radius:4px;background:#e8f5e9;color:${correctColor};font-weight:700;margin-bottom:4px;display:flex;align-items:center;"><span>✓ </span><span style="margin-left:4px;">${correctContent}</span> <span style="margin-left:8px;font-size:0.8em;color:#555;">(Correct Answer)</span></div>`;

        if (!notAnswered && userChoice !== correct) {
          const userOpt = qItem.options[userChoice];
          let userContent = isImageOption(userOpt)
            ? `<img src="${userOpt.trim()}" style="max-height:60px; max-width: 100%; border-radius: 4px; vertical-align: middle; margin-left: 5px;">`
            : Array.isArray(userOpt)
              ? formatTextPartsForDisplay(userOpt)
              : userOpt;
          html += `<div style="padding:6px 10px;border-radius:4px;background:#fdecea;color:${wrongColor};font-weight:700;margin-bottom:4px;display:flex;align-items:center;"><span>✗ </span><span style="margin-left:4px;">${userContent}</span> <span style="margin-left:8px;font-size:0.8em;color:#555;">(Your Answer)</span></div>`;
        } else if (notAnswered) {
          html += `<div style="color:${neutralColor};font-style:italic;font-size:0.85rem;margin-top:4px;">Not answered</div>`;
        }
        html += `</div>`;
      });
      html += `</div>`;
      return html;
    }

    /* ── INLINE DROPDOWN ── */
    if (question.type === "inline_dropdown") {
      const userAns = Ansgiven[index] || {};
      let blankIdx = 0;
      let correctCount = 0;
      let totalBlanks = 0;
      // Build annotated passage
      let passageHtml = "";
      (question.segments || []).forEach((seg) => {
        if (!seg.blank) {
          passageHtml += seg.text || "";
        } else {
          const bIdx = blankIdx++;
          totalBlanks++;
          const userChoice = userAns[bIdx];
          const correct = seg.answer;
          const isCorrect = userChoice === correct;
          const notAnswered = userChoice === undefined || userChoice === null;
          const chosenText = notAnswered ? "—" : seg.options[userChoice] || "—";
          const correctText = seg.options[correct] || "";
          if (!notAnswered && isCorrect) correctCount++;
          let color = notAnswered
            ? neutralColor
            : isCorrect
              ? correctColor
              : wrongColor;
          let border = notAnswered
            ? "#aaa"
            : isCorrect
              ? correctColor
              : wrongColor;
          let prefix = notAnswered ? "" : isCorrect ? "✓" : "✗";
          passageHtml += `<span style="display:inline-block;border-bottom:2px solid ${border};padding:1px 6px;margin:0 2px;color:${color};font-weight:700;font-size:0.9em;" title="Correct: ${correctText}">${prefix} ${chosenText}</span>`;
          if (!isCorrect && !notAnswered) {
            passageHtml += `<span style="color:${correctColor};font-size:0.8em;font-style:italic;">(${correctText})</span>`;
          }
        }
      });
      return `<div style="${cardStyle}">
        <div style="font-weight:700;color:#1a3a6b;margin-bottom:10px;font-size:1rem;">Inline Dropdown — ${question.title || ""}</div>
        <div style="font-family:'Merriweather',Georgia,serif;font-size:0.95rem;line-height:2.2;color:#222;">${passageHtml}</div>
        <div style="margin-top:12px;font-size:0.85rem;color:${neutralColor};">Score: ${correctCount} / ${totalBlanks} correct</div>
      </div>`;
    }

    /* ── SENTENCE GAP ── */
    if (question.type === "sentence_gap") {
      const userAns = Ansgiven[index] || {};
      let correctCount = 0;
      let html = `<div style="${cardStyle}">`;
      html += `<div style="font-weight:700;color:#1a3a6b;margin-bottom:10px;font-size:1rem;">Sentence Gap — ${question.passage_title || ""}</div>`;
      html += `<table style="width:100%;border-collapse:collapse;margin-top:8px;">`;
      html += `<tr style="background:#f0f4f8;"><th style="padding:8px 12px;text-align:left;border:1px solid #ddd;font-size:0.85rem;">Gap</th><th style="padding:8px 12px;text-align:left;border:1px solid #ddd;font-size:0.85rem;">Your Answer</th><th style="padding:8px 12px;text-align:left;border:1px solid #ddd;font-size:0.85rem;">Correct Answer</th></tr>`;
      (question.gaps || []).forEach((gapLabel, gIdx) => {
        const correctSIdx = question.answer[gIdx];
        const userSIdx = userAns[gIdx];
        const correctText = question.sentences[correctSIdx] || "";
        const userText =
          userSIdx !== undefined && userSIdx !== null
            ? question.sentences[userSIdx] || ""
            : "";
        const notAnswered = userSIdx === undefined || userSIdx === null;
        const isCorrect = !notAnswered && userSIdx === correctSIdx;
        if (isCorrect) correctCount++;
        const rowBg = notAnswered ? "#fff" : isCorrect ? "#e8f5e9" : "#fdecea";
        const userCol = notAnswered
          ? neutralColor
          : isCorrect
            ? correctColor
            : wrongColor;
        html += `<tr style="background:${rowBg};">
          <td style="padding:8px 12px;border:1px solid #ddd;font-weight:700;color:#1a3a6b;">Gap ${gapLabel}</td>
          <td style="padding:8px 12px;border:1px solid #ddd;color:${userCol};">${notAnswered ? "<em>Not answered</em>" : userText}</td>
          <td style="padding:8px 12px;border:1px solid #ddd;color:${correctColor};">${correctText}</td>
        </tr>`;
      });
      html += `</table>`;
      html += `<div style="margin-top:12px;font-size:0.85rem;color:${neutralColor};">Score: ${correctCount} / ${(question.gaps || []).length} correct</div>`;
      html += `</div>`;
      return html;
    }

    /* ── MULTI EXTRACT ── */
    if (question.type === "multi_extract") {
      const userAns = Ansgiven[index] || {};
      let correctCount = 0;
      let html = `<div style="${cardStyle}">`;
      html += `<div style="font-weight:700;color:#1a3a6b;margin-bottom:10px;font-size:1rem;">Multiple Extracts</div>`;
      html += `<table style="width:100%;border-collapse:collapse;margin-top:8px;">`;
      html += `<tr style="background:#f0f4f8;"><th style="padding:8px 12px;text-align:left;border:1px solid #ddd;font-size:0.85rem;">#</th><th style="padding:8px 12px;text-align:left;border:1px solid #ddd;font-size:0.85rem;">Question</th><th style="padding:8px 12px;text-align:center;border:1px solid #ddd;font-size:0.85rem;">Your Answer</th><th style="padding:8px 12px;text-align:center;border:1px solid #ddd;font-size:0.85rem;">Correct</th></tr>`;
      (question.questions || []).forEach((qItem, qIdx) => {
        const correctOIdx = qItem.answer;
        const userOIdx = userAns[qIdx];
        const correctText = qItem.options[correctOIdx] || "";
        const userText =
          userOIdx !== undefined && userOIdx !== null
            ? qItem.options[userOIdx] || ""
            : "";
        const notAnswered = userOIdx === undefined || userOIdx === null;
        const isCorrect = !notAnswered && userOIdx === correctOIdx;
        if (isCorrect) correctCount++;
        const rowBg = notAnswered ? "#fff" : isCorrect ? "#e8f5e9" : "#fdecea";
        const userCol = notAnswered
          ? neutralColor
          : isCorrect
            ? correctColor
            : wrongColor;
        html += `<tr style="background:${rowBg};">
          <td style="padding:8px 12px;border:1px solid #ddd;font-weight:700;color:#555;">${qIdx + 1}</td>
          <td style="padding:8px 12px;border:1px solid #ddd;color:#222;font-size:0.88rem;">${qItem.question}</td>
          <td style="padding:8px 12px;border:1px solid #ddd;text-align:center;font-weight:700;color:${userCol};">${notAnswered ? "—" : userText}</td>
          <td style="padding:8px 12px;border:1px solid #ddd;text-align:center;font-weight:700;color:${correctColor};">${correctText}</td>
        </tr>`;
      });
      html += `</table>`;
      html += `<div style="margin-top:12px;font-size:0.85rem;color:${neutralColor};">Score: ${correctCount} / ${(question.questions || []).length} correct</div>`;
      html += `</div>`;
      return html;
    }

    /* ── LEGACY INPUT ── */
    if (question.input && Array.isArray(question.answer)) {
      const userAnswers = Ansgiven[index] || [];
      const formatted = question.input.map((field, idx) => {
        let val = field.operand !== "" ? field.operand : userAnswers[idx] || "";
        return String(val) === String(question.answer[idx])
          ? val
          : `<span style="color:red">${val || "__"}</span>`;
      });
      return `<div style="${cardStyle}">${qNum}: ${ques}<br>Correct: ${question.answer.join(", ")}<br>Your Answer: ${formatted.join(", ")}</div>`;
    }

    /* ── LEGACY RADIO MCQ ── */
    const ans = question.options?.[question.answer];
    const given =
      Ansgiven[index] !== undefined
        ? question.options?.[Ansgiven[index]]
        : null;
    let correctHtml = ans?.image
      ? `<img src="${ans.image}" style="width:60px;height:60px;">`
      : ans?.text || ans || "";
    let givenHtml = !given
      ? `<span style="color:${wrongColor}">Not Answered</span>`
      : given.image
        ? `<img src="${given.image}" style="width:60px;height:60px;border:${Ansgiven[index] === question.answer ? "none" : "2px solid red"};">`
        : `<span style="color:${Ansgiven[index] === question.answer ? correctColor : wrongColor}">${given.text || given}</span>`;
    return `<div style="${cardStyle}">${qNum}: ${ques}<br>Correct: ${correctHtml}<br>Your Answer: ${givenHtml}</div>`;
  } catch (e) {
    return `<div style="padding:10px;color:red;">Error generating review for question ${index + 1}</div>`;
  }
}
function showPage(pageNumber) {
  var pages = document.getElementsByClassName("question-page");
  for (var i = 0; i < pages.length; i++) pages[i].style.display = "none";
  pages[pageNumber].style.display = "block";
}

function playOptionSound(soundPath) {
  const sound = new Audio(soundPath);
  sound.play();
}

function getOptionLabel(option) {
  return typeof option === "string" ? option : option.text || "";
}

function startTimer() {
  // timeLeft is already set at top: let timeLeft = 50 * 60;

  // ── CREATE TIMER UI ──
  const topBar = document.getElementById("nav-top-bar");
  if (!topBar) return;

  const timerWrapper = document.createElement("div");
  timerWrapper.id = "timer-wrapper";
  timerWrapper.style.cssText = `
    position: absolute;
    left: 16px;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    align-items: center;
    gap: 8px;
  `;

  const timerIcon = document.createElement("span");
  timerIcon.textContent = "⏱";
  timerIcon.style.fontSize = "22px";

  const timerDisplay = document.createElement("div");
  timerDisplay.id = "timer-display";
  timerDisplay.style.cssText = `
    font-family: 'Inter', sans-serif;
    font-size: clamp(14px, 2vw, 22px);
    font-weight: 700;
    color: #1a3a6b;
    letter-spacing: 0.05em;
    min-width: 70px;
  `;

  const hideBtn = document.createElement("button");
  hideBtn.id = "timer-hide-btn";
  hideBtn.textContent = "Hide";
  hideBtn.style.cssText = `
    font-family: 'Inter', sans-serif;
    font-size: 13px;
    font-weight: 600;
    color: #1a3a6b;
    background: rgba(26,58,107,0.1);
    border: 1px solid #b0c4de;
    border-radius: 10px;
    padding: 2px 8px;
    cursor: pointer;
    line-height: 1.4;
  `;

  let timerHidden = false;
  hideBtn.onclick = () => {
    timerHidden = !timerHidden;
    timerDisplay.style.visibility = timerHidden ? "hidden" : "visible";
    timerIcon.style.visibility = timerHidden ? "hidden" : "visible";
    hideBtn.textContent = timerHidden ? "Show" : "Hide";
  };

  /* ZOOM BUTTON — sits before the timer, inside the timer wrapper */
  const zoomBtn = document.createElement("button");
  zoomBtn.id = "nav-zoom-btn";
  zoomBtn.title = "Zoom";
  zoomBtn.style.cssText = `
    background: transparent;
    border: 2px solid #1a3a6b;
    border-radius: 10px;
    cursor: pointer;
    color: #1a3a6b;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 4px;
    width: 38px;
    height: 38px;
    transition: background 0.12s;
    flex-shrink: 0;
  `;
  zoomBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="22" height="22">
    <circle cx="10" cy="10" r="7" stroke="currentColor" stroke-width="2.2"/>
    <line x1="15.5" y1="15.5" x2="21" y2="21" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
    <line x1="10" y1="7" x2="10" y2="13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <line x1="7" y1="10" x2="13" y2="10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
  </svg>`;
  zoomBtn.onmouseover = () => {
    zoomBtn.style.background = "rgba(26,58,107,0.1)";
  };
  zoomBtn.onmouseout = () => {
    zoomBtn.style.background = "transparent";
  };
  zoomBtn.onclick = () => showZoomPanel();

  timerWrapper.appendChild(zoomBtn);
  timerWrapper.appendChild(timerIcon);
  timerWrapper.appendChild(timerDisplay);
  timerWrapper.appendChild(hideBtn);
  topBar.style.position = "relative"; // needed for absolute child
  topBar.appendChild(timerWrapper);

  // ── INJECT ALERT OVERLAY STYLES ──
  if (!document.getElementById("timer-alert-styles")) {
    const s = document.createElement("style");
    s.id = "timer-alert-styles";
    s.textContent = `
      #timer-alert-banner {
        position: fixed;
        top: 56px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 99999;
        background: #fff3cd;
        border: 2px solid #f5a623;
        border-radius: 10px;
        padding: 12px 40px 12px 18px;
        display: flex;
        align-items: center;
        gap: 12px;
        box-shadow: 0 4px 18px rgba(0,0,0,0.15);
        font-family: 'Inter', sans-serif;
        font-size: clamp(0.85rem, 2vw, 1rem);
        font-weight: 600;
        color: #7a4800;
        animation: slideDown 0.35s ease;
        max-width: 90vw;
        position: relative;
      }
      #timer-alert-banner .alert-icon {
        font-size: 1.5rem;
        flex-shrink: 0;
        animation: pulse 1s infinite;
      }
      #timer-alert-banner .alert-close {
  position: absolute;
  top: 50%;                    /* 👈 vertically centered */
  right: 20px;
  transform: translateY(-50%); /* 👈 perfect vertical center */
  background: rgba(122,72,0,0.1);  /* 👈 subtle bg so it stands out */
  border: none;
  border-radius: 50%;          /* 👈 circle shape */
  width: 20px;                 /* 👈 fixed size */
  height: 20px;
  font-size: 0.75rem;
  cursor: pointer;
  color: #7a4800;
  font-weight: 900;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
#timer-alert-banner .alert-close:hover {
  background: rgba(122,72,0,0.25);
}
      @keyframes slideDown {
        from { opacity: 0; top: 40px; }
        to   { opacity: 1; top: 56px; }
      }
      @keyframes pulse {
        0%, 100% { transform: scale(1);   }
        50%       { transform: scale(1.2); }
      }

      /* Timer turns red when ≤ 2 min */
      #timer-display.danger {
        color: #c0392b !important;
        animation: blinkTimer 1s step-start infinite;
      }
      @keyframes blinkTimer {
        0%, 100% { opacity: 1; }
        50%       { opacity: 0.4; }
      }

      /* Expired state — soft orange, no blinking */
      #timer-display.expired {
        color: #e67e22 !important;
        animation: none !important;
      }
    `;
    document.head.appendChild(s);
  }

  // ── FORMAT HELPER ──
  function formatTime(secs) {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0) {
      return `${String(h).padStart(2, "0")} : ${String(m).padStart(2, "0")} : ${String(s).padStart(2, "0")}`;
    }
    return `${String(m).padStart(2, "0")} : ${String(s).padStart(2, "0")}`;
  }

  // ── ALERT BANNER ──
  function show2MinAlert() {
    if (document.getElementById("timer-alert-banner")) return; // already shown

    // Subtle sound attempt
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.8);
    } catch (e) {}

    const banner = document.createElement("div");
    banner.id = "timer-alert-banner";
    banner.style.position = "fixed"; // ensure inline too

    const icon = document.createElement("span");
    icon.className = "alert-icon";
    icon.textContent = "⚠️";

    const msg = document.createElement("span");
    msg.textContent = "2 minutes remaining — please start wrapping up!";

    const closeBtn = document.createElement("button");
    closeBtn.className = "alert-close";
    closeBtn.textContent = "✕";
    closeBtn.onclick = () => banner.remove();

    banner.appendChild(icon);
    banner.appendChild(msg);
    banner.appendChild(closeBtn);
    document.body.appendChild(banner);

    // Auto-dismiss after 8 seconds
    setTimeout(() => {
      if (banner.parentNode) banner.remove();
    }, 8000);
  }

  // ── EXPIRED BANNER ──
  function showExpiredBanner() {
    if (document.getElementById("timer-expired-banner")) return;

    const banner = document.createElement("div");
    banner.id = "timer-expired-banner";
    banner.style.cssText = `
      position: fixed;
      top: 56px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 99999;
      background: #fdecea;
      border: 2px solid #e74c3c;
      border-radius: 10px;
      padding: 12px 28px 12px 18px;
      display: flex;
      align-items: center;
      gap: 12px;
      box-shadow: 0 4px 18px rgba(0,0,0,0.15);
      font-family: 'Inter', sans-serif;
      font-size: clamp(0.85rem, 2vw, 1rem);
      font-weight: 600;
      color: #7b1c1c;
      max-width: 90vw;
    `;

    const icon = document.createElement("span");
    icon.style.cssText = "font-size:1.5rem;flex-shrink:0;";
    icon.textContent = "⏰";

    const msg = document.createElement("span");
    msg.textContent =
      "Time's up! You can still finish writing and submit when ready.";

    const closeBtn = document.createElement("button");
    closeBtn.style.cssText = `
      position: absolute; top: 6px; right: 10px;
      background: none; border: none; font-size: 1rem;
      cursor: pointer; color: #7b1c1c; font-weight: 900; line-height: 1;
    `;
    closeBtn.textContent = "✕";
    closeBtn.onclick = () => banner.remove();

    banner.appendChild(icon);
    banner.appendChild(msg);
    banner.appendChild(closeBtn);
    document.body.appendChild(banner);
  }

  // ── TICK ──
  let twoMinAlertShown = false;

  timerDisplay.textContent = formatTime(timeLeft);

  timerId = setInterval(() => {
    timeLeft--;

    if (timeLeft < 0) {
      // ── EXPIRED: stop ticking, show banner, keep writing enabled ──
      clearInterval(timerId);
      timerId = null;
      timerDisplay.textContent = "00 : 00";
      timerDisplay.classList.remove("danger");
      timerDisplay.classList.add("expired");
      showExpiredBanner();
      return;
    }

    timerDisplay.textContent = formatTime(timeLeft);

    // 2-minute warning
    if (!twoMinAlertShown && timeLeft === 120) {
      twoMinAlertShown = true;
      timerDisplay.classList.add("danger");
      show2MinAlert();
    }
  }, 1000);
}
