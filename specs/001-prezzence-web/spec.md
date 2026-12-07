# Feature Specification: Prezzence Web App

**Feature Branch**: `001-prezzence-web`
**Created**: 2026-12-07
**Status**: Approved
**Source**: Ported from Prezzence Kotlin (`C:\Users\TechMrs\Prezzence`) following `specProject` Spec-Kit constitution.

## User Scenarios & Testing

### User Story 1 - Landing, Auth & Instant Practice Entry (Priority: P1)
As a job candidate or professional, I can open Prezzence Web, sign in or launch directly into guest/demo practice, configure my interview track/role/style, and start practicing immediately.

**Independent Test**: Load `index.html`, click "Start Practicing" (or "Continue as Guest"), complete Step 1 & Step 2 setup, and enter the interview room without errors.

### User Story 2 - Voice-Led & Text-Fallback Interview Room (Priority: P1)
As a candidate in the interview room, I hear/see the AI interviewer ask each question (Web Speech TTS or backend TTS), answer via microphone (`SpeechRecognition` + `MediaRecorder`) or text fallback, receive an animated `/100` score, structured STAR model answer, and "Why this works" coaching breakdown, and advance to the session report.

**Independent Test**: Complete a multi-question session, review an Answer Result overlay and Model Answer overlay, and arrive at the Session Report with computed skill breakdown.

### User Story 3 - Dashboard, Practice Hub, Progress Trends & Session Reports (Priority: P2)
As a returning user, I can switch between Home, Practice, Progress, and Profile tabs, resume an incomplete session, inspect trend charts (`First`, `Latest`, `Best`), open full session reports, export PDF/JSON, and browse practice questions by role.

**Independent Test**: Complete one session, inspect Home readiness bar, Progress trend chart, Practice history, and Session Report export.

### User Story 4 - Profile, Resume Context, Settings & Accessibility (Priority: P3)
As a user, I can upload/paste a CV to tune questions, set a weekly goal, manage notifications, preview Pro/Week Pass plans, switch language, run Device QA checks, and toggle Large Text, High Contrast, and Reduced Motion.

**Independent Test**: Toggle Accessibility options and verify DOM/CSS changes persist across page reload via `localStorage`.

## Requirements

### Functional Requirements
- **FR-001**: Static-first architecture using plain HTML, CSS, and vanilla ES modules (`index.html`, `css/`, `js/`), zero build step.
- **FR-002**: Full client-side persistence (`localStorage`) with optional connection to Prezzence FastAPI + Supabase Auth endpoints.
- **FR-003**: Faithful port of `SessionScoring` (placeholder detection, substantive answer validation, 5-dimension skill breakdown: Clarity, Relevance, Structure, Evidence, Conciseness).
- **FR-004**: 6 interview tracks (`job`, `promotion`, `pitch`, `leadership`, `behavioral`, `technical`) with dynamic Step 2 setup copy and 3 interviewer personas (`Maya`, `Jonas`, `Sophia`) in Single or Panel mode.
- **FR-005**: WCAG 2.1 AA contrast, semantic landmarks, keyboard navigation, and live Accessibility toggles (Large text, High contrast, Reduced motion).

## Success Criteria
- **SC-001**: Serves cleanly via `python -m http.server` with 0 console errors and 0 broken asset requests.
- **SC-002**: Responsive layout verified at desktop (`1280x800`) and mobile (`390x844`) viewports.
- **SC-003**: Complete end-to-end interview loop (Setup -> Room -> Answer -> Result -> Model Answer -> Session Report -> Progress) works offline/local and with optional backend URL.
