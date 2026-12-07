# Prezzence Web App

Static-first web application version of **Prezzence Kotlin** (`C:\Users\TechMrs\Prezzence`), structured with the **Spec-Kit** guide from `C:\Users\TechMrs\Documents\Pollecode\specProject`.

## Running locally

Zero build step required. Serve the folder with any static HTTP server:

```bash
python -m http.server 4173
```

Then open `http://localhost:4173`.

## Features

- **Landing & Auth**: Landing showcase, Demo Mode (instant local usage), Sign In, Sign Up, Forgot Password, Email Verification, Language Picker (11 languages).
- **2-Step Interview Setup**: 6 tracks (`Job Interview`, `Promotion`, `Pitch`, `Leadership`, `Behavioral`, `Technical`) with dynamic copy, Single vs. Panel mode, 3 AI interviewers (`Maya`, `Jonas`, `Sophia`), Difficulty, Company/Context input, and Mic Permission / Text Fallback.
- **Interactive Interview Room**: Web Speech API voice synthesis + live microphone speech recognition (`SpeechRecognition`) with editable transcript fallback, Pause/Repeat/Clarify controls, animated processing waveform, Answer Result overlay (`/100` score, feedback, Google "Learn more" search link), and STAR Model Answer overlay with "Why this works" coaching breakdown.
- **4-Tab Navigation**: Home (readiness card, resume incomplete session, milestones), Practice (5 modes + session history), Progress (score stats, First/Latest/Best comparison, trend bar chart), Profile (CV/Resume text upload, weekly goal, coaching focus).
- **Session Reports & Settings**: 5-dimension skill breakdown (`Clarity`, `Relevance`, `Structure`, `Evidence`, `Conciseness`), printable PDF export, JSON data export, Accessibility (`Large text`, `High contrast`, `Reduced motion`), Notifications, Device QA, and optional live Prezzence FastAPI + Supabase sync.
