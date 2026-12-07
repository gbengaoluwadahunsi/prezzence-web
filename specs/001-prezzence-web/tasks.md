# Tasks: Prezzence Web App

## Phase 1: Setup & Docs
- [x] T001 Create `prezzence-web/` structure and copy Prezzence image assets + `.specify`
- [x] T002 Create `assets/prezzence-icon.svg` and `specs/001-prezzence-web/{spec,plan,tasks}.md`

## Phase 2: Core Infrastructure
- [x] T003 Build `index.html` and `css/styles.css` with Prezzence dark neon studio design tokens, responsive layout, print/PDF styles, and accessibility modes
- [x] T004 Port `AppModels.kt` to `js/models.js` (interviewers, tracks, roles, question bank, `onboardingSetupForTrack`, `resolvedLearnMoreUrl`)
- [x] T005 Port `SessionScoring.kt` to `js/scoring.js` (substantive answer check, 5-dimension scoring, session skill breakdown, local fallback feedback & STAR model answer generator)
- [x] T006 Port `AppState.kt` to `js/state.js` (`localStorage` persistence, history, answers, resume, notifications, accessibility, entitlement/beta flags)
- [x] T007 Build `js/api.js` (optional Supabase Auth + Prezzence FastAPI client matching `PrezzenceBackendClient.kt`) and `js/speech.js` (Web Speech TTS, STT, mic capture)

## Phase 3: Views & Flows
- [x] T008 Build `js/views/auth.js` (Landing, Sign In, Sign Up, Forgot Password, Reset Password, Language, Verify)
- [x] T009 Build `js/views/onboarding.js` (Step 1 Track, Step 2 Role/Context, Mic Permission, Entering Room)
- [x] T010 Build `js/views/tabs.js` (Home, Practice, Progress with trend chart, Profile with resume & weekly goal)
- [x] T011 Build `js/views/interview.js` (Interview Room, Animated Waveform Processing, Answer Result Overlay, Model Answer Overlay, Pause Overlay, First Session Celebration)
- [x] T012 Build `js/views/reports.js` (Session Report with skill breakdown & printable PDF export, Session History, Questions Picker)
- [x] T013 Build `js/views/settings.js` (All 15 settings & utility screens including Device QA, Resume/CV, Notifications, Paywall, Accessibility, Privacy JSON export)
- [x] T014 Build `js/app.js` router, modal/toast system, keyboard navigation, and responsive desktop/mobile navigation shell

## Phase 4: Verification
- [x] T015 Serve locally (`http://127.0.0.1:4173`), verify HTTP 200 across all assets, `node --check`, scoring logic, and 35-screen render smoke test (live Chrome DevTools check pending `chrome://inspect/#remote-debugging`)
