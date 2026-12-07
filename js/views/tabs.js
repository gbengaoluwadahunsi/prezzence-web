import { ROLES, resolvedPracticeStatus } from '../models.js';
import { store } from '../state.js';
import {
  esc,
  executiveIllustrationSvg,
  ICONS,
  jobSeekerIllustrationSvg,
  radialGaugeHtml,
  renderTabShell,
  trendChartSvgHtml,
} from '../ui.js';
import { sessionSkillBreakdown } from '../scoring.js';
import { createBackendSessionIfConnected } from '../api.js';

export function renderHomeTab() {
  const s = store.state;
  const completed = store.completedSessionCount();
  const score = store.readinessScore();
  const unread = store.unreadNotificationCount();
  const questions = store.questions();
  const hasIncomplete = Boolean(s.activeSessionId) && s.currentQuestionIndex < questions.length;
  const firstName = (s.userFullName || '').trim().split(/\s+/)[0] || 'there';

  const all = store.allHistory().filter((x) => x.score > 0);
  const jobAvg = all.length ? Math.round(all.reduce((acc, x) => acc + x.score, 0) / all.length) : 0;
  const execAvg = all.length ? Math.max(0, Math.min(100, jobAvg - 4)) : 0;

  const content = `
    <div class="page-container page-container--wide">
      <div class="stack-lg">
        <div>
          <h1 class="hero-title">Welcome back, ${esc(firstName)}</h1>
          <p class="hero-subtitle" style="margin-top:4px;">Get interview-ready with AI practice tailored to your goals.</p>
        </div>

        ${hasIncomplete ? `
          <section class="card card--lavender" style="display:flex; align-items:center; justify-content:space-between; gap:14px; flex-wrap:wrap;" aria-label="Resume incomplete session">
            <div style="display:flex; align-items:center; gap:12px;">
              <span class="history-icon-tile">${ICONS.play}</span>
              <div>
                <strong style="font-size:15.5px;">Resume in-progress interview</strong>
                <div class="hero-subtitle" style="font-size:13px;">
                  Question ${Math.min(s.currentQuestionIndex + 1, questions.length)} of ${questions.length} · ${esc(s.selectedRole)}
                </div>
              </div>
            </div>
            <div style="display:flex; gap:8px;">
              <button type="button" class="btn btn-primary btn-sm" data-nav="interview">Continue</button>
              <button type="button" class="btn btn-secondary btn-sm" data-action="restart-session">Start over</button>
            </div>
          </section>
        ` : ''}

        <section class="mode-split-grid">
          <div class="hero-mode-card hero-mode-card--seeker">
            <div class="hero-mode-copy">
              <span class="hero-mode-icon hero-mode-icon--seeker">${ICONS.briefcase}</span>
              <div>
                <h2 style="margin:0; font-size:21px; font-weight:800;">I'm a Job Seeker</h2>
                <p class="hero-subtitle" style="font-size:13.5px; margin-top:4px;">
                  Practice for job interviews, technical rounds, case studies, and promotions.
                </p>
              </div>
              <button type="button" class="btn btn-primary btn-sm" data-action="enter-job-seeker">
                <span>Enter Job Seeker Mode</span>
                ${ICONS.arrowRight}
              </button>
            </div>
            ${jobSeekerIllustrationSvg()}
          </div>

          <div class="hero-mode-card hero-mode-card--exec">
            <div class="hero-mode-copy">
              <span class="hero-mode-icon hero-mode-icon--exec">${ICONS.crown}</span>
              <div>
                <h2 style="margin:0; font-size:21px; font-weight:800;">I'm a CEO / Executive</h2>
                <p class="hero-subtitle" style="font-size:13.5px; margin-top:4px;">
                  Prepare for board interviews, investor pitches, media interviews, and leadership roles.
                </p>
              </div>
              <button type="button" class="btn btn-primary btn-sm" data-action="enter-executive">
                <span>Enter Executive Mode</span>
                ${ICONS.arrowRight}
              </button>
            </div>
            ${executiveIllustrationSvg()}
          </div>
        </section>

        <section class="progress-strip-card">
          <div style="display:flex; align-items:center; gap:20px;">
            <div>
              <h2 class="section-heading" style="font-size:17px;">Your Progress</h2>
              <p class="hero-subtitle" style="font-size:13px; margin-top:3px;">Interview Readiness</p>
            </div>
            ${radialGaugeHtml(score, { size: 78, stroke: 7, color: '#10B981', showZeroAsDash: completed === 0 })}
          </div>

          <div class="progress-strip-bars">
            <div class="skill-bar-row">
              <div class="skill-bar-head">
                <span style="color:var(--text-secondary);">Job Seeker</span>
                <strong class="mono-num">${score > 0 ? `${jobAvg}%` : '--'}</strong>
              </div>
              <div class="progress-track">
                <div class="progress-fill progress-fill--green" style="width:${score > 0 ? jobAvg : 0}%;"></div>
              </div>
            </div>
            <div class="skill-bar-row">
              <div class="skill-bar-head">
                <span style="color:var(--text-secondary);">Executive</span>
                <strong class="mono-num">${score > 0 ? `${execAvg}%` : '--'}</strong>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="width:${score > 0 ? execAvg : 0}%;"></div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  `;

  return renderTabShell({ activeTab: 'home', unreadCount: unread, contentHtml: content });
}

export function renderPracticeTab() {
  const s = store.state;
  const unread = store.unreadNotificationCount();
  const isExec = ['leadership', 'pitch', 'promotion'].includes((s.selectedTrack || '').toLowerCase());
  const interviewer = store.interviewerFor();

  const roleChoices = isExec
    ? ['Project Coordinator', 'CEO / Executive Board', 'VP of Engineering', 'Founder Investor Pitch', 'Department Head', ...ROLES]
    : [...ROLES, 'Frontend Developer', 'Product Manager'];
  const uniqueRoles = [...new Set(roleChoices)];

  const levelChoices = ['Junior', 'Mid', 'Senior', 'Executive'];
  const focusChoices = [
    { id: 'technical', label: 'Technical', icon: ICONS.code, tech: true, track: 'technical' },
    { id: 'behavioral', label: 'Behavioural', icon: ICONS.message, tech: false, track: 'behavioral' },
    { id: 'leadership', label: 'Leadership', icon: ICONS.layers, tech: true, track: 'leadership' },
    { id: 'mixed', label: 'Mixed', icon: ICONS.sliders, tech: true, track: isExec ? 'leadership' : 'job' },
  ];
  const activeFocus =
    s.selectedTrack === 'technical' ? 'technical' :
    s.selectedTrack === 'behavioral' ? 'behavioral' :
    s.selectedTrack === 'leadership' ? 'leadership' : 'mixed';

  const formatChoices = [
    { id: 'voice', label: 'Voice (Recommended)', icon: ICONS.mic },
    { id: 'video', label: 'Video', icon: ICONS.video },
    { id: 'text', label: 'Text', icon: ICONS.fileText },
  ];
  const activeFormat = s.practiceFormat || 'voice';

  const content = `
    <div class="page-container page-container--wide">
      <div class="sub-header-bar">
        <div style="display:flex; align-items:center; gap:14px;">
          <button type="button" class="back-inline-btn" data-tab="home">${ICONS.back}<span>Back</span></button>
          <h1 class="hero-title" style="font-size:24px;">Practice Interview</h1>
        </div>
        <div class="mode-toggle-pills" role="group" aria-label="Track mode">
          <button type="button" class="mode-pill-btn ${!isExec ? 'is-active' : ''}" data-set-mode="job">
            ${ICONS.briefcase}
            <span>Job Seeker</span>
          </button>
          <button type="button" class="mode-pill-btn ${isExec ? 'is-active' : ''}" data-set-mode="exec">
            ${ICONS.crown}
            <span>CEO / Executive</span>
          </button>
        </div>
      </div>

      <form id="practice-setup-form" class="setup-grid">
        <section class="card stack-md">
          <h2 class="section-heading">Set Up Your Interview Practice</h2>

          <div class="field-group">
            <label class="field-label" for="practice-role-select">Interview Type</label>
            <select id="practice-role-select" class="select">
              ${uniqueRoles.map((r) => `<option value="${esc(r)}" ${s.selectedRole === r ? 'selected' : ''}>${esc(r)}</option>`).join('')}
            </select>
          </div>

          <div class="field-group">
            <label class="field-label" for="practice-level-select">Experience Level</label>
            <select id="practice-level-select" class="select">
              ${levelChoices.map((lvl) => `<option value="${esc(lvl)}" ${s.seniority === lvl ? 'selected' : ''}>${esc(lvl)}</option>`).join('')}
            </select>
          </div>

          <div class="field-group">
            <span class="field-label">Interview Focus</span>
            <div class="focus-pills-row">
              ${focusChoices.map((f) => `
                <button type="button" class="choice-pill ${activeFocus === f.id ? 'is-active' : ''}" data-focus-track="${esc(f.track)}" data-focus-tech="${f.tech}">
                  ${f.icon}
                  <span>${esc(f.label)}</span>
                </button>
              `).join('')}
            </div>
          </div>

          <div class="field-group">
            <span class="field-label">Interview Format</span>
            <div class="format-pills-row">
              ${formatChoices.map((fmt) => `
                <button type="button" class="choice-pill ${activeFormat === fmt.id ? 'is-active' : ''}" data-practice-format="${esc(fmt.id)}">
                  ${fmt.icon}
                  <span>${esc(fmt.label)}</span>
                </button>
              `).join('')}
            </div>
          </div>

          <div class="grid-2">
            <div class="field-group">
              <label class="field-label" for="practice-company">Company / Context (Optional)</label>
              <input id="practice-company" class="input" value="${esc(s.companyName)}" placeholder="e.g. Stripe, Series A Board">
            </div>
            <div class="field-group">
              <span class="field-label">Session Length</span>
              <div class="segment-group">
                <button type="button" class="segment-btn ${s.sessionLength === 'quick' ? 'is-active' : ''}" data-seg-practice="sessionLength" data-val="quick">Quick (3 Qs)</button>
                <button type="button" class="segment-btn ${s.sessionLength !== 'quick' ? 'is-active' : ''}" data-seg-practice="sessionLength" data-val="standard">Full (5 Qs)</button>
              </div>
            </div>
          </div>
        </section>

        <aside class="stack-md">
          <section class="card stack-sm">
            <h2 class="section-heading" style="font-size:16px;">AI Interviewer</h2>
            <div class="interviewer-mini-card">
              <img src="${esc(interviewer.avatar)}" alt="${esc(interviewer.name)}">
              <div style="flex:1; min-width:0;">
                <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
                  <strong style="font-size:15px;">${esc(interviewer.name)}</strong>
                  <button type="button" class="btn btn-secondary btn-sm" data-action="cycle-interviewer">Change</button>
                </div>
                <div style="font-size:12px; color:var(--text-muted);">${esc(interviewer.title)} · ${esc(s.interviewerStyle)}</div>
                <p class="hero-subtitle" style="font-size:12.5px; margin-top:4px;">${esc(interviewer.bio)}</p>
              </div>
            </div>
          </section>

          <section class="card stack-sm">
            <h2 class="section-heading" style="font-size:16px;">Use My Resume <span style="font-weight:500; color:var(--text-muted); font-size:13px;">(Optional)</span></h2>
            ${s.resumeProfile ? `
              <div class="resume-chip">
                <div style="display:flex; align-items:center; gap:8px; min-width:0;">
                  <span style="color:var(--accent);">${ICONS.fileText}</span>
                  <div style="min-width:0;">
                    <strong style="display:block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(s.resumeProfile.fileName)}</strong>
                    <span style="font-size:11px; color:var(--text-muted);">Loaded into session context</span>
                  </div>
                </div>
                <button type="button" class="back-inline-btn" data-action="remove-resume" aria-label="Remove resume">${ICONS.close}</button>
              </div>
            ` : `
              <p class="hero-subtitle" style="font-size:12.5px;">Attach a TXT/MD resume or paste summary notes to tailor questions.</p>
              <button type="button" class="btn btn-secondary btn-sm" data-nav="resume-profile">Add / Manage Resume</button>
            `}
          </section>

          <button type="submit" class="btn btn-primary btn-block">
            <span>Start Interview</span>
            ${ICONS.arrowRight}
          </button>
        </aside>
      </form>
    </div>
  `;

  return renderTabShell({ activeTab: 'practice', unreadCount: unread, contentHtml: content });
}

export function renderProgressTab() {
  const s = store.state;
  const isExec = ['leadership', 'pitch', 'promotion'].includes((s.selectedTrack || '').toLowerCase());
  const all = store.allHistory();
  const preview = all.slice(0, 4);
  const scored = all.filter((item) => item.score > 0);
  const chrono = [...scored].reverse().map((item) => item.score);
  const avgScore = store.readinessScore();
  const unread = store.unreadNotificationCount();
  const delta = chrono.length >= 2 ? chrono[chrono.length - 1] - chrono[0] : 0;

  const latestScored = scored[0];
  const areaBreakdown = latestScored
    ? sessionSkillBreakdown(store.getSessionAnswers(latestScored.id), store.questionsForSession(latestScored.id))
    : [
        ['Clarity', 0],
        ['Relevance', 0],
        ['Structure', 0],
        ['Evidence', 0],
        ['Conciseness', 0],
      ];

  const content = `
    <div class="page-container page-container--wide">
      <div class="sub-header-bar">
        <div style="display:flex; align-items:center; gap:14px;">
          <button type="button" class="back-inline-btn" data-tab="practice">${ICONS.back}<span>Back to Practice</span></button>
        </div>
        <div class="mode-toggle-pills">
          <button type="button" class="mode-pill-btn ${isExec ? 'is-active' : ''}" data-progress-mode="exec">
            ${ICONS.crown}
            <span>CEO / Executive</span>
          </button>
          <button type="button" class="mode-pill-btn ${!isExec ? 'is-active' : ''}" data-progress-mode="job">
            ${ICONS.briefcase}
            <span>Job Seeker</span>
          </button>
        </div>
      </div>

      <div class="stack-lg">
        <h1 class="hero-title">${isExec ? 'Executive Interview Readiness' : 'Job Seeker Interview Readiness'}</h1>

        <div class="progress-3col">
          <section class="card stack-md" style="align-items:center; justify-content:center; text-align:center;">
            ${radialGaugeHtml(avgScore, { size: 132, stroke: 10, color: '#7C3AED', showZeroAsDash: scored.length === 0 })}
            <div class="stack-xs" style="align-items:center;">
              <strong style="font-size:15px;">Readiness Score</strong>
              <span class="delta-pill">
                ${delta > 0 ? `&uarr; +${delta}% overall` : scored.length > 0 ? `${scored.length} scored ${scored.length === 1 ? 'session' : 'sessions'}` : 'Complete 1 session'}
              </span>
            </div>
          </section>

          <section class="card stack-md">
            <h2 class="section-heading" style="font-size:16px;">Readiness by Area</h2>
            <div class="stack-sm">
              ${areaBreakdown.map(([label, val]) => `
                <div class="skill-bar-row">
                  <div class="skill-bar-head">
                    <span>${esc(label)}</span>
                    <span class="mono-num">${val}%</span>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill" style="width:${val}%; background:#7C3AED;"></div>
                  </div>
                </div>
              `).join('')}
            </div>
            ${chrono.length >= 2 ? trendChartSvgHtml(chrono.slice(-8)) : ''}
          </section>

          <section class="card stack-md">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <h2 class="section-heading" style="font-size:16px;">Practice History</h2>
              ${all.length ? `<button type="button" class="link-btn" style="font-size:12.5px;" data-nav="history">View All</button>` : ''}
            </div>
            ${preview.length === 0
              ? `<p class="hero-subtitle" style="font-size:13px;">No completed interviews yet. Start a practice session to track progress.</p>`
              : `<div class="stack-xs">${preview.map((item) => renderSessionListRow(item, false)).join('')}</div>`}
          </section>
        </div>
      </div>
    </div>
  `;

  return renderTabShell({ activeTab: 'progress', unreadCount: unread, contentHtml: content });
}

export function renderProfileTab() {
  const s = store.state;
  const fullName = (s.userFullName || 'Guest User').trim();
  const initials = fullName.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || 'PR';
  const email = s.userEmail || 'Local Demo Profile';
  const planLabel = store.hasPremiumAccess() ? 'Pro Member' : 'Free Plan';
  const all = store.allHistory();
  const avgScore = store.readinessScore();
  const minutes = store.practiceMinutes();
  const unread = store.unreadNotificationCount();

  const content = `
    <div class="page-container">
      <div class="stack-lg">
        <section class="card" style="display:flex; align-items:center; gap:16px; flex-wrap:wrap;">
          <div class="user-avatar-btn" style="width:62px; height:62px; font-size:21px;">${esc(initials)}</div>
          <div style="flex:1; min-width:180px;">
            <strong style="font-size:20px; display:block;">${esc(fullName)}</strong>
            <div class="hero-subtitle" style="font-size:13px;">${esc(email)}</div>
            <div style="margin-top:8px; display:flex; gap:8px; flex-wrap:wrap;">
              <span class="pill pill--accent">${esc(planLabel)}</span>
              ${!store.hasPremiumAccess() ? `<button type="button" class="pill pill--success" style="border:none;" data-nav="paywall">Upgrade to Pro</button>` : ''}
            </div>
          </div>
          <div style="display:flex; gap:18px; text-align:center;">
            <div><strong class="mono-num" style="font-size:20px; display:block;">${all.length}</strong><span class="hero-subtitle" style="font-size:12px;">Sessions</span></div>
            <div><strong class="mono-num" style="font-size:20px; display:block;">${avgScore}%</strong><span class="hero-subtitle" style="font-size:12px;">Readiness</span></div>
            <div><strong class="mono-num" style="font-size:20px; display:block;">${minutes}m</strong><span class="hero-subtitle" style="font-size:12px;">Practice</span></div>
          </div>
        </section>

        <div class="grid-2">
          <section class="card stack-sm">
            <h2 class="section-heading" style="font-size:16px;">Weekly Practice Goal</h2>
            <form id="goal-form" style="display:flex; gap:8px;">
              <input id="weekly-goal-input" class="input" value="${esc(s.weeklyGoal)}" placeholder="e.g. 3 sessions / week">
              <button type="submit" class="btn btn-primary btn-sm">Save</button>
            </form>
          </section>

          <section class="card card--lavender stack-sm">
            <h2 class="section-heading" style="font-size:16px;">Resume Hub</h2>
            <p class="hero-subtitle" style="font-size:13px;">
              ${s.resumeProfile ? `Loaded: ${esc(s.resumeProfile.fileName)}` : 'Upload a TXT/MD resume or paste text to personalize questions.'}
            </p>
            <div class="btn-row">
              <button type="button" class="btn btn-primary btn-sm" data-nav="resume-profile">${s.resumeProfile ? 'Manage Resume' : 'Add Resume'}</button>
              ${s.resumeProfile ? `<button type="button" class="btn btn-danger btn-sm" data-action="remove-resume">Remove</button>` : ''}
            </div>
          </section>
        </div>

        <section class="settings-group">
          <button type="button" class="settings-row" data-nav="account"><div><strong>Account Details</strong><div class="hero-subtitle" style="font-size:12px;">Name, email, and interview focus</div></div>${ICONS.chevron}</button>
          <div class="settings-divider"></div>
          <button type="button" class="settings-row" data-nav="settings"><div><strong>All Settings &amp; Diagnostics</strong><div class="hero-subtitle" style="font-size:12px;">Speech language, accessibility, backend &amp; QA</div></div>${ICONS.chevron}</button>
          <div class="settings-divider"></div>
          <button type="button" class="settings-row" data-nav="privacy"><div><strong>Privacy &amp; Data Export</strong><div class="hero-subtitle" style="font-size:12px;">Download JSON or clear data</div></div>${ICONS.chevron}</button>
        </section>

        <button type="button" class="btn btn-danger btn-block" data-action="sign-out">Sign out</button>
      </div>
    </div>
  `;

  return renderTabShell({ activeTab: 'profile', unreadCount: unread, contentHtml: content });
}

export function renderSessionListRow(session, allowDelete = false) {
  const statusLabel = resolvedPracticeStatus(session);
  return `
    <div class="history-item-row">
      <button type="button" class="history-item-btn" data-open-report="${esc(session.id)}">
        <span class="history-icon-tile">${ICONS.briefcase}</span>
        <div style="flex:1; min-width:0;">
          <strong style="display:block; font-size:13.5px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(session.role)}</strong>
          <span class="hero-subtitle" style="font-size:12px;">
            ${esc(session.date)}
            ${session.score > 0 ? `<strong style="color:var(--success-text);"> · ${session.score}%</strong>` : ` · ${esc(statusLabel)}`}
          </span>
        </div>
        <span style="color:var(--text-muted);">${ICONS.chevron}</span>
      </button>
      ${allowDelete ? `<button type="button" class="icon-circle-btn icon-circle-btn--danger" style="width:32px; height:32px;" data-delete-session="${esc(session.id)}" aria-label="Delete session">${ICONS.trash}</button>` : ''}
    </div>
  `;
}

export function attachTabHandlers({ navigate, render, toast }) {
  document.querySelectorAll('[data-action="new-session-flow"]').forEach((btn) => {
    btn.addEventListener('click', () => navigate('practice'));
  });

  document.querySelectorAll('[data-action="restart-session"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.resetActiveSession();
      navigate('practice');
    });
  });

  document.querySelectorAll('[data-set-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = btn.getAttribute('data-set-mode');
      store.patch({ selectedTrack: m === 'exec' ? 'leadership' : 'job' });
      render('practice');
    });
  });

  document.querySelectorAll('[data-progress-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = btn.getAttribute('data-progress-mode');
      store.patch({ selectedTrack: m === 'exec' ? 'leadership' : 'job' });
      render('progress');
    });
  });

  document.querySelectorAll('[data-focus-track]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.patch({
        selectedTrack: btn.getAttribute('data-focus-track'),
        includeTechnical: btn.getAttribute('data-focus-tech') === 'true',
      });
      render('practice');
    });
  });

  document.querySelectorAll('[data-practice-format]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.patch({ practiceFormat: btn.getAttribute('data-practice-format') });
      render('practice');
    });
  });

  document.querySelectorAll('[data-seg-practice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.patch({ [btn.getAttribute('data-seg-practice')]: btn.getAttribute('data-val') });
      render('practice');
    });
  });

  document.querySelectorAll('[data-action="cycle-interviewer"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const order = ['Balanced', 'Supportive', 'Challenging'];
      const curIdx = order.indexOf(store.state.interviewerStyle);
      const next = order[(curIdx + 1) % order.length];
      store.patch({ interviewerStyle: next });
      render('practice');
    });
  });

  const practiceForm = document.getElementById('practice-setup-form');
  if (practiceForm) {
    practiceForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const roleVal = document.getElementById('practice-role-select').value;
      const lvlVal = document.getElementById('practice-level-select').value;
      const companyVal = document.getElementById('practice-company').value.trim();
      store.patch({
        selectedRole: roleVal,
        seniority: lvlVal,
        companyName: companyVal,
        onboardingComplete: true,
      });
      const remote = await createBackendSessionIfConnected();
      if (remote) {
        store.startNewSession(remote.questions, remote.sessionId);
      } else {
        store.startNewSession();
      }
      navigate('interview');
    });
  }

  document.querySelectorAll('[data-open-report]').forEach((btn) => {
    btn.addEventListener('click', () => {
      navigate('report', { sessionId: btn.getAttribute('data-open-report') });
    });
  });

  document.querySelectorAll('[data-delete-session]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-delete-session');
      store.deleteSession(id);
      render(store.state.currentTab || 'progress');
      toast('Session deleted.', 'info');
    });
  });

  document.querySelectorAll('[data-action="remove-resume"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.patch({ resumeProfile: null });
      render(store.state.currentTab || 'practice');
      toast('Resume context removed.', 'info');
    });
  });

  const goalForm = document.getElementById('goal-form');
  if (goalForm) {
    goalForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = document.getElementById('weekly-goal-input').value.trim();
      store.patch({ weeklyGoal: val });
      toast('Weekly goal saved.', 'success');
    });
  }

  document.querySelectorAll('[data-action="sign-out"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.signOut();
      navigate('landing');
    });
  });
}
