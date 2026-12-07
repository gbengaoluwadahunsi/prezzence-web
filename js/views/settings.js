import { LANGUAGES } from '../models.js';
import { store } from '../state.js';
import { esc, ICONS, subPageShell } from '../ui.js';
import { checkBackendHealth } from '../api.js';
import { isSpeechRecognitionSupported, isSpeechSynthesisSupported } from '../speech.js';

function switchHtml(id, label, subtitle, checked) {
  return `
    <div class="settings-row">
      <div>
        <strong>${esc(label)}</strong>
        <div class="hero-subtitle" style="font-size:12px;">${esc(subtitle)}</div>
      </div>
      <button type="button" class="switch ${checked ? 'is-on' : ''}" role="switch" aria-checked="${checked}" aria-label="${esc(label)}" data-toggle-setting="${esc(id)}">
        <span class="switch-thumb"></span>
      </button>
    </div>
  `;
}

function settingRowHtml(nav, icon, title, subtitle, danger = false) {
  return `
    <button type="button" class="settings-row" data-nav="${esc(nav)}">
      <div style="display:flex; align-items:center; gap:12px;">
        <span class="setting-icon-tile ${danger ? 'is-danger' : ''}">${icon}</span>
        <div>
          <strong ${danger ? 'style="color:var(--danger);"' : ''}>${esc(title)}</strong>
          <div class="hero-subtitle" style="font-size:12px;">${esc(subtitle)}</div>
        </div>
      </div>
      ${ICONS.chevron}
    </button>
  `;
}

export function renderSettingsHub() {
  const s = store.state;
  const subActive = store.hasPremiumAccess();
  return subPageShell({
    title: 'Settings',
    subtitle: 'Manage account access, speech language, diagnostics, and studio preferences.',
    eyebrow: 'SYSTEM & PREFERENCES',
    backRoute: 'home',
    wide: true,
    activeSideNav: 'resources',
    bodyHtml: `
      <div class="grid-2">
        <div class="stack-md">
          <div class="stack-sm">
            <div class="eyebrow-label">INTERVIEW STUDIO</div>
            <div class="settings-group">
              ${settingRowHtml('onboarding-type', ICONS.practice, 'Start new practice', 'Choose a track, role, and interviewer style')}
              <div class="settings-divider"></div>
              ${settingRowHtml('questions-picker', ICONS.layers, 'Browse question bank', 'Preview and drill prompts by role')}
              <div class="settings-divider"></div>
              ${settingRowHtml('settings-language', ICONS.globe, 'Speech language', `Current: ${s.language.toUpperCase()}`)}
              <div class="settings-divider"></div>
              ${settingRowHtml('resume-profile', ICONS.fileText, 'Resume / CV profile', s.resumeProfile ? `Active: ${s.resumeProfile.fileName}` : 'Tune questions with your background')}
            </div>
          </div>

          <div class="stack-sm">
            <div class="eyebrow-label">TOOLS &amp; DIAGNOSTICS</div>
            <div class="settings-group">
              ${settingRowHtml('device-qa', ICONS.cpu, 'Device QA', 'Microphone, Web Speech, storage & backend check')}
              <div class="settings-divider"></div>
              ${settingRowHtml('accessibility', ICONS.eye, 'Accessibility', 'Text size, contrast, and reduced motion')}
              <div class="settings-divider"></div>
              ${settingRowHtml('app-settings', ICONS.sliders, 'App & Backend Settings', 'API endpoint, Supabase auth, and Pro preview')}
              <div class="settings-divider"></div>
              ${settingRowHtml('help', ICONS.help, 'Help & FAQ', 'Scoring rules, privacy, and usage guide')}
            </div>
          </div>
        </div>

        <div class="stack-md">
          <div class="stack-sm">
            <div class="eyebrow-label">ACCOUNT &amp; PLAN</div>
            <div class="settings-group">
              ${settingRowHtml('account', ICONS.profile, 'Account details', 'Name, email, and practice profile')}
              <div class="settings-divider"></div>
              ${settingRowHtml('paywall', ICONS.award, 'Subscription', subActive ? 'Active (Pro Studio)' : 'Free plan · Upgrade available')}
              <div class="settings-divider"></div>
              ${settingRowHtml('privacy', ICONS.shield, 'Privacy & data export', 'Download JSON or clear browser storage')}
              <div class="settings-divider"></div>
              ${settingRowHtml('notification-settings', ICONS.bell, 'Notification preferences', 'Practice reminders and milestone alerts')}
              <div class="settings-divider"></div>
              ${settingRowHtml('feedback', ICONS.message, 'Product feedback', 'Rate your experience and suggest improvements')}
            </div>
          </div>

          <div class="stack-sm">
            <div class="eyebrow-label">SESSION</div>
            <div class="settings-group">
              ${s.userEmail
                ? `<button type="button" class="settings-row" data-action="sign-out"><div style="display:flex; align-items:center; gap:12px;"><span class="setting-icon-tile is-danger">${ICONS.profile}</span><div><strong style="color:var(--danger);">Sign out</strong><div class="hero-subtitle" style="font-size:12px;">Signed in as ${esc(s.userEmail)}</div></div></div>${ICONS.chevron}</button>`
                : settingRowHtml('signin', ICONS.profile, 'Sign in or create account', 'Currently running in local Demo Studio')}
            </div>
          </div>
        </div>
      </div>
    `,
  });
}

export function renderSettingsLanguage() {
  const cur = store.state.language;
  return subPageShell({
    title: 'Speech Language',
    subtitle: 'Choose the speech recognition and interviewer voice language.',
    eyebrow: 'LOCALE',
    backRoute: 'settings',
    narrow: true,
    bodyHtml: `
      <div class="settings-group">
        ${LANGUAGES.map((l, idx) => `
          ${idx > 0 ? '<div class="settings-divider"></div>' : ''}
          <button type="button" class="settings-row" data-set-lang="${esc(l.id)}">
            <div><strong>${esc(l.name)} (${esc(l.id)})</strong><div class="hero-subtitle" style="font-size:12px;">${esc(l.native)}</div></div>
            <span class="pill ${cur === l.id ? 'pill--accent' : ''}">${cur === l.id ? 'Selected' : 'Select'}</span>
          </button>
        `).join('')}
      </div>
    `,
  });
}

export function renderAccountScreen() {
  const s = store.state;
  const initials = (s.userFullName || 'PR').split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  return subPageShell({
    title: 'Account details',
    eyebrow: 'PROFILE',
    backRoute: 'settings',
    narrow: true,
    bodyHtml: `
      <div class="card" style="text-align:center; padding:28px 20px;">
        <div class="user-avatar-btn" style="margin:0 auto; width:84px; height:84px; font-size:26px;">
          ${esc(initials)}
        </div>
        <h2 style="margin:14px 0 4px;">${esc(s.userFullName || 'Prezzence user')}</h2>
        <div class="eyebrow-label">${esc(s.userEmail || 'Local Demo Profile')}</div>
      </div>

      <div class="settings-group">
        <button type="button" class="settings-row" data-nav="edit-profile"><div><strong>Display name</strong><div class="hero-subtitle" style="font-size:12px;">${esc(s.userFullName || 'Set your name')}</div></div>${ICONS.chevron}</button>
        <div class="settings-divider"></div>
        <div class="settings-row"><div><strong>Email address</strong><div class="hero-subtitle" style="font-size:12px;">${esc(s.userEmail || 'Not set')}</div></div></div>
        <div class="settings-divider"></div>
        <button type="button" class="settings-row" data-nav="edit-profile"><div><strong>Interview focus</strong><div class="hero-subtitle" style="font-size:12px;">${esc(s.userFocus || 'Set your focus')}</div></div>${ICONS.chevron}</button>
      </div>

      <button type="button" class="btn btn-primary btn-block" data-nav="edit-profile">Edit profile</button>
      <button type="button" class="btn btn-danger btn-block" data-nav="delete-account">Delete local data &amp; account</button>
    `,
  });
}

export function renderEditProfile() {
  const s = store.state;
  return subPageShell({
    title: 'Edit profile',
    eyebrow: 'CANDIDATE PROFILE',
    backRoute: 'account',
    narrow: true,
    bodyHtml: `
      <form id="edit-profile-form" class="card stack-md">
        <div class="field-group">
          <label class="field-label" for="prof-name">NAME</label>
          <input id="prof-name" class="input" value="${esc(s.userFullName)}" required>
        </div>
        <div class="field-group">
          <label class="field-label" for="prof-focus">INTERVIEW FOCUS</label>
          <input id="prof-focus" class="input" value="${esc(s.userFocus)}" placeholder="e.g. Software Engineering, Leadership">
        </div>
        <button type="submit" class="btn btn-primary btn-block">Save profile</button>
      </form>
    `,
  });
}

export function renderDeleteAccount() {
  return subPageShell({
    title: 'Delete Account',
    subtitle: 'Type DELETE to permanently remove saved sessions and preferences from this browser.',
    eyebrow: 'DANGER ZONE',
    backRoute: 'account',
    narrow: true,
    bodyHtml: `
      <div class="card card--danger">
        <strong style="color:var(--danger);">This deletes all local sessions</strong>
        <p class="hero-subtitle" style="font-size:13px; margin-top:4px;">Scores, transcripts, progress history, and saved interview settings will be cleared.</p>
      </div>
      <div class="card stack-md">
        <div class="field-group">
          <label class="field-label" for="delete-confirm-input">CONFIRMATION</label>
          <input id="delete-confirm-input" class="input" placeholder="Type DELETE">
        </div>
        <button type="button" id="btn-confirm-delete" class="btn btn-danger-solid btn-block" disabled>Delete Account</button>
      </div>
    `,
  });
}

export function renderPaywall() {
  const hasPro = store.hasPremiumAccess();
  const urgent = ['today', 'this_week'].includes(store.state.interviewWhen);
  const benefits = [
    ['Unlimited interview sessions', 'Practice as much as you need'],
    ['All 3 AI interviewers', 'Maya, Jonas & Sophia'],
    ['Multi-interviewer Panel Mode', 'Simulated cross-functional panels'],
    ['Full session reports', '5-dimension breakdowns & PDF export'],
    ['Company web research', 'Tailored prompts for your target organization'],
  ];

  return subPageShell({
    title: 'Prezzence Pro',
    subtitle: 'Unlock unlimited rehearsals, full panel mode, and deep coaching analytics.',
    eyebrow: 'MEMBERSHIP',
    backRoute: 'settings',
    narrow: true,
    bodyHtml: hasPro
      ? `
        <div class="card card--mint stack-sm" style="text-align:center; padding:32px 24px;">
          <div style="color:var(--success); display:flex; justify-content:center;">${ICONS.checkCircle}</div>
          <h2 style="margin:6px 0 0;">You're on Pro Studio</h2>
          <p class="hero-subtitle">All interviewers, Panel mode, and unlimited history are unlocked.</p>
        </div>
        <button type="button" class="btn btn-secondary btn-block" data-action="toggle-demo-pro">Switch back to Free Plan</button>
      `
      : `
        ${urgent ? `
          <div class="banner banner--danger">
            ${ICONS.flame}
            <div>
              <strong>${store.state.interviewWhen === 'today' ? 'Your interview is today' : 'Your interview is this week'}</strong>
              <div style="font-size:12.5px; opacity:0.9;">Unlock unlimited practice and panel coaching right now.</div>
            </div>
          </div>
        ` : ''}
        <div class="card card--lavender" style="text-align:center; padding:28px;">
          <div class="eyebrow-label">PRO STUDIO</div>
          <div class="mono-num" style="font-size:42px; font-weight:800; margin-top:8px;">$14.99</div>
          <div class="hero-subtitle" style="font-size:13px;">per month · Cancel anytime</div>
        </div>
        <div class="stack-sm">
          <div class="eyebrow-label">INCLUDED FEATURES</div>
          ${benefits.map(([t, d]) => `
            <div class="card" style="padding:14px 16px; display:flex; gap:12px; align-items:flex-start;">
              <span style="color:var(--success); flex-shrink:0; margin-top:2px;">${ICONS.checkCircle}</span>
              <div><strong style="font-size:14px;">${esc(t)}</strong><div class="hero-subtitle" style="font-size:12.5px;">${esc(d)}</div></div>
            </div>
          `).join('')}
        </div>
        <button type="button" class="btn btn-primary btn-block" data-action="toggle-demo-pro">Unlock Pro Preview in Web App</button>
      `,
  });
}

export function renderAccessibilitySettings() {
  const s = store.state;
  return subPageShell({
    title: 'Accessibility',
    subtitle: 'Adjust typography scale, border contrast, and motion preferences.',
    eyebrow: 'VISION & MOTION',
    backRoute: 'settings',
    narrow: true,
    bodyHtml: `
      <div class="eyebrow-label">VISION &amp; DISPLAY</div>
      <div class="settings-group">
        ${switchHtml('a11yLargeText', 'Large text', 'Increases base font scale across all screens', s.a11yLargeText)}
        <div class="settings-divider"></div>
        ${switchHtml('a11yHighContrast', 'High contrast', 'Enhanced border and text contrast', s.a11yHighContrast)}
        <div class="settings-divider"></div>
        ${switchHtml('a11yReducedMotion', 'Reduced Motion', 'Minimize animations and motion effects', s.a11yReducedMotion)}
      </div>
      <div class="card card--lavender">
        <div class="eyebrow-label" style="color:var(--success);">LIVE TYPOGRAPHY PREVIEW</div>
        <h3 style="margin:8px 0 4px;">Crisp &amp; readable</h3>
        <p class="hero-subtitle" style="font-size:14px;">"Tell me about a time you navigated an ambiguous technical tradeoff." Text scales cleanly without clipping.</p>
      </div>
    `,
  });
}

export function renderNotificationSettings() {
  const s = store.state;
  return subPageShell({
    title: 'Notification Preferences',
    subtitle: 'Choose when Prezzence reminds you to rehearse or review progress.',
    eyebrow: 'ALERTS',
    backRoute: 'settings',
    narrow: true,
    bodyHtml: `
      <div class="eyebrow-label">CHANNELS</div>
      <div class="settings-group">
        ${switchHtml('pushNotificationsEnabled', 'Browser notifications', 'Practice reminders in this browser', s.pushNotificationsEnabled)}
        <div class="settings-divider"></div>
        ${switchHtml('emailSummariesEnabled', 'Email summaries', 'Weekly progress and coaching summaries', s.emailSummariesEnabled)}
      </div>
      <div class="eyebrow-label">ACTIVITY ALERTS</div>
      <div class="settings-group">
        ${switchHtml('practiceRemindersEnabled', 'Practice reminders', 'Nudges to keep your interview prep on track', s.practiceRemindersEnabled)}
        <div class="settings-divider"></div>
        ${switchHtml('achievementAlertsEnabled', 'Milestone alerts', 'Alerts when your score or streak improves', s.achievementAlertsEnabled)}
        <div class="settings-divider"></div>
        ${switchHtml('productUpdatesEnabled', 'Product updates', 'New features and useful interview tips', s.productUpdatesEnabled)}
      </div>
    `,
  });
}

export function renderNotificationsInbox() {
  const items = store.state.notifications || [];
  return subPageShell({
    title: 'Inbox',
    subtitle: 'Studio reminders and milestone notifications.',
    eyebrow: 'NOTIFICATIONS',
    backRoute: 'home',
    narrow: true,
    bodyHtml: items.length === 0
      ? `<div class="card"><p class="hero-subtitle">You're all caught up — no notifications.</p></div>`
      : `<div class="stack-sm">
          ${items.map((item) => `
            <div class="card ${item.isRead ? '' : 'card--lavender'}" style="${item.isRead ? 'opacity:0.75;' : ''}">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
                <strong>${esc(item.title)}</strong>
                ${!item.isRead ? `<span class="pill pill--accent">New</span>` : ''}
              </div>
              <p class="hero-subtitle" style="font-size:13px; margin-top:4px;">${esc(item.message)}</p>
              <div style="font-size:11px; color:var(--text-muted); margin-top:6px;">${esc(item.createdAt)}</div>
              <div class="btn-row" style="margin-top:12px;">
                <button type="button" class="btn btn-secondary btn-sm" data-mark-notif="${esc(item.id)}">${item.isRead ? 'Read' : 'Mark read'}</button>
                <button type="button" class="btn btn-danger btn-sm" data-del-notif="${esc(item.id)}">Delete</button>
              </div>
            </div>
          `).join('')}
        </div>`,
  });
}

export function renderResumeProfile() {
  const text = store.state.resumeProfile?.rawText || '';
  const fileName = store.state.resumeProfile?.fileName || '';
  return subPageShell({
    title: 'Resume / CV Context',
    subtitle: 'Upload a TXT/MD file or paste resume text to tailor interview prompts.',
    eyebrow: 'PERSONALIZATION',
    backRoute: 'profile',
    narrow: true,
    activeSideNav: 'resume',
    bodyHtml: `
      ${fileName ? `<div class="banner banner--success">${ICONS.checkCircle}<span>Active resume: <strong>${esc(fileName)}</strong></span></div>` : ''}
      <div class="card stack-md">
        <div class="field-group">
          <label class="field-label" for="resume-file-input">UPLOAD TEXT / MARKDOWN RESUME</label>
          <input id="resume-file-input" type="file" accept=".txt,.md,.text" class="input">
        </div>
        <div class="field-group">
          <label class="field-label" for="resume-text-area">OR PASTE RESUME TEXT</label>
          <textarea id="resume-text-area" class="textarea" rows="8" placeholder="Paste your resume summary, roles, and skills here...">${esc(text)}</textarea>
        </div>
        <button type="button" id="btn-save-resume" class="btn btn-primary btn-block">Save Resume Context</button>
        ${store.state.resumeProfile ? `<button type="button" id="btn-del-resume" class="btn btn-danger btn-block">Remove Resume</button>` : ''}
      </div>
    `,
  });
}

export function renderPrivacySettings() {
  return subPageShell({
    title: 'Privacy & Data',
    subtitle: 'Control how your transcripts, scores, and browser storage are managed.',
    eyebrow: 'LOCAL-FIRST SECURITY',
    backRoute: 'settings',
    narrow: true,
    bodyHtml: `
      <div class="card card--mint stack-xs">
        <div style="display:flex; align-items:center; gap:8px; color:var(--success);">${ICONS.shield}<strong>Local-first storage</strong></div>
        <p class="hero-subtitle" style="font-size:13px;">Your transcripts, scores, and preferences stay in browser localStorage unless you explicitly configure a remote backend.</p>
      </div>
      <div class="settings-group">
        <button type="button" class="settings-row" data-action="export-json"><div><strong>Export your data</strong><div class="hero-subtitle" style="font-size:12px;">Download complete session history as JSON</div></div>${ICONS.download}</button>
        <div class="settings-divider"></div>
        <button type="button" class="settings-row" data-nav="delete-account"><div><strong style="color:var(--danger);">Clear all data</strong><div class="hero-subtitle" style="font-size:12px;">Reset sessions and settings</div></div>${ICONS.trash}</button>
      </div>
    `,
  });
}

export function renderLegalScreen() {
  return subPageShell({
    title: 'Privacy & Terms',
    eyebrow: 'LEGAL',
    backRoute: store.state.onboardingComplete ? 'settings' : 'landing',
    narrow: true,
    activeSideNav: 'resources',
    bodyHtml: `
      <div class="card"><strong>Privacy</strong><p class="hero-subtitle" style="font-size:13px; margin-top:6px;">Prezzence stores session, transcript, score, feedback, notification, and optional resume profile data locally to provide interview coaching.</p></div>
      <div class="card"><strong>Terms</strong><p class="hero-subtitle" style="font-size:13px; margin-top:6px;">Scores and AI feedback are coaching signals only. Prezzence does not guarantee hiring outcomes or interview success.</p></div>
      <div class="card"><strong>Technology Attribution</strong><p class="hero-subtitle" style="font-size:13px; margin-top:6px;">Prezzence Web edition follows static-first accessibility standards and supports browser Web Speech APIs alongside optional Prezzence backend services.</p></div>
    `,
  });
}

export function renderAppSettings() {
  const s = store.state;
  return subPageShell({
    title: 'App & Backend Settings',
    subtitle: 'Configure optional Prezzence backend URL, Supabase auth, and feature flags.',
    eyebrow: 'CONFIGURATION',
    backRoute: 'settings',
    narrow: true,
    bodyHtml: `
      <div class="settings-group">
        ${switchHtml('betaUnlockAllFeatures', 'Pro Demo Preview', 'Unlock Panel mode and unlimited history locally', s.betaUnlockAllFeatures)}
        <div class="settings-divider"></div>
        ${switchHtml('wifiOnlyDownloads', 'Prefer lightweight mode', 'Avoid preloading optional remote assets', s.wifiOnlyDownloads)}
      </div>
      <form id="backend-config-form" class="card stack-md">
        <strong style="font-size:16px;">Optional Live Backend Sync</strong>
        <div class="field-group">
          <label class="field-label" for="cfg-api-url">PREZZENCE API URL</label>
          <input id="cfg-api-url" class="input" value="${esc(s.apiBaseUrl)}">
        </div>
        <div class="field-group">
          <label class="field-label" for="cfg-sb-url">SUPABASE URL (OPTIONAL)</label>
          <input id="cfg-sb-url" class="input" value="${esc(s.supabaseUrl)}" placeholder="https://your-project.supabase.co">
        </div>
        <div class="field-group">
          <label class="field-label" for="cfg-sb-key">SUPABASE ANON KEY (OPTIONAL)</label>
          <input id="cfg-sb-key" class="input" value="${esc(s.supabaseAnonKey)}" placeholder="eyJ...">
        </div>
        <button type="submit" class="btn btn-primary btn-block">Save Settings</button>
      </form>
    `,
  });
}

export function renderFeedbackScreen(ctx = {}) {
  return subPageShell({
    title: 'Feedback',
    subtitle: ctx.submitted ? 'Thank you! Your feedback helps us improve Prezzence.' : 'Rate your interview practice experience.',
    eyebrow: 'PRODUCT FEEDBACK',
    backRoute: 'settings',
    narrow: true,
    bodyHtml: ctx.submitted
      ? `<div class="card card--mint stack-sm" style="text-align:center; padding:32px;"><div style="color:var(--success); display:flex; justify-content:center;">${ICONS.checkCircle}</div><h3>Thank You!</h3></div>`
      : `
        <form id="feedback-form" class="card stack-md">
          <div style="display:flex; justify-content:center; gap:10px; font-size:32px;">
            ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="link-btn" style="font-size:32px; color:${(ctx.rating || 5) >= n ? 'var(--warning)' : 'var(--text-muted)'};" data-star="${n}" aria-label="Rate ${n} stars">&#9733;</button>`).join('')}
          </div>
          <div class="field-group">
            <label class="field-label" for="fb-comment">COMMENT (OPTIONAL)</label>
            <textarea id="fb-comment" class="textarea" placeholder="What should we improve?"></textarea>
          </div>
          <button type="submit" class="btn btn-primary btn-block">Submit feedback</button>
        </form>
      `,
  });
}

export function renderHelpScreen() {
  const faqs = [
    ['How do I start practicing?', 'Click Start New Session on Studio Home or open Practice, pick a format, and customize your role and interviewer style.'],
    ['Which interviewers are included?', 'Prezzence features Maya (People Lead), Jonas (Hiring Manager), and Sophia (Domain Expert). Pro unlocks Panel Mode across all three.'],
    ['Why is my score 0 or missing?', 'Scores require a substantive spoken or typed answer (at least ~14 meaningful words). Silence or mic checks are flagged for retry instead of distorting your trend.'],
    ['Can I use it without a microphone?', 'Yes! In the interview room you can type or refine your answer directly in the Live Transcript box and score it immediately.'],
    ['How do I export my data?', 'Open Settings → Privacy & Data to download your session history as JSON, or export any Session Report as PDF via Print.'],
  ];
  return subPageShell({
    title: 'Help & FAQ',
    subtitle: 'Answers to common questions about practice, scoring, and privacy.',
    eyebrow: 'SUPPORT',
    backRoute: store.state.onboardingComplete ? 'settings' : 'landing',
    narrow: true,
    activeSideNav: 'resources',
    bodyHtml: `
      <div class="eyebrow-label">FREQUENTLY ASKED</div>
      ${faqs.map(([q, a]) => `
        <div class="card">
          <strong>${esc(q)}</strong>
          <p class="hero-subtitle" style="font-size:13px; margin-top:6px;">${esc(a)}</p>
        </div>
      `).join('')}
    `,
  });
}

export function renderDeviceQa(ctx = {}) {
  const results = ctx.results || [];
  return subPageShell({
    title: 'Device Diagnostics',
    subtitle: ctx.status || 'Verify browser audio, Web Speech APIs, storage, and backend reachability.',
    eyebrow: 'SYSTEM CHECKS',
    backRoute: 'settings',
    narrow: true,
    bodyHtml: `
      <button type="button" id="btn-run-qa" class="btn btn-primary btn-block">${ctx.running ? 'Running checks...' : 'Run Browser & Backend Checks'}</button>
      ${results.length === 0 ? `
        <div class="card">
          <strong>Diagnostic Scope</strong>
          <ul class="coach-tips-list" style="margin-top:8px;">
            <li>Web Speech Synthesis (TTS)</li>
            <li>Web Speech Recognition (STT)</li>
            <li>Browser localStorage persistence</li>
            <li>Prezzence backend /healthz reachability</li>
          </ul>
        </div>
      ` : results.map((r) => `
        <div class="card ${r.passed ? 'card--mint' : 'card--danger'}">
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="color:${r.passed ? 'var(--success)' : 'var(--danger)'};">${r.passed ? ICONS.checkCircle : ICONS.close}</span>
            <strong>${esc(r.name)}</strong>
          </div>
          <p class="hero-subtitle" style="font-size:13px; margin-top:4px;">${esc(r.detail)}</p>
        </div>
      `).join('')}
    `,
  });
}

export function attachSettingsHandlers({ navigate, render, toast, applyA11y }) {
  document.querySelectorAll('[data-toggle-setting]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-toggle-setting');
      const next = !store.state[key];
      store.patch({ [key]: next });
      applyA11y();
      btn.classList.toggle('is-on', next);
      btn.setAttribute('aria-checked', String(next));
    });
  });

  document.querySelectorAll('[data-set-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.patch({ language: btn.getAttribute('data-set-lang') });
      render('settings-language');
      toast('Language updated.', 'success');
    });
  });

  const editProfileForm = document.getElementById('edit-profile-form');
  if (editProfileForm) {
    editProfileForm.addEventListener('submit', (e) => {
      e.preventDefault();
      store.patch({
        userFullName: document.getElementById('prof-name').value.trim() || 'Prezzence User',
        userFocus: document.getElementById('prof-focus').value.trim(),
      });
      navigate('account');
      toast('Profile saved.', 'success');
    });
  }

  const delInput = document.getElementById('delete-confirm-input');
  const delBtn = document.getElementById('btn-confirm-delete');
  if (delInput && delBtn) {
    delInput.addEventListener('input', () => {
      delBtn.disabled = delInput.value.trim() !== 'DELETE';
    });
    delBtn.addEventListener('click', () => {
      localStorage.clear();
      location.reload();
    });
  }

  document.querySelectorAll('[data-action="toggle-demo-pro"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = !store.hasPremiumAccess();
      store.patch({ betaUnlockAllFeatures: next });
      render('paywall');
      toast(next ? 'Pro Demo Preview unlocked!' : 'Switched to Free Plan.', 'success');
    });
  });

  document.querySelectorAll('[data-mark-notif]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-mark-notif');
      store.patch({
        notifications: store.state.notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
      });
      render('notifications');
    });
  });

  document.querySelectorAll('[data-del-notif]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-del-notif');
      store.patch({
        notifications: store.state.notifications.filter((n) => n.id !== id),
      });
      render('notifications');
    });
  });

  const resumeFileInput = document.getElementById('resume-file-input');
  if (resumeFileInput) {
    resumeFileInput.addEventListener('change', async () => {
      const file = resumeFileInput.files?.[0];
      if (!file) return;
      const text = await file.text();
      document.getElementById('resume-text-area').value = text;
      store.patch({ resumeProfile: { fileName: file.name, rawText: text } });
      render('resume-profile');
      toast(`Loaded ${file.name}`, 'success');
    });
  }

  const saveResumeBtn = document.getElementById('btn-save-resume');
  if (saveResumeBtn) {
    saveResumeBtn.addEventListener('click', () => {
      const rawText = document.getElementById('resume-text-area').value.trim();
      if (!rawText) {
        toast('Paste or upload resume text first.', 'error');
        return;
      }
      store.patch({
        resumeProfile: {
          fileName: store.state.resumeProfile?.fileName || 'Pasted resume',
          rawText,
        },
      });
      render('resume-profile');
      toast('Resume context saved!', 'success');
    });
  }

  const delResumeBtn = document.getElementById('btn-del-resume');
  if (delResumeBtn) {
    delResumeBtn.addEventListener('click', () => {
      store.patch({ resumeProfile: null });
      render('resume-profile');
      toast('Resume removed.', 'info');
    });
  }

  document.querySelectorAll('[data-action="export-json"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const blob = new Blob([store.exportJsonData()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'prezzence-data.json';
      a.click();
      URL.revokeObjectURL(url);
      toast('Exported prezzence-data.json', 'success');
    });
  });

  const cfgForm = document.getElementById('backend-config-form');
  if (cfgForm) {
    cfgForm.addEventListener('submit', (e) => {
      e.preventDefault();
      store.patch({
        apiBaseUrl: document.getElementById('cfg-api-url').value.trim(),
        supabaseUrl: document.getElementById('cfg-sb-url').value.trim(),
        supabaseAnonKey: document.getElementById('cfg-sb-key').value.trim(),
      });
      toast('App settings saved.', 'success');
    });
  }

  let selectedRating = 5;
  document.querySelectorAll('[data-star]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedRating = Number(btn.getAttribute('data-star'));
      render('feedback', { rating: selectedRating });
    });
  });

  const fbForm = document.getElementById('feedback-form');
  if (fbForm) {
    fbForm.addEventListener('submit', (e) => {
      e.preventDefault();
      render('feedback', { submitted: true });
    });
  }

  const qaBtn = document.getElementById('btn-run-qa');
  if (qaBtn) {
    qaBtn.addEventListener('click', async () => {
      render('device-qa', { running: true, status: 'Running checks...' });
      const ttsOk = isSpeechSynthesisSupported();
      const sttOk = isSpeechRecognitionSupported();
      let storageOk = false;
      try {
        localStorage.setItem('__qa_test', '1');
        storageOk = localStorage.getItem('__qa_test') === '1';
        localStorage.removeItem('__qa_test');
      } catch { storageOk = false; }
      const backendOk = await checkBackendHealth();
      render('device-qa', {
        running: false,
        status: 'Checks complete',
        results: [
          { name: 'Web Speech Synthesis (TTS)', passed: ttsOk, detail: ttsOk ? 'Supported in this browser.' : 'Unavailable; visual captions still work.' },
          { name: 'Web Speech Recognition (STT)', passed: sttOk, detail: sttOk ? 'Supported for live voice transcription.' : 'Unavailable in this browser; typed fallback active.' },
          { name: 'Browser localStorage', passed: storageOk, detail: storageOk ? 'Read/write verified.' : 'Storage blocked.' },
          { name: 'Prezzence API /healthz', passed: backendOk, detail: backendOk ? `Reachable at ${store.state.apiBaseUrl}` : `Offline or unreachable (${store.state.apiBaseUrl}) — local scoring active.` },
        ],
      });
    });
  }
}
