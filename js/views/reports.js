import { ROLES, questionsFor } from '../models.js';
import { store } from '../state.js';
import { esc, ICONS, radialGaugeHtml, subPageShell } from '../ui.js';
import { formatTranscriptForDisplay, sessionScore, sessionSkillBreakdown, substantiveAnswerCount } from '../scoring.js';
import { renderSessionListRow } from './tabs.js';

export function renderSessionReport(ctx = {}) {
  const history = store.allHistory();
  const sessionId = ctx.sessionId || history[0]?.id || '';
  const activeTab = ctx.reportTab || 'overview';

  const summary = history.find((s) => s.id === sessionId) || {
    id: sessionId,
    role: store.state.selectedRole,
    date: 'Today',
    score: 0,
    answered: 0,
    total: 0,
  };

  const questions = store.questionsForSession(sessionId);
  const answers = store.getSessionAnswers(sessionId);
  const total = Math.max(questions.length, answers.length, summary.total || 0);
  const substantive = substantiveAnswerCount(answers);
  const score = answers.length ? sessionScore(answers) : summary.score || 0;
  const hasSignal = substantive > 0 && score > 0;
  const breakdown = sessionSkillBreakdown(answers, questions);

  const scoredHistory = history.filter((x) => x.score > 0);
  const prevSession = scoredHistory.length >= 2 ? scoredHistory[1] : null;
  const delta = hasSignal && prevSession ? score - prevSession.score : 0;

  const coachSummary = !hasSignal
    ? 'Complete questions with clear spoken or typed answers to unlock a full AI summary, skill breakdown, and coaching recommendations.'
    : score >= 75
      ? 'A strong performance overall. You demonstrated solid clarity, relevance, and structured problem-solving. Focus on quantifying impact even further.'
      : 'Good foundation overall. Tightening your Situation/Task setup and ending every story with concrete metrics will lift your score cleanly.';

  const sortedSkills = [...breakdown].sort((a, b) => b[1] - a[1]);
  const strengths = hasSignal && sortedSkills.length
    ? [
        `Strong ${sortedSkills[0][0].toLowerCase()} (${sortedSkills[0][1]}%) across your responses`,
        sortedSkills[1] ? `Clear ${sortedSkills[1][0].toLowerCase()} (${sortedSkills[1][1]}%) and professional delivery` : 'Consistent engagement with interview prompts',
        'Relevant role examples with clear structure',
      ]
    : ['Complete a session with voice or typed responses to surface top strengths.'];

  const improvements = hasSignal && sortedSkills.length
    ? [
        `Raise ${sortedSkills[sortedSkills.length - 1][0].toLowerCase()} (${sortedSkills[sortedSkills.length - 1][1]}%) with concrete numbers and tradeoffs`,
        'Lead with a 1-sentence Situation/Task before diving into Action',
        'Use personal ownership ("I decided...") and measurable results',
      ]
    : ['Aim for at least ~14 meaningful words per answer using the STAR structure.'];

  const reportItems = questions.map((q, idx) => {
    const ans = answers[idx];
    return {
      index: idx + 1,
      question: q.text,
      score: ans?.score || 0,
      transcript: formatTranscriptForDisplay(ans?.transcript || ''),
      feedback: ans?.feedback || 'Not answered yet.',
    };
  });

  const tabsHtml = `
    <div class="report-tabs no-print" role="tablist" aria-label="Feedback views">
      <button type="button" class="report-tab-btn ${activeTab === 'overview' ? 'is-active' : ''}" data-report-tab="overview" data-session-id="${esc(sessionId)}">Overview</button>
      <button type="button" class="report-tab-btn ${activeTab === 'breakdown' ? 'is-active' : ''}" data-report-tab="breakdown" data-session-id="${esc(sessionId)}">Question Breakdown</button>
      <button type="button" class="report-tab-btn ${activeTab === 'transcript' ? 'is-active' : ''}" data-report-tab="transcript" data-session-id="${esc(sessionId)}">Transcript</button>
    </div>
  `;

  let tabBody = '';
  if (activeTab === 'breakdown') {
    tabBody = `
      <section class="card stack-md">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div>
            <h2 class="section-heading">Question Breakdown</h2>
            <p class="hero-subtitle" style="font-size:13px;">All ${total} prompts scored individually.</p>
          </div>
        </div>
        <div class="stack-sm">
          ${reportItems.map((item) => `
            <div class="card" style="background:var(--card-soft); padding:16px;">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
                <strong style="font-size:13px; color:var(--accent);">Question ${item.index}</strong>
                <span class="pill ${item.score >= 70 ? 'pill--success' : item.score > 0 ? 'pill--warning' : ''}">${item.score > 0 ? `${item.score}%` : 'No response'}</span>
              </div>
              <p style="margin:6px 0; font-size:15px; font-weight:700;">${esc(item.question)}</p>
              ${item.score > 0 ? `<p style="margin:4px 0 0; font-size:13px; color:var(--success-text);">${esc(item.feedback)}</p>` : `<p class="hero-subtitle" style="font-size:13px;">Not answered yet.</p>`}
            </div>
          `).join('')}
        </div>
      </section>
    `;
  } else if (activeTab === 'transcript') {
    tabBody = `
      <section class="card stack-md">
        <div>
          <h2 class="section-heading">Full Session Transcript</h2>
          <p class="hero-subtitle" style="font-size:13px;">Recorded and typed responses from this session.</p>
        </div>
        <div class="stack-sm">
          ${reportItems.map((item) => `
            <div class="card" style="background:var(--card-soft); padding:16px;">
              <strong style="font-size:13px; color:var(--accent);">Q${item.index}: ${esc(item.question)}</strong>
              <p style="margin:8px 0 0; font-size:13.5px; line-height:1.6; color:var(--text-primary);">${esc(item.transcript)}</p>
            </div>
          `).join('')}
        </div>
      </section>
    `;
  } else {
    tabBody = `
      <div class="feedback-top-grid">
        <section class="card stack-md" style="align-items:center; justify-content:center; text-align:center;">
          ${radialGaugeHtml(hasSignal ? score : 0, { size: 126, stroke: 10, color: '#10B981', showZeroAsDash: !hasSignal })}
          <div class="stack-xs" style="align-items:center;">
            <strong style="font-size:15.5px;">Overall Score</strong>
            <span class="delta-pill">
              ${delta > 0 ? `&uarr; +${delta}% from last practice` : hasSignal ? `${substantive}/${total} questions scored` : 'Needs spoken/typed answers'}
            </span>
          </div>
        </section>

        <section class="card stack-sm" style="justify-content:center;">
          ${breakdown.length
            ? breakdown.map(([label, val]) => `
                <div class="skill-bar-row">
                  <div class="skill-bar-head">
                    <span style="color:var(--text-secondary);">${esc(label)}</span>
                    <strong class="mono-num">${val}%</strong>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill progress-fill--green" style="width:${val}%;"></div>
                  </div>
                </div>
              `).join('')
            : `<p class="hero-subtitle" style="font-size:13.5px;">Answer questions in an interview session to unlock 5-dimension skill metrics.</p>`}
        </section>

        <section class="card card--lavender stack-sm" style="justify-content:space-between;">
          <div class="stack-sm">
            <div style="display:flex; align-items:center; gap:8px; color:var(--accent);">
              ${ICONS.sparkles}
              <h2 class="section-heading" style="font-size:16px;">AI Summary</h2>
            </div>
            <p class="hero-subtitle" style="font-size:13.5px; line-height:1.6;">${esc(coachSummary)}</p>
          </div>
          <div class="btn-row no-print" style="margin-top:8px;">
            <button type="button" class="btn btn-secondary btn-sm" data-action="share-report" data-role="${esc(summary.role)}" data-score="${score}">
              ${ICONS.share}
              <span>Share</span>
            </button>
            <button type="button" class="btn btn-secondary btn-sm" data-action="export-pdf">
              ${ICONS.download}
              <span>Export PDF</span>
            </button>
          </div>
        </section>
      </div>

      <div class="grid-2">
        <section class="card stack-sm">
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="color:var(--success);">${ICONS.checkCircle}</span>
            <h2 class="section-heading" style="font-size:16px;">Top Strengths</h2>
          </div>
          <ul class="checklist-ul">
            ${strengths.map((item) => `
              <li>
                <span style="color:var(--success); flex-shrink:0; margin-top:2px;">${ICONS.check}</span>
                <span>${esc(item)}</span>
              </li>
            `).join('')}
          </ul>
        </section>

        <section class="card stack-sm">
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="color:var(--warning);">${ICONS.alertCircle}</span>
            <h2 class="section-heading" style="font-size:16px;">Areas to Improve</h2>
          </div>
          <ul class="checklist-ul">
            ${improvements.map((item) => `
              <li>
                <span style="color:var(--warning); flex-shrink:0; margin-top:2px;">${ICONS.alertCircle}</span>
                <span>${esc(item)}</span>
              </li>
            `).join('')}
          </ul>
        </section>
      </div>
    `;
  }

  return subPageShell({
    title: 'Interview Feedback',
    subtitle: `${summary.role} · ${total} questions · ${summary.date}`,
    backRoute: 'practice',
    backLabel: 'Back to Practice',
    wide: true,
    activeSideNav: 'feedback',
    rightHtml: tabsHtml,
    bodyHtml: `
      ${tabBody}
      <div class="btn-row no-print" style="max-width:460px;">
        <button type="button" class="btn btn-primary btn-sm" data-nav="practice">Practice Again</button>
        <button type="button" class="btn btn-secondary btn-sm" data-tab="progress">View Progress Trends</button>
      </div>
    `,
  });
}

export function renderHistoryScreen() {
  const all = store.allHistory();
  return subPageShell({
    title: 'Practice History',
    subtitle: `${all.length} saved practice ${all.length === 1 ? 'session' : 'sessions'}`,
    backRoute: 'progress',
    backLabel: 'Back to Progress',
    activeSideNav: 'progress',
    bodyHtml: all.length === 0
      ? `<div class="card"><strong>No sessions yet</strong><p class="hero-subtitle" style="font-size:13px; margin-top:4px;">Start a practice session to see history here.</p></div>`
      : `<div class="stack-sm">${all.map((s) => renderSessionListRow(s, true)).join('')}</div>`,
  });
}

export function renderQuestionsPicker(ctx = {}) {
  const role = ctx.role || store.state.selectedRole || ROLES[0];
  const activeRole = ROLES.includes(role) ? role : ROLES[0];
  const questions = questionsFor(activeRole, store.state.interviewerStyle, 'deep');

  return subPageShell({
    title: 'Scenarios & Question Bank',
    subtitle: 'Pick a target role, choose any prompt, and launch straight into the interview room.',
    backRoute: 'home',
    backLabel: 'Back to Home',
    wide: true,
    activeSideNav: 'scenarios',
    bodyHtml: `
      <div class="role-chip-bar" role="tablist" aria-label="Filter by role">
        ${ROLES.map((r) => `
          <button type="button" class="btn btn-sm ${r === activeRole ? 'btn-primary' : 'btn-secondary'}" data-picker-role="${esc(r)}">${esc(r)}</button>
        `).join('')}
      </div>
      <div class="grid-2">
        ${questions.map((q, idx) => `
          <button type="button" class="question-bank-card" data-pick-question="${idx}" data-pick-role="${esc(activeRole)}">
            <div style="display:flex; justify-content:space-between; align-items:center; width:100%;">
              <span class="pill pill--accent">${esc(q.type.toUpperCase())}</span>
              <span style="color:var(--accent); font-size:12.5px; font-weight:700; display:inline-flex; align-items:center; gap:4px;">Start ${ICONS.arrowRight}</span>
            </div>
            <p style="margin:10px 0 0; font-size:14.5px; line-height:1.5; font-weight:600; color:var(--text-primary);">${esc(q.text)}</p>
          </button>
        `).join('')}
      </div>
    `,
  });
}

export function attachReportHandlers({ navigate, render, toast }) {
  document.querySelectorAll('[data-report-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      render('report', {
        sessionId: btn.getAttribute('data-session-id'),
        reportTab: btn.getAttribute('data-report-tab'),
      });
    });
  });

  document.querySelectorAll('[data-action="share-report"]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const role = btn.getAttribute('data-role');
      const score = btn.getAttribute('data-score');
      const text = `I just scored ${score}% practicing a ${role} interview on Prezzence AI!`;
      if (navigator.share) {
        try {
          await navigator.share({ title: 'Prezzence Score', text });
          return;
        } catch { /* fall through */ }
      }
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(text).catch(() => {});
      }
      toast('Score summary copied to clipboard!', 'success');
    });
  });

  document.querySelectorAll('[data-action="export-pdf"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      window.print();
    });
  });

  document.querySelectorAll('[data-picker-role]').forEach((btn) => {
    btn.addEventListener('click', () => {
      render('questions-picker', { role: btn.getAttribute('data-picker-role') });
    });
  });

  document.querySelectorAll('[data-pick-question]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-pick-question')) || 0;
      const role = btn.getAttribute('data-pick-role');
      const list = questionsFor(role, store.state.interviewerStyle, 'deep');
      store.patch({ selectedRole: role, onboardingComplete: true });
      store.startNewSession(list);
      store.patch({ currentQuestionIndex: idx });
      navigate('interview');
    });
  });
}
