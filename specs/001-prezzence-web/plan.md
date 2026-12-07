# Implementation Plan: Prezzence Web App

**Branch**: `001-prezzence-web` | **Date**: 2026-12-07 | **Spec**: [spec.md](./spec.md)

## Technical Context
- **Language/Version**: HTML5, CSS3, Vanilla ES2022 Modules (no bundler)
- **Primary Dependencies**: None (browser native Web Speech API, MediaDevices API, Canvas/SVG, Fetch API)
- **Storage**: Browser `localStorage` (`prezzence_web_state`) + optional Prezzence FastAPI / Supabase REST sync
- **Target Platform**: Evergreen desktop & mobile browsers (Chromium, Firefox, Safari)
- **Project Type**: Static-First single-page web application (`specProject` Constitution v1.1.0)

## Constitution Check
- **I. Static-First**: PASS — Pure HTML/CSS/JS servable from any static server or CDN.
- **II. Simplicity**: PASS — Zero npm/webpack dependencies; modular ES files under `js/`.
- **III. Accessibility**: PASS — Semantic landmarks, ARIA labels, keyboard focus rings, live A11y settings.
- **IV. Performance**: PASS — Optimized local portraits, lightweight CSS, zero render-blocking scripts.
- **V. Manual Verification**: PENDING — Will verify in headless/live Chromium at mobile & desktop widths.

## Project Structure
```text
prezzence-web/
├── index.html
├── assets/
│   ├── prezzence-icon.svg
│   ├── interviewer_maya.jpg
│   ├── interviewer_jonas.jpg
│   ├── interviewer_sophia.jpg
│   ├── interview_bg.png
│   └── avatar_compiling_hud.jpg
├── css/
│   └── styles.css
├── js/
│   ├── models.js          # Tracks, personas, roles, default questions, learn-more links
│   ├── scoring.js         # Port of SessionScoring.kt + local AI-free coaching & model answers
│   ├── state.js           # AppState persisted in localStorage + reactive store
│   ├── api.js             # Optional PrezzenceBackendClient + Supabase Auth REST client
│   ├── speech.js          # Web Speech TTS + SpeechRecognition + mic level analyzer
│   ├── app.js             # Hash/state router, toast/dialog manager, shell rendering
│   └── views/
│       ├── auth.js        # Landing, SignIn, SignUp, Forgot, Reset, Language, Verify
│       ├── onboarding.js  # Step 1 Track, Step 2 Role/Setup, Mic Permission, Entering Room
│       ├── tabs.js        # Home, Practice, Progress, Profile + Bottom/Side Nav
│       ├── interview.js   # Interview Room, Result Overlay, Model Answer Overlay, Pause, Celebration
│       ├── reports.js     # Session Report, Session History, Questions Picker
│       └── settings.js    # Settings hub, Account, Edit Profile, Delete, Paywall, Privacy, Legal, Resume, Notifications, A11y, App Settings, Feedback, Help, Device QA
└── specs/001-prezzence-web/
    ├── spec.md
    ├── plan.md
    └── tasks.md
```
