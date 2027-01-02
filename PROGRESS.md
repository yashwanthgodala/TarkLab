# TarkLab — Product Notebook & Progress Log

> **Live App:** [https://tarklab.vercel.app](https://tarklab.vercel.app)  
> A fast, dark-mode Python learning workspace where learners pick up Python and problem-solving through bite-sized puzzles right in the browser — zero installs, zero scary jargon, instant feedback.

---

## Plain-English Overview

TarkLab helps beginners actually *think* in Python instead of passively watching tutorials. Every lesson takes you through three short stages:

1. **1. Learn** — A plain-English concept, a runnable snippet, a **Key insight**, and **Common Mistakes**.
2. **2. Logic** — A quick edge-case / dry-run question that unlocks coding (plus an optional **Bonus Puzzle** for `+20 XP`).
3. **3. Code** — Real Python running right inside your browser (via WebAssembly in a background thread), checked automatically against visible + hidden tests with a plain-English **Why ~O(...) & Scale tip** card, optional **Hint Ladder**, and sub-second Socratic hints from **Tark AI**.

Everything saves directly in your browser's `localStorage` — your XP, daily streak, Streak Freeze, completed puzzles, saved passing code, and smart concept-only **My Watch-Outs** notes (exportable to Markdown).

---

## How TarkLab Works (Flow Diagram)

```text
  [ Homepage (/) ]
     |  Start Level 1 Free  /  Continue Lesson X
     v
  [ Lesson Workspace ]  (8 lazy-loaded JSON lessons)
     |
     +--> 1. Learn  (Concept + example.py + Key insight + Common Mistakes)
     |
     +--> 2. Logic  (Dry-run / edge-case quiz  +  Optional Bonus +20 XP)
     |          |  unlocks Stage 3
     v          v
     +--> 3. Code  (Q1 Required + Q2 Required + Optional Bonus +20 XP)
            |
            |---> [ CodeMirror 6 Editor ] (lazy-loaded dark Python editor)
            |            |  Run / Check Code (Ctrl+Enter)
            |            v
            |     [ Pyodide Web Worker ] (Python in browser, CDN-loaded)
            |            |  stdout / stderr + AST & timing metrics
            |            v
            |     [ Grader + Whitespace Hint + Complexity Card ]
            |            |
            |            +---> Pass? -> XP, Streak, Save solution, Unlock next lesson
            |            +---> Real bug? -> Smart theory note -> My Watch-Outs
            |            +---> Spacing/case typo? -> Friendly amber hint (not logged)
            |
            +---> [ Ask Tark AI ] -> /api/tutor -> Groq (5s timeout) -> Gemini fallback
            +---> [ Running Notes ] -> Search + 4-part cards + My Watch-Outs + .md export
            +---> [ Roadmap Modal ] -> Level 1 (1-8) | Level 2 (9-15) | Level 3 (16-22)
```

---

## Tech Stack

| Layer | Technology | Why It's Used |
| --- | --- | --- |
| Framework | **React 19 + Vite 8** | Fast dev server, tiny initial bundle, and automatic code-splitting |
| Styling | **Tailwind CSS v4** (CSS-only animations) | High-contrast dark slate UI with zero heavy animation libraries |
| Icons | **Lucide React** | Crisp, lightweight vector icons |
| Code Editor | **CodeMirror 6** (`@uiw/react-codemirror`, Python, One Dark) | Lazy-loaded (~158 kB gzip) so initial load stays instant |
| Python Runtime | **Pyodide v0.29.3** (jsDelivr CDN in a Web Worker) | Real Python in the browser; background thread prevents UI freezes and supports Stop/Reset |
| AI Tutor Backend | **Vercel Serverless Function** (`api/tutor.js`) | Keeps API keys server-side with zero extra SDK packages |
| AI Providers | **Groq** (`openai/gpt-oss-20b`) + **Gemini** (`gemini-3.5-flash-lite`) fallback | Sub-second Socratic hints with 5s timeout and automatic failover |
| State & Storage | **Browser `localStorage`** | Instant zero-login persistence for XP, streaks, solutions, and watch-outs |
| Hosting & CI | **GitHub + Vercel** | Auto-deploys on push to `main` |

---

## Standing Rule for Future Milestones

After every milestone where `npm run build` succeeds and **before** pushing to GitHub, **append** (never overwrite) a new dated entry at the bottom of this file containing:
- Date & Milestone number/title
- What changed (2–3 simple bullets a beginner can understand)
- New user-facing features
- Commit hash & live URL (`https://tarklab.vercel.app`)

---

## Completed Milestones

### 2026-12-27 — Milestone 1: Lightweight App Shell
- **What changed:**
  - Set up a minimal Vite + React + Tailwind CSS v4 project with only essential packages.
  - Added a pure-CSS charcoal/slate dark theme using system fonts so the page paints instantly.
  - Created clean folders (`src/components/`, `src/data/lessons/`, `src/workers/`) ready for lazy-loaded features.
- **New user-facing features:** Top navbar (`TarkLab`, streak badge, Running Notes button) and responsive split-screen workspace (lesson area + editor/terminal placeholders).
- **Commit:** `fad8839` · **Live:** [https://tarklab.vercel.app](https://tarklab.vercel.app)

### 2026-12-27 — Milestone 2: Lazy-Loaded Python Code Editor
- **What changed:**
  - Installed CodeMirror 6 with Python syntax highlighting and One Dark theme.
  - Split CodeMirror into its own lazy chunk using `React.lazy()` and `<Suspense>` so the initial shell stayed tiny (~74 kB gzip).
  - Connected editor text to React `useState` so edits are ready for Python execution.
- **New user-facing features:** Real dark-mode Python editor with line numbers, 4-space Tab indent, auto-closing brackets, loading skeleton, and Run button placeholder.
- **Commit:** `54bd9b7` · **Live:** [https://tarklab.vercel.app](https://tarklab.vercel.app)

### 2026-12-27 — Milestone 3: In-Browser Python via Pyodide Web Worker
- **What changed:**
  - Added `src/workers/pyodideWorker.js` to load Pyodide dynamically from jsDelivr CDN (zero WASM bundled in `dist/`).
  - Built `src/hooks/usePyodide.js` to warm up Python in the background and communicate safely via `postMessage` / `onmessage`.
  - Enabled killing and restarting the worker to stop infinite loops like `while True: pass`.
- **New user-facing features:** Working **Run** button (`Ctrl+Enter` / `Cmd+Enter`), live status pill (`Loading Python...` → `Python Ready` → `Running...`), crisp monospace output, red-tinted tracebacks, **Stop**, and **Clear** buttons.
- **Commit:** `27708a8` · **Live:** [https://tarklab.vercel.app](https://tarklab.vercel.app)

### 2026-12-27 — Milestone 4: 3-Stage Lesson Engine & Auto-Grading
- **What changed:**
  - Created 3 separate JSON lesson files (`01-variables`, `02-conditionals`, `03-loops`) loaded dynamically per lesson via `manifest.js`.
  - Upgraded `usePyodide.js` to return Promises so **Check Code** can await results cleanly.
  - Ran user code + Python assertions inside a fresh namespace dictionary so stale variables never cause false passes.
- **New user-facing features:** Lesson switcher (`1–3`) with checkmarks, gated tabs (`1. Learn` → `2. Logic` → `3. Code`), Stage 2 instant feedback, **Check Code** button, and saved completion state in `localStorage`.
- **Commit:** `4d11b3d` · **Live:** [https://tarklab.vercel.app](https://tarklab.vercel.app)

### 2026-12-27 — Milestone 4.5: Mastery Gating, Edge-Case Tests & Retention Loops
- **What changed:**
  - Added `src/hooks/useProgress.js` to store XP, daily streak, Streak Freeze, hint usage, and unlocks in `localStorage`.
  - Upgraded Lessons `01–03` with edge-case Stage 2 questions, visible + hidden tests, complexity badges, and 2-step Hint Ladders.
  - Added lightweight CSS-only keyframes for checkmark pulse and XP toast animations.
- **New user-facing features:** Sequential lesson locks, XP with zero-hint bonus (`+50 XP`), daily streak + Streak Freeze indicator, top mastery progress bar, collapsible Hint Ladder, and `"Unlock Next Lesson →"` teaser card.
- **Commit:** `8c6c84a` · **Live:** [https://tarklab.vercel.app](https://tarklab.vercel.app)

### 2026-12-27 — Milestone 5: Auto-Populating Running Notes Drawer
- **What changed:**
  - Built lazy-loaded `RunningNotesDrawer.jsx` that dynamically fetches `runningNote` data for completed lessons.
  - Saved each learner's exact passing Python code in `localStorage` (`tarklab_solutions`).
  - Implemented Markdown export using native `Blob` and `URL.createObjectURL` (zero extra libraries).
- **New user-facing features:** Slide-over **Running Notes** vault with badge count (`X/N`), instant search, 4-part cards (Definition, Syntax with Copy, Trap warning, collapsible Your Solution), locked note placeholders, and **Export as `.md`** (`tarklab-python-notes.md`).
- **Commit:** `f38086e` · **Live:** [https://tarklab.vercel.app](https://tarklab.vercel.app)

### 2026-12-27 — Milestone 6: Socratic AI Tutor (`Tark AI`)
- **What changed:**
  - Created Vercel Serverless Function `api/tutor.js` so API keys stay server-side via `process.env`.
  - Enforced a strict Socratic system prompt (no full solution spoilers, 3–4 concise sentences, 1 guiding hint/question).
  - Built lazy-loaded `TutorDrawer.jsx` wired to the **Ask Tark AI** button with automatic code + error attachment.
- **New user-facing features:** Right-side **Tark AI** chat drawer with starter chips (`"Why did this fail?"`, `"Give me a logic hint"`, `"Explain this concept simply"`), attached context badges, and clear error feedback.
- **Commit:** `26dd36d` · **Live:** [https://tarklab.vercel.app](https://tarklab.vercel.app)

### 2026-12-28 — AI Reliability & Speed Upgrades (Groq + Gemini Fallback)
- **What changed:**
  - Forwarded exact redacted HTTP errors from `api/tutor.js` instead of hiding them behind generic `502` responses (`acd2205`).
  - Updated Gemini model handling to active Flash models with automatic fallback (`0fc133b`).
  - Switched primary inference to **Groq** (`openai/gpt-oss-20b`, 5s `AbortController` timeout) with automatic fallback to `gemini-3.5-flash-lite` (`ddfa469`).
- **New user-facing features:** Sub-second Socratic tutor responses on Vercel Production with automatic failover if a provider is busy or rate-limited.
- **Commits:** `acd2205`, `0fc133b`, `ddfa469` · **Live:** [https://tarklab.vercel.app](https://tarklab.vercel.app)

### 2026-12-28 — Milestone 7: Expanded to 8 Core Python Lessons
- **What changed:**
  - Added 5 new lazy-loaded JSON lessons (`04-lists-indexing`, `05-functions-returns`, `06-dictionaries-hashmaps`, `07-strings-two-pointers`, `08-nested-loops-complexity`).
  - Registered all 8 lessons in `manifest.js` so progress bars, locks, and Running Notes automatically scaled to `X/8`.
  - Made the lesson switcher pill strip horizontally scrollable for smaller screens.
- **New user-facing features:** Full 8-lesson progression covering lists, helper functions, frequency maps, two pointers, and `O(n²) → O(n)` speedups.
- **Commit:** `6541ccc` · **Live:** [https://tarklab.vercel.app](https://tarklab.vercel.app)

### 2026-12-28 — Milestone 8: Complexity Consequence Feedback & Roadmap UI
- **What changed:**
  - Extended `pyodideWorker.js` with a Python `ast` + `time.perf_counter()` benchmark pass after passing core checks.
  - Added `optimizedLessons` / `suboptimalLessons` tracking in `useProgress.js` for optional efficiency bonuses.
  - Built lazy-loaded `RoadmapModal.jsx` and added benchmark inputs to Lessons `04–08`.
- **New user-facing features:** **Complexity & Consequence** card comparing `~O(...)` vs. target with real ms bars and growth multiplier, optional **`+25 Bonus XP`** optimization nudge, and **Roadmap** modal showing Lessons `1–22`.
- **Commit:** `96c4b35` · **Live:** [https://tarklab.vercel.app](https://tarklab.vercel.app)

### 2026-12-28 — Milestone 9: Clean State Reset, `Why` / `Scale tip`, Friendly Naming & Bonus Puzzles
- **What changed:**
  - Fixed lingering terminal output on lesson switch and cancelled in-flight worker runs inside `clearOutput()`.
  - Added plain-English `Why:` and `Scale tip:` lines to the complexity card and an inline SVG favicon in `index.html`.
  - Removed all `"interview"` / `"LeetCode"` wording across `src/` and added optional Stage 2 & Stage 3 **Bonus Puzzles (`+20 XP`)** to all 8 lessons (`5072286`, `9c38618`).
- **New user-facing features:** Stage 1 **Common Mistakes** box, clean reset on lesson change, clickable `+ Level 2 & 3` pill, **`Why ~O(...)`** + **`Scale tip`** lines, and optional **`+20 XP`** bonus puzzles.
- **Commits:** `5072286`, `9c38618` · **Live:** [https://tarklab.vercel.app](https://tarklab.vercel.app)

### 2026-12-28 — Milestone 10: Multi-Question Practice & Auto-Logged Struggle Notes (+ TDZ Hotfix)
- **What changed:**
  - Simplified headings to **Level 1 · Getting Started (1–8)**, **Level 2 · Smart Patterns (9–15)**, **Level 3 · Big Challenges (16–22)**, and Lesson 22 **Final Project**.
  - Added a second required coding challenge (`q2Challenge`) to all 8 lessons and tracked `passedQuestions` (`q1`, `q2`) in `useProgress.js`.
  - Logged learner struggles in `localStorage` (`tarklab_struggles`) and fixed a Temporal Dead Zone ordering bug in `LessonPanel.jsx` (`7f45455`).
- **New user-facing features:** **`Q1 · Required`**, **`Q2 · Required`**, and **`Bonus · Optional +20 XP`** tabs in Stage 3, plus **`My Watch-Outs`** inside Running Notes and `.md` exports.
- **Commits:** `da641f9`, `7f45455` (TDZ fix) · **Live:** [https://tarklab.vercel.app](https://tarklab.vercel.app)

### 2026-12-28 — Milestone 11: Smart Theory-Only Struggle Notes & Whitespace Hint
- **What changed:**
  - Created `src/utils/struggleClassifier.js` to filter formatting noise and map worthy errors/misses/hints to concise, reusable concept takeaways.
  - Updated `01-variables.json` `make_tag` assertion to include `got {_act!r}` for exact spacing/casing detection.
  - Scrubbed legacy noisy struggle entries on load and deduplicated notes per lesson.
- **New user-facing features:** Friendly amber hint when only spacing/casing is off (never logged as a struggle), and cleaner, concept-only **`My Watch-Outs`** notes.
- **Commit:** `bdb1abb` · **Live:** [https://tarklab.vercel.app](https://tarklab.vercel.app)

### 2026-12-29 — Milestone 12: Homepage, Gamified Dark UI, Mobile-Smart Flow & OG Banner
- **What changed:**
  - Built `HomePage.jsx` with zero-WASM instant first paint and returning-user progress CTA.
  - Refined the dark slate palette (`#0b0f14` / `#111720` / `#161e2a`), navbar active highlights, and added a mobile-only desktop-coding tip banner inside `3. Code`.
  - Generated a crisp `1200×630` edge-to-edge PNG banner (`public/og-image.png`, `216.2 KB`) and added full Open Graph + Twitter meta tags in `index.html`.
- **New user-facing features:** Full **Homepage** (Hero, Problem, Solution, code preview, **Share with a Friend**), clickable **TarkLab** logo returning home, mobile coding tip banner, and rich social share preview card.
- **Commit:** `418f132` · **Live:** [https://tarklab.vercel.app](https://tarklab.vercel.app)

### 2026-12-29 — Milestone 12.1: Live QA Polish & WhatsApp Share Preview Fixes
- **What changed:**
  - Fixed `390px` mobile horizontal clipping inside `WorkspacePanel.jsx` and `.cm-editor` (`min-w-0 max-w-full overflow-x-hidden`).
  - Formatted inline backticks in Running Notes `Trap:`, fixed `Copy` tooltip wording, added `id`/`name` to drawer inputs, added `inert`/visibility guards on closed drawers, disabled `Stop` on `Error`, and added `whitespace-nowrap` to inline code chips.
  - Saved and reloaded passing code per `Q1`, `Q2`, and `Bonus` from `tarklab_solutions` (`862dff7`), then strengthened OG tags and updated **Share with a Friend** to use `https://tarklab.vercel.app/?v=2` to bypass WhatsApp's preview cache (`58b7fe5`, `fcab9f6`).
- **New user-facing features:** Clean `390px` mobile workspace, polished `<code>` pills in Running Notes, accessible drawers, restored passing code on reload, and WhatsApp-ready share link preview.
- **Commits:** `862dff7`, `58b7fe5`, `fcab9f6` · **Live:** [https://tarklab.vercel.app](https://tarklab.vercel.app)

### 2027-01-02 — Milestone 13: Zero → Founder Customization & SVG Mission Strip
- **What changed:**
  - Added `src/utils/founderProfile.js` to save your Founder profile (`tarklab_founder`) and swap `{{name}}` and business nouns (`clothing`, `kitchen`, `saas`) cleanly across lessons.
  - Built pure inline SVG `FounderAvatar.jsx`, compact `MissionStrip.jsx` with 3 Energy Shields, and lazy-loaded `FounderSetupModal.jsx` (+4.26 kB gzip initial overhead, modal 2.50 kB gzip lazy).
  - Added modular `mission` story lines to Lessons `01–08` and connected `Run` / `Check Code` outcomes (`idle`, `running`, `hit`, `advance`, `turbo`) with pure CSS keyframes.
- **New user-facing features:** Customizable 2D Founder avatar (name, business backdrop, skin tone, hair, outfit, accessory, Randomize), compact navbar avatar badge, live **Mission Strip** with 3 Energy Shields (whitespace typos never crack a shield!), and business-tailored mission reactions.
- **Commit:** `"Milestone 13: Add Zero-to-Founder customization and SVG Mission Strip"` · **Live:** [https://tarklab.vercel.app](https://tarklab.vercel.app)
