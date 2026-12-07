import { TRACKS, onboardingSetupForTrack, panelInterviewersForStyle } from '../models.js';
import { store } from '../state.js';
import { esc, ICONS, stepTrailHtml, subPageShell, trackIcon } from '../ui.js';
import { createBackendSessionIfConnected } from '../api.js';
import { requestMicrophonePermission } from '../speech.js';

export function renderOnboardingType() {
  const selected = store.state.selectedTrack || 'job';
  return subPageShell({
    title: 'What are you preparing for?',
    subtitle: 'Choose a track to calibrate questions, tone, and coaching rubric.',
    backRoute: store.state.onboardingComplete ? 'home' : 'landing',
    wide: true,
    activeSideNav: 'practice',
    rightHtml: stepTrailHtml(1),
    bodyHtml: `
      <div class="track-grid">
        ${TRACKS.map((t) => `
          <button type="button" class="track-card ${selected === t.id ? 'is-selected' : ''}" data-track="${esc(t.id)}">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span class="track-dot" style="background:${t.color}18; color:${t.color};">${trackIcon(t.id)}</span>
              ${selected === t.id ? `<span class="pill pill--accent">Selected</span>` : ''}
            </div>
            <strong style="font-size:16px;">${esc(t.title)}</strong>
            <span class="hero-subtitle" style="font-size:13px;">${esc(t.desc)}</span>
          </button>
        `).join('')}
      </div>
      <div style="display:flex; justify-content:flex-end;">
        <button type="button" class="btn btn-primary" data-nav="onboarding-role">
          <span>Continue</span>
          ${ICONS.arrowRight}
        </button>
      </div>
    `,
  });
}

export function renderOnboardingRole() {
  const s = store.state;
  const setup = onboardingSetupForTrack(s.selectedTrack);
  const whenOptions = [
    { code: 'today', label: 'Today' },
    { code: 'this_week', label: 'This week' },
    { code: 'this_month', label: 'This month' },
    { code: 'exploring', label: 'Just practicing' },
  ];

  return subPageShell({
    title: setup.title.replace(/\n/g, ' '),
    subtitle: setup.subtitle,
    backRoute: 'onboarding-type',
    wide: true,
    activeSideNav: 'practice',
    rightHtml: stepTrailHtml(2),
    bodyHtml: `
      <form id="role-setup-form" class="setup-grid">
        <section class="card stack-md">
          <div class="grid-2">
            <div class="field-group">
              <label class="field-label" for="setup-role">${esc(setup.primaryLabel)}</label>
              <input id="setup-role" class="input" value="${esc(s.selectedRole)}" placeholder="${esc(setup.primaryPlaceholder)}" required>
            </div>
            <div class="field-group">
              <label class="field-label" for="setup-industry">${esc(setup.secondaryLabel)}</label>
              <input id="setup-industry" class="input" value="${esc(s.industry)}" placeholder="${esc(setup.secondaryPlaceholder)}">
            </div>
          </div>

          <div class="field-group">
            <span class="field-label">When's your interview?</span>
            <div class="segment-group" role="group" aria-label="Interview timeline">
              ${whenOptions.map((o) => `
                <button type="button" class="segment-btn ${s.interviewWhen === o.code ? 'is-active' : ''}" data-seg="interviewWhen" data-val="${esc(o.code)}">${esc(o.label)}</button>
              `).join('')}
            </div>
          </div>

          <div class="field-group">
            <span class="field-label">${esc(setup.levelLabel)}</span>
            <div class="segment-group">
              ${setup.levelOptions.map((lvl) => `
                <button type="button" class="segment-btn ${s.seniority === lvl ? 'is-active' : ''}" data-seg="seniority" data-val="${esc(lvl)}">${esc(lvl)}</button>
              `).join('')}
            </div>
          </div>

          <div class="grid-2">
            <div class="field-group">
              <span class="field-label">${esc(setup.askerLabel)}</span>
              <div class="segment-group">
                <button type="button" class="segment-btn ${s.interviewMode === 'SINGLE' ? 'is-active' : ''}" data-seg="interviewMode" data-val="SINGLE">Single</button>
                <button type="button" class="segment-btn ${s.interviewMode === 'PANEL' ? 'is-active' : ''}" data-seg="interviewMode" data-val="PANEL">Panel${store.hasPremiumAccess() ? '' : ' (Pro)'}</button>
              </div>
            </div>
            <div class="field-group">
              <span class="field-label">${esc(setup.difficultyLabel)}</span>
              <div class="segment-group">
                ${['Beginner', 'Realistic', 'Pressure'].map((d) => `
                  <button type="button" class="segment-btn ${s.difficulty === d ? 'is-active' : ''}" data-seg="difficulty" data-val="${esc(d)}">${esc(d)}</button>
                `).join('')}
              </div>
            </div>
          </div>

          <div class="field-group">
            <span class="field-label">${esc(setup.coachStyleLabel)}</span>
            <div class="segment-group">
              ${['Supportive', 'Balanced', 'Challenging'].map((st) => `
                <button type="button" class="segment-btn ${s.interviewerStyle === st ? 'is-active' : ''}" data-seg="interviewerStyle" data-val="${esc(st)}">${esc(st)}</button>
              `).join('')}
            </div>
          </div>

          <div class="field-group">
            <span class="field-label">${esc(setup.detailsTitle)} (Optional)</span>
            <div class="grid-2">
              <input id="setup-company-name" class="input" value="${esc(s.companyName)}" placeholder="${esc(setup.detailNamePlaceholder)}">
              <input id="setup-company-site" class="input" value="${esc(s.companyWebsite)}" placeholder="${esc(setup.detailLinkPlaceholder)}">
            </div>
            <textarea id="setup-company-ctx" class="textarea" rows="3" placeholder="${esc(setup.detailContextPlaceholder)}">${esc(s.companyContext)}</textarea>
          </div>
        </section>

        <aside class="stack-md">
          <div class="card card--lavender stack-md">
            <strong style="font-size:16px;">Session Preview</strong>
            <div class="interviewer-mini-card">
              <img src="${esc(store.interviewerFor().avatar)}" alt="${esc(store.interviewerFor().name)}">
              <div>
                <strong>${esc(store.interviewerFor().name)}</strong>
                <div class="hero-subtitle" style="font-size:12px;">${esc(store.interviewerFor().title)} · ${esc(s.interviewerStyle)}</div>
              </div>
            </div>
            <div style="font-size:13px; color:var(--text-secondary);">
              <div>Role: <strong style="color:var(--text-primary);">${esc(s.selectedRole)}</strong></div>
              <div style="margin-top:4px;">Difficulty: <strong style="color:var(--text-primary);">${esc(s.difficulty)}</strong></div>
            </div>
            <button type="submit" class="btn btn-primary btn-block">Continue ${ICONS.arrowRight}</button>
          </div>
        </aside>
      </form>
    `,
  });
}

export function renderMicPermission(ctx = {}) {
  const accepted = store.state.micConsentAccepted;
  return subPageShell({
    title: 'Microphone Permission',
    subtitle: 'Allow microphone access for live speech transcription, or use keyboard mode anytime.',
    backRoute: 'onboarding-role',
    narrow: true,
    activeSideNav: 'practice',
    rightHtml: stepTrailHtml(3),
    bodyHtml: `
      <div class="card stack-md" style="text-align:center; padding:28px 24px;">
        <div class="mic-halo" aria-hidden="true">${ICONS.mic}</div>
        <div class="card" style="text-align:left; background:var(--card-soft);">
          <strong style="font-size:14px;">Privacy-first audio capture</strong>
          <p class="hero-subtitle" style="font-size:13px; margin-top:4px;">
            Recording starts only when you click Answer Now. Speech stays in-browser via Web Speech API unless a remote backend is configured.
          </p>
        </div>
        <label class="consent-box">
          <input id="mic-consent-check" type="checkbox" ${accepted ? 'checked' : ''}>
          <span>I agree to audio transcription and AI coaching analysis for practice.</span>
        </label>
        ${ctx.error ? `<div class="banner banner--danger" role="alert">${esc(ctx.error)}</div>` : ''}
        <div class="stack-sm">
          <button type="button" id="btn-grant-mic" class="btn btn-primary btn-block" ${accepted ? '' : 'disabled'}>Grant Mic &amp; Continue</button>
          <button type="button" id="btn-skip-mic" class="btn btn-secondary btn-block" ${accepted ? '' : 'disabled'}>Continue with Keyboard / Text</button>
        </div>
      </div>
    `,
  });
}

export function renderEnteringRoom(ctx = {}) {
  const mode = store.effectiveInterviewMode();
  const isPanel = mode === 'PANEL';
  const people = isPanel
    ? panelInterviewersForStyle(store.state.interviewerStyle)
    : [store.interviewerFor()];
  const preparing = Boolean(ctx.preparing);

  return subPageShell({
    title: preparing ? 'Preparing your room...' : isPanel ? 'Your interview panel is ready' : `${people[0].name} is ready`,
    subtitle: `${store.state.selectedRole} · ${store.state.difficulty} · ${store.state.interviewerStyle} style`,
    backRoute: 'onboarding-role',
    narrow: true,
    activeSideNav: 'practice',
    rightHtml: stepTrailHtml(4),
    bodyHtml: `
      <div class="card stack-md">
        ${people.map((p) => `
          <div class="interviewer-mini-card">
            <img src="${esc(p.avatar)}" alt="${esc(p.name)}" style="width:60px; height:60px;">
            <div style="flex:1;">
              <strong style="font-size:16px;">${esc(p.name)}</strong>
              <div style="font-size:12px; color:var(--accent); font-weight:700;">${esc(p.title)}</div>
              <p class="hero-subtitle" style="font-size:12.5px; margin-top:3px;">${esc(p.bio)}</p>
            </div>
          </div>
        `).join('')}
        <button type="button" id="btn-join-room" class="btn btn-primary btn-block" ${preparing ? 'disabled' : ''}>
          ${preparing ? 'Preparing session...' : 'Enter Interview Room'} ${preparing ? '' : ICONS.arrowRight}
        </button>
      </div>
    `,
  });
}

export function attachOnboardingHandlers({ navigate, render, toast }) {
  document.querySelectorAll('[data-track]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.patch({ selectedTrack: btn.getAttribute('data-track') });
      render('onboarding-type');
    });
  });

  document.querySelectorAll('[data-seg]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-seg');
      const val = btn.getAttribute('data-val');
      if (key === 'interviewMode' && val === 'PANEL' && !store.hasPremiumAccess()) {
        toast('Panel mode requires Pro — preview in Subscription or App Settings.', 'info');
      }
      store.patch({ [key]: val });
      render('onboarding-role');
    });
  });

  const roleForm = document.getElementById('role-setup-form');
  if (roleForm) {
    roleForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const roleVal = document.getElementById('setup-role').value.trim();
      if (roleVal.length < 2) {
        toast('Please enter a target role.', 'error');
        return;
      }
      store.patch({
        selectedRole: roleVal,
        industry: document.getElementById('setup-industry').value.trim() || 'General Business',
        companyName: document.getElementById('setup-company-name').value.trim(),
        companyWebsite: document.getElementById('setup-company-site').value.trim(),
        companyContext: document.getElementById('setup-company-ctx').value.trim(),
        onboardingComplete: true,
      });
      navigate('mic-permission');
    });
  }

  const consentCheck = document.getElementById('mic-consent-check');
  if (consentCheck) {
    consentCheck.addEventListener('change', () => {
      store.patch({ micConsentAccepted: consentCheck.checked });
      const btnGrant = document.getElementById('btn-grant-mic');
      const btnSkip = document.getElementById('btn-skip-mic');
      if (btnGrant) btnGrant.disabled = !consentCheck.checked;
      if (btnSkip) btnSkip.disabled = !consentCheck.checked;
    });
  }

  async function beginPreparingRoom() {
    store.patch({ onboardingComplete: true });
    render('entering-room', { preparing: true });
    const remote = await createBackendSessionIfConnected();
    if (remote) {
      store.startNewSession(remote.questions, remote.sessionId);
    } else {
      store.startNewSession();
    }
    render('entering-room', { preparing: false });
  }

  const grantMic = document.getElementById('btn-grant-mic');
  if (grantMic) {
    grantMic.addEventListener('click', async () => {
      const res = await requestMicrophonePermission();
      if (!res.granted) {
        toast(res.reason, 'info');
      }
      await beginPreparingRoom();
    });
  }

  const skipMic = document.getElementById('btn-skip-mic');
  if (skipMic) {
    skipMic.addEventListener('click', async () => {
      await beginPreparingRoom();
    });
  }

  const joinRoom = document.getElementById('btn-join-room');
  if (joinRoom) {
    joinRoom.addEventListener('click', () => {
      if (!store.state.activeSessionId) {
        store.startNewSession();
      }
      navigate('interview');
    });
  }
}
