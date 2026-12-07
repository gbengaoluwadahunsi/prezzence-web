// Shared UI helpers, vector icons, SVG data visualizations, and persistent white app shell
import { store } from './state.js';

export function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const s = (paths, size = 18) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

export const ICONS = {
  back: s('<polyline points="15 18 9 12 15 6"/>'),
  close: s('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>'),
  bell: s('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>'),
  settings: s('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'),
  home: s('<path d="M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
  practice: s('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>'),
  progress: s('<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>'),
  profile: s('<circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/>'),
  chevron: s('<polyline points="9 18 15 12 9 6"/>', 16),
  arrowRight: s('<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>', 17),
  mic: s('<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="17" x2="12" y2="22"/><line x1="8" y1="22" x2="16" y2="22"/>'),
  play: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
  playCircle: s('<circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8" fill="currentColor"/>'),
  pause: s('<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>'),
  video: s('<polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/>'),
  monitor: s('<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>'),
  phoneOff: s('<path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91"/><line x1="23" y1="1" x2="1" y2="23"/>'),
  repeat: s('<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>'),
  lightbulb: s('<path d="M9 18h6"/><path d="M10 22h4"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/>'),
  sparkles: s('<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M5 3v4"/><path d="M3 5h4"/><path d="M19 17v4"/><path d="M17 19h4"/>'),
  flame: s('<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>', 16),
  trophy: s('<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>'),
  crown: s('<path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14"/>'),
  briefcase: s('<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>'),
  trendingUp: s('<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>'),
  clock: s('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', 16),
  check: s('<polyline points="20 6 9 17 4 12"/>'),
  checkCircle: s('<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>'),
  alertCircle: s('<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>'),
  shield: s('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'),
  sliders: s('<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>'),
  fileText: s('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>'),
  bookOpen: s('<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>'),
  share: s('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>'),
  download: s('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>'),
  trash: s('<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>', 16),
  globe: s('<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>'),
  help: s('<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>'),
  cpu: s('<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/>'),
  layers: s('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>'),
  award: s('<circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>'),
  volume: s('<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>'),
  code: s('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>'),
  users: s('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
  message: s('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'),
  eye: s('<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>'),
};

export function trackIcon(trackId) {
  const map = {
    job: ICONS.briefcase,
    promotion: ICONS.trendingUp,
    pitch: ICONS.sparkles,
    leadership: ICONS.crown,
    behavioral: ICONS.message,
    technical: ICONS.code,
  };
  return map[trackId] || ICONS.practice;
}

export function practiceModeIcon(modeId) {
  const map = {
    full: ICONS.play,
    quick: ICONS.clock,
    behavioral: ICONS.message,
    technical: ICONS.code,
    promotion: ICONS.trendingUp,
  };
  return map[modeId] || ICONS.practice;
}

export function brandRowHtml() {
  return `
    <span class="brand-row">
      <span class="brand-bubble" aria-hidden="true">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
          <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
        </svg>
      </span>
      <span class="brand-name">Prezzence <span class="brand-ai-pill">AI</span></span>
    </span>
  `;
}

export function navButtonHtml(route, icon = 'back', label = 'Back') {
  return `
    <button type="button" class="back-inline-btn" data-nav="${esc(route)}" aria-label="${esc(label)}">
      ${icon === 'close' ? ICONS.close : ICONS.back}
      <span>${esc(label)}</span>
    </button>
  `;
}

export function scoreTierColor(score) {
  if (score >= 70) return '#10B981';
  if (score >= 50) return '#5B2CE6';
  if (score > 0) return '#F59E0B';
  return '#9CA3AF';
}

export function radialGaugeHtml(score, { size = 104, stroke = 8, caption = '', color = null, showZeroAsDash = false } = {}) {
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;
  const strokeColor = color || scoreTierColor(clamped);
  const display = showZeroAsDash && clamped === 0 ? '--' : `${clamped}%`;

  return `
    <div class="radial-gauge" style="width:${size}px; height:${size}px;" role="img" aria-label="${esc(caption || 'Score')} ${clamped} percent">
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#E5E7EB" stroke-width="${stroke}"/>
        <circle
          cx="${size / 2}" cy="${size / 2}" r="${r}"
          fill="none"
          stroke="${strokeColor}"
          stroke-width="${stroke}"
          stroke-linecap="round"
          stroke-dasharray="${c.toFixed(2)}"
          stroke-dashoffset="${offset.toFixed(2)}"
          transform="rotate(-90 ${size / 2} ${size / 2})"
        />
      </svg>
      <div class="radial-gauge-inner">
        <span class="radial-gauge-val" style="font-size:${size >= 110 ? '26px' : size >= 84 ? '20px' : '16px'};">${esc(display)}</span>
        ${caption ? `<span class="radial-gauge-cap">${esc(caption)}</span>` : ''}
      </div>
    </div>
  `;
}

export function trendChartSvgHtml(values) {
  if (!values || values.length === 0) return '';
  const w = 520;
  const h = 148;
  const padX = 24;
  const padY = 18;
  const usableW = w - padX * 2;
  const usableH = h - padY * 2;

  const pts = values.map((v, i) => {
    const x = values.length === 1 ? w / 2 : padX + (i / (values.length - 1)) * usableW;
    const y = padY + (1 - Math.max(0, Math.min(100, v)) / 100) * usableH;
    return { x, y, v };
  });

  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath = pts.length > 1
    ? `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${(h - padY).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(h - padY).toFixed(1)} Z`
    : '';
  const targetY = padY + (1 - 0.75) * usableH;

  return `
    <div class="svg-chart-wrap">
      <svg viewBox="0 0 ${w} ${h}" class="svg-trend" role="img" aria-label="Score trajectory chart">
        <defs>
          <linearGradient id="trendGradLight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#5B2CE6" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#5B2CE6" stop-opacity="0.0"/>
          </linearGradient>
        </defs>
        <line x1="${padX}" y1="${padY}" x2="${w - padX}" y2="${padY}" stroke="#E5E7EB" stroke-width="1"/>
        <line x1="${padX}" y1="${padY + usableH * 0.5}" x2="${w - padX}" y2="${padY + usableH * 0.5}" stroke="#E5E7EB" stroke-width="1"/>
        <line x1="${padX}" y1="${h - padY}" x2="${w - padX}" y2="${h - padY}" stroke="#D1D5DB" stroke-width="1"/>
        <line x1="${padX}" y1="${targetY.toFixed(1)}" x2="${w - padX}" y2="${targetY.toFixed(1)}" stroke="#10B981" stroke-dasharray="4 4" stroke-width="1"/>
        <text x="${w - padX}" y="${(targetY - 5).toFixed(1)}" text-anchor="end" fill="#047857" font-size="10" font-family="JetBrains Mono, monospace" font-weight="700">75% TARGET</text>
        ${areaPath ? `<path d="${areaPath}" fill="url(#trendGradLight)"/>` : ''}
        ${pts.length > 1 ? `<path d="${linePath}" fill="none" stroke="#5B2CE6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
        ${pts.map((p, idx) => `
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${idx === pts.length - 1 ? 5.5 : 4}" fill="${p.v >= 75 ? '#10B981' : '#5B2CE6'}" stroke="#FFFFFF" stroke-width="2"/>
          <text x="${p.x.toFixed(1)}" y="${Math.max(12, p.y - 9).toFixed(1)}" text-anchor="middle" fill="#111827" font-size="10" font-family="JetBrains Mono, monospace" font-weight="700">${p.v}%</text>
        `).join('')}
      </svg>
    </div>
  `;
}

export function jobSeekerIllustrationSvg() {
  return `
    <svg class="hero-mode-art" viewBox="0 0 110 92" fill="none" aria-hidden="true">
      <circle cx="56" cy="24" r="14" fill="#1F2937"/>
      <path d="M36 74c0-13 9-22 20-22s20 9 20 22" fill="#4F46E5"/>
      <rect x="20" y="58" width="66" height="24" rx="5" fill="#FFFFFF" stroke="#C7D2FE" stroke-width="2"/>
      <rect x="44" y="62" width="28" height="16" rx="3" fill="#6366F1"/>
      <rect x="12" y="78" width="84" height="6" rx="3" fill="#CBD5E1"/>
    </svg>
  `;
}

export function executiveIllustrationSvg() {
  return `
    <svg class="hero-mode-art" viewBox="0 0 110 92" fill="none" aria-hidden="true">
      <circle cx="56" cy="24" r="14" fill="#1F2937"/>
      <path d="M34 76c0-14 10-24 22-24s22 10 22 24" fill="#1E293B"/>
      <path d="M52 52l4 18 4-18" fill="#F59E0B"/>
      <rect x="18" y="42" width="22" height="16" rx="4" fill="#FFFFFF" stroke="#FDE68A" stroke-width="2"/>
      <path d="M23 52l4-4 3 3 5-6" stroke="#F59E0B" stroke-width="2" stroke-linecap="round"/>
      <rect x="14" y="78" width="82" height="6" rx="3" fill="#FDE68A"/>
    </svg>
  `;
}

export function stepTrailHtml(activeStep) {
  const steps = [
    { id: 1, label: 'Track' },
    { id: 2, label: 'Context' },
    { id: 3, label: 'Audio' },
    { id: 4, label: 'Studio' },
  ];
  return `
    <nav class="step-trail" aria-label="Setup steps">
      ${steps.map((st, i) => `
        <div class="step-node ${activeStep === st.id ? 'is-current' : activeStep > st.id ? 'is-done' : ''}">
          <span class="step-dot">${activeStep > st.id ? ICONS.check : st.id}</span>
          <span class="step-label">${st.label}</span>
        </div>
        ${i < steps.length - 1 ? `<div class="step-line ${activeStep > st.id ? 'is-done' : ''}"></div>` : ''}
      `).join('')}
    </nav>
  `;
}

export function renderAppTopbar(unreadCount) {
  const s = store.state;
  const fullName = (s.userFullName || 'Guest User').trim();
  const initials = fullName.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || 'PR';

  return `
    <header class="app-topbar no-print">
      <button type="button" style="border:none; background:transparent; padding:0;" data-nav="landing" aria-label="Prezzence Landing Page">
        ${brandRowHtml()}
      </button>
      <div class="app-topbar-actions">
        <button type="button" class="icon-circle-btn" data-nav="notifications" aria-label="Notifications">
          ${ICONS.bell}
          ${unreadCount > 0 ? `<span class="badge-count">${unreadCount > 9 ? '9+' : unreadCount}</span>` : ''}
        </button>
        <button type="button" class="user-avatar-btn" data-tab="profile" aria-label="Profile (${esc(fullName)})">
          ${esc(initials)}
        </button>
      </div>
    </header>
  `;
}

export function renderTabShell({ activeTab, unreadCount, contentHtml }) {
  const latestSession = store.allHistory()[0];

  const navItems = [
    { id: 'home', label: 'Home', icon: ICONS.home, action: `data-tab="home"` },
    { id: 'practice', label: 'Practice Interview', icon: ICONS.practice, action: `data-tab="practice"` },
    { id: 'scenarios', label: 'Scenarios', icon: ICONS.layers, action: `data-nav="questions-picker"` },
    {
      id: 'feedback',
      label: 'Feedback',
      icon: ICONS.message,
      action: latestSession ? `data-nav="report" data-session-id="${esc(latestSession.id)}"` : `data-nav="report"`,
    },
    { id: 'progress', label: 'Progress', icon: ICONS.progress, action: `data-tab="progress"` },
    { id: 'resume', label: 'Resume Hub', icon: ICONS.fileText, action: `data-nav="resume-profile"` },
    { id: 'resources', label: 'Resources', icon: ICONS.bookOpen, action: `data-nav="settings"` },
  ];

  const mobileTabs = [
    { id: 'home', label: 'Home', icon: ICONS.home },
    { id: 'practice', label: 'Practice', icon: ICONS.practice },
    { id: 'progress', label: 'Progress', icon: ICONS.progress },
    { id: 'profile', label: 'Profile', icon: ICONS.profile },
  ];

  return `
    <div class="app-frame">
      ${renderAppTopbar(unreadCount)}

      <div class="shell-with-nav">
        <aside class="side-rail no-print" aria-label="Primary navigation">
          <nav class="rail-nav-list">
            ${navItems.map((item) => `
              <button type="button" class="rail-nav-btn ${activeTab === item.id ? 'is-active' : ''}" ${item.action} aria-current="${activeTab === item.id ? 'page' : 'false'}">
                ${item.icon}
                <span>${item.label}</span>
              </button>
            `).join('')}
          </nav>
        </aside>

        <main id="app-main" class="main-viewport">
          ${contentHtml}
        </main>

        <nav class="bottom-nav no-print" aria-label="Bottom tabs">
          ${mobileTabs.map((t) => `
            <button type="button" class="nav-tab-btn ${activeTab === t.id ? 'is-active' : ''}" data-tab="${t.id}" aria-current="${activeTab === t.id ? 'page' : 'false'}">
              ${t.icon}
              <span>${t.label}</span>
            </button>
          `).join('')}
        </nav>
      </div>
    </div>
  `;
}

export function subPageShell({ title, subtitle = '', eyebrow = '', backRoute = 'home', backLabel = 'Back', rightHtml = '', narrow = false, wide = false, activeSideNav = '', bodyHtml = '' }) {
  const unread = store.unreadNotificationCount();
  const containerClass = narrow ? 'page-container page-container--narrow' : wide ? 'page-container page-container--wide' : 'page-container';

  const innerContent = `
    <div class="${containerClass}">
      <div class="sub-header-bar no-print">
        ${navButtonHtml(backRoute, 'back', backLabel)}
        <div>${rightHtml}</div>
      </div>
      <div class="stack-lg">
        <div>
          ${eyebrow ? `<div class="eyebrow-label" style="margin-bottom:4px;">${esc(eyebrow)}</div>` : ''}
          <h1 class="hero-title">${esc(title)}</h1>
          ${subtitle ? `<p class="hero-subtitle" style="margin-top:4px;">${esc(subtitle)}</p>` : ''}
        </div>
        ${bodyHtml}
      </div>
    </div>
  `;

  if (store.state.onboardingComplete || store.state.isGuestMode || store.state.authToken) {
    return renderTabShell({ activeTab: activeSideNav, unreadCount: unread, contentHtml: innerContent });
  }

  return `
    <div class="app-frame">
      <header class="app-topbar no-print">
        <button type="button" style="border:none; background:transparent; padding:0;" data-nav="landing">
          ${brandRowHtml()}
        </button>
        <div></div>
      </header>
      <main id="app-main" class="main-viewport" style="padding-bottom:48px;">
        ${innerContent}
      </main>
    </div>
  `;
}
