import { panelInterviewersForStyle, resolvedLearnMoreTopic, resolvedLearnMoreUrl } from '../models.js';
import { store } from '../state.js';
import { esc, ICONS, radialGaugeHtml, renderTabShell } from '../ui.js';
import { scoreAnswer } from '../api.js';
import { formatTranscriptForDisplay } from '../scoring.js';
import { createSpeechRecognizer, isSpeechRecognitionSupported, speakText, stopSpeaking } from '../speech.js';
import { mountTalkingAvatar, stopAvatarLoop, triggerAvatarWordPulse } from '../avatar.js';

let roomState = {
  phase: 'asking', // 'asking' | 'answering' | 'processing' | 'result' | 'model' | 'paused'
  speaking: false,
  recording: false,
  elapsedSec: 0,
  transcript: '',
  clarifyNote: '',
  error: '',
  result: null,
  timerId: null,
  recognizer: null,
};

function clearRoomTimers() {
  if (roomState.timerId) {
    clearInterval(roomState.timerId);
    roomState.timerId = null;
  }
  if (roomState.recognizer) {
    roomState.recognizer.stop();
    roomState.recognizer = null;
  }
  stopSpeaking();
  stopAvatarLoop();
}

export function resetRoomState() {
  clearRoomTimers();
  roomState = {
    phase: 'asking',
    speaking: false,
    recording: false,
    elapsedSec: 0,
    transcript: '',
    clarifyNote: '',
    error: '',
    result: null,
    timerId: null,
    recognizer: null,
  };
}

function formatDuration(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function wordCountOf(text) {
  const trimmed = String(text || '').trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function highlightStarHtml(text) {
  const escaped = esc(text);
  return escaped.replace(/\[(Situation|Task|Action|Result)\]/gi, (_, tag) => {
    const key = tag.toLowerCase();
    return `<span class="star-tag star-tag--${key}">${esc(tag)}</span>`;
  });
}

export function renderInterviewRoom() {
  const questions = store.questions();
  const idx = Math.max(0, Math.min(store.state.currentQuestionIndex, questions.length - 1));
  const question = questions[idx];
  const interviewer = store.interviewerFor(question);
  const isPanel = store.effectiveInterviewMode() === 'PANEL';
  const panelPeople = isPanel ? panelInterviewersForStyle(store.state.interviewerStyle) : [interviewer];
  const words = wordCountOf(roomState.transcript);
  const progressPct = Math.round(((idx + 1) / questions.length) * 100);

  const tipsList = [
    'Use the STAR (Situation, Task, Action, Result) framework.',
    'Focus on your specific decisions ("I implemented...") and impact.',
    'Mention tools, tradeoffs, or measurable results where possible.',
  ];

  const content = `
    <div class="page-container page-container--wide interview-page">
      <div class="interview-session-header">
        <div class="interview-header-left">
          <button type="button" class="icon-circle-btn interview-back-btn" data-action="exit-interview" aria-label="Back to practice">${ICONS.back}</button>
          <div class="interview-title-block">
            <span class="interview-kicker"><span class="pulse-dot" style="background:var(--danger);"></span>Live interview</span>
            <h1 class="interview-title">${esc(store.state.selectedRole)}</h1>
            <span class="interview-sub">${esc(question.type)} · Question ${idx + 1} of ${questions.length}</span>
          </div>
        </div>
        <span id="rec-timer" class="timer-pill" aria-label="Session timer">
          ${ICONS.clock}
          <span>${formatDuration(roomState.elapsedSec)}</span>
        </span>
      </div>

      <div class="studio-grid">
        <div class="studio-stage-wrap">
          ${roomState.phase === 'processing' ? `
            <section class="video-stage video-stage-processing">
              <div class="waveform" aria-hidden="true">
                ${Array.from({ length: 18 }, (_, i) => `<div class="waveform-bar" style="animation-delay:${(i * 0.05).toFixed(2)}s;"></div>`).join('')}
              </div>
              <h2 style="margin:16px 0 6px; font-size:22px; color:#fff;">Scoring your response...</h2>
              <p style="margin:0; font-size:13.5px; color:#CBD5E1;">Evaluating Clarity, Relevance, STAR Structure, Evidence, and Conciseness.</p>
            </section>
          ` : `
            <section class="video-stage ${roomState.speaking ? 'is-speaking' : ''} ${roomState.phase === 'answering' ? 'is-answering' : ''}">
              <canvas id="interviewer-canvas" class="video-stage-canvas" data-interviewer-id="${esc(interviewer.id)}" role="img" aria-label="${esc(interviewer.name)}, ${esc(interviewer.title)}"></canvas>

              <div class="video-name-pill" id="speaker-pill">
                <img class="speaker-thumb" src="${esc(interviewer.avatar)}" alt="" aria-hidden="true">
                <span class="speaker-meta">
                  <strong>${esc(interviewer.name)}</strong>
                  <span>AI Interviewer · ${esc(interviewer.title)}</span>
                </span>
                <span class="mini-eq" style="display:${roomState.speaking ? 'inline-flex' : 'none'};" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
                <span class="pulse-dot" style="display:${roomState.speaking ? 'none' : 'inline-block'};" aria-hidden="true"></span>
              </div>

              <div class="video-status-pill" id="video-status" data-state="${roomState.phase === 'answering' ? 'answering' : roomState.speaking ? 'speaking' : 'ready'}" aria-live="polite">
                <span class="status-dot" aria-hidden="true"></span>
                <span id="video-status-text">${roomState.phase === 'answering' ? 'You are speaking' : roomState.speaking ? 'Interviewer speaking' : 'Ready for your answer'}</span>
              </div>

              <div class="call-controls-bar" role="toolbar" aria-label="Session controls">
                <button type="button" class="call-ctrl-btn ${roomState.phase === 'answering' ? 'is-active' : ''}" data-action="${roomState.phase === 'answering' ? 'finish-answer' : 'answer-now'}" title="${roomState.phase === 'answering' ? 'Finish & Score' : 'Answer Now'}" aria-label="Microphone">
                  ${ICONS.mic}
                </button>
                <button type="button" class="call-ctrl-btn" data-action="repeat-question" title="Repeat question" aria-label="Repeat question">
                  ${ICONS.volume}
                </button>
                <button type="button" class="call-ctrl-btn" data-action="clarify-question" title="Show STAR cue" aria-label="Show STAR cue">
                  ${ICONS.lightbulb}
                </button>
                <button type="button" class="call-ctrl-btn call-ctrl-btn--hangup" data-action="pause-interview" title="Pause or leave session" aria-label="Pause interview">
                  ${ICONS.phoneOff}
                </button>
                <button type="button" class="call-ctrl-btn" data-nav="device-qa" title="Audio & Device diagnostics" aria-label="Settings">
                  ${ICONS.settings}
                </button>
              </div>
            </section>
          `}

          ${isPanel ? `
            <div class="panel-strip" aria-label="Interview panel members">
              ${panelPeople.map((p) => `
                <div class="panel-member-pill ${p.id === interviewer.id ? 'is-active' : ''}">
                  <img src="${esc(p.avatar)}" alt="${esc(p.name)}">
                  <span>${esc(p.name)} · ${esc(p.title)}</span>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>

        <div class="studio-side">
        <aside class="card question-panel-card">
          <div class="stack-md">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                <strong style="font-size:14.5px; color:var(--accent);">Question ${idx + 1} of ${questions.length}</strong>
                <span class="pill pill--accent">${esc(question.type)}</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="width:${progressPct}%;"></div>
              </div>
            </div>

            <p style="margin:4px 0 0; font-size:18px; line-height:1.48; font-weight:700; letter-spacing:-0.015em; color:var(--text-primary);">
              ${esc(question.text)}
            </p>

            <div class="tips-box">
              <div class="tips-box-head">
                <span style="color:var(--warning);">${ICONS.lightbulb}</span>
                <span>Tips</span>
              </div>
              <ul>
                ${roomState.clarifyNote ? `<li><strong>Coach Cue:</strong> ${esc(roomState.clarifyNote)}</li>` : ''}
                ${tipsList.map((tip) => `<li>${esc(tip)}</li>`).join('')}
              </ul>
            </div>
          </div>

          <div class="question-panel-actions">
            ${roomState.phase === 'asking' ? `
              <div class="stack-sm">
                <button type="button" class="btn btn-primary btn-block" data-action="answer-now">
                  ${ICONS.mic}
                  <span>Answer Now</span>
                </button>
                <div class="btn-row">
                  <button type="button" class="btn btn-secondary btn-sm" data-action="repeat-question">${ICONS.volume}<span>Repeat</span></button>
                  <button type="button" class="btn btn-secondary btn-sm" data-action="clarify-question">${ICONS.lightbulb}<span>STAR Cue</span></button>
                  <button type="button" class="btn btn-secondary btn-sm" data-action="pause-interview">${ICONS.pause}<span>Pause</span></button>
                </div>
              </div>
            ` : ''}

            ${roomState.phase === 'answering' ? `
              <div class="stack-sm">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <span style="display:inline-flex; align-items:center; gap:6px; font-size:12.5px; font-weight:700; color:${roomState.recording ? 'var(--danger)' : 'var(--accent)'};">
                    <span class="pulse-dot" style="background:${roomState.recording ? 'var(--danger)' : 'var(--accent)'};"></span>
                    ${roomState.recording ? 'Listening via Microphone' : 'Typed / Ready Mode'}
                  </span>
                  <span id="word-count-badge" class="mono-num" style="font-size:11.5px; color:${words >= 14 ? 'var(--success-text)' : 'var(--text-muted)'};">
                    ${words} words ${words >= 14 ? '· Good signal' : '· Aim 14+'}
                  </span>
                </div>

                ${roomState.error ? `<div class="banner banner--danger" style="font-size:12.5px;">${esc(roomState.error)}</div>` : ''}

                <label class="sr-only" for="answer-transcript">Your Answer Transcript</label>
                <textarea id="answer-transcript" class="textarea" rows="6" placeholder="Speak into your microphone or type/edit your interview answer here...">${esc(roomState.transcript)}</textarea>

                <div class="btn-row">
                  <button type="button" class="btn btn-secondary btn-sm" data-action="pause-interview">Pause</button>
                  <button type="button" class="btn btn-primary btn-sm" data-action="finish-answer">${ICONS.check}<span>Finish &amp; Score</span></button>
                </div>
              </div>
            ` : ''}
          </div>
        </aside>

        <aside class="card coach-card" aria-label="STAR answer framework">
          <div class="coach-head">
            <span class="coach-icon">${ICONS.sparkles}</span>
            <div>
              <strong>Answer with STAR</strong>
              <p>Structure beats rambling — hit all four beats.</p>
            </div>
          </div>
          <ol class="star-steps">
            <li><span class="star-letter">S</span><div><strong>Situation</strong><span>Set the scene in one line.</span></div></li>
            <li><span class="star-letter">T</span><div><strong>Task</strong><span>Name the specific goal.</span></div></li>
            <li><span class="star-letter">A</span><div><strong>Action</strong><span>Explain what you did — say “I”.</span></div></li>
            <li><span class="star-letter">R</span><div><strong>Result</strong><span>Close with measurable impact.</span></div></li>
          </ol>
          <div class="coach-foot">${ICONS.clock}<span>Aim for 60–90 seconds · 14+ words</span></div>
        </aside>
        </div>
      </div>
    </div>

    ${roomState.phase === 'paused' ? renderPausedOverlay() : ''}
    ${roomState.phase === 'result' && roomState.result ? renderResultOverlay(question, idx, questions.length, roomState.result) : ''}
    ${roomState.phase === 'model' && roomState.result ? renderModelOverlay(question, idx, questions.length, roomState.result) : ''}
  `;

  return renderTabShell({
    activeTab: 'practice',
    unreadCount: store.unreadNotificationCount(),
    contentHtml: content,
  });
}

function renderPausedOverlay() {
  return `
    <div class="overlay-backdrop" role="dialog" aria-modal="true" aria-labelledby="pause-title">
      <div class="overlay-sheet" style="max-width:420px; text-align:center;">
        <div class="setting-icon-tile" style="margin:0 auto; width:48px; height:48px;">${ICONS.pause}</div>
        <div>
          <h2 id="pause-title" style="margin:0; font-size:22px;">Interview Paused</h2>
          <p class="hero-subtitle" style="margin-top:6px;">Resume when you're ready, or return to Dashboard.</p>
        </div>
        <button type="button" class="btn btn-primary btn-block" data-action="resume-interview">Resume Session</button>
        <button type="button" class="btn btn-secondary btn-block" data-action="save-exit-home">Save &amp; Back to Home</button>
      </div>
    </div>
  `;
}

function renderResultOverlay(question, idx, total, result) {
  const isLast = idx >= total - 1;
  const continueLabel = isLast ? 'View Full Feedback' : 'Next Question';
  const learnTopic = resolvedLearnMoreTopic(question);
  const learnUrl = resolvedLearnMoreUrl(question);
  const displayTranscript = formatTranscriptForDisplay(result.transcript);

  return `
    <div class="overlay-backdrop" role="dialog" aria-modal="true" aria-labelledby="result-title">
      <div class="overlay-sheet overlay-sheet--wide">
        <div class="overlay-head">
          <div>
            <div class="eyebrow-label">QUESTION ${idx + 1} RESULT</div>
            <h2 id="result-title" style="margin:2px 0 0; font-size:21px;">Answer Feedback</h2>
          </div>
          <a href="${esc(learnUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm" aria-label="Learn more about ${esc(learnTopic)}">
            Study Guide &#8599;
          </a>
        </div>

        <div style="display:flex; align-items:center; gap:18px; flex-wrap:wrap;">
          ${radialGaugeHtml(result.score, { size: 96, stroke: 8, color: result.score >= 70 ? '#10B981' : '#5B2CE6' })}
          <div style="flex:1; min-width:220px;">
            <p style="margin:0; font-size:14.5px; line-height:1.55;">${esc(result.feedback)}</p>
            ${result.coachingMessage ? `
              <div class="banner banner--success" style="margin-top:10px;">
                ${ICONS.sparkles}
                <span>${esc(result.coachingMessage)}</span>
              </div>
            ` : ''}
          </div>
        </div>

        <div class="card" style="background:var(--card-soft); padding:14px;">
          <div class="eyebrow-label" style="color:var(--warning-text);">YOUR TRANSCRIPT</div>
          <p style="margin:6px 0 0; font-size:13.5px; line-height:1.55;">${esc(displayTranscript)}</p>
        </div>

        <div class="stack-sm">
          ${result.improvedAnswer ? `
            <button type="button" class="btn btn-primary btn-block" data-action="open-model-answer">
              ${ICONS.volume}
              <span>Listen to STAR Model Answer</span>
            </button>
          ` : ''}
          <div class="btn-row">
            <button type="button" class="btn btn-secondary btn-sm" data-action="try-again-question">Retry Question</button>
            <button type="button" class="btn btn-primary btn-sm" data-action="next-question">${continueLabel} ${ICONS.arrowRight}</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderModelOverlay(question, idx, total, result) {
  const isLast = idx >= total - 1;
  const continueLabel = isLast ? 'View Full Feedback' : 'Next Question';
  const scoredWell = result.score >= 70;
  const learnUrl = resolvedLearnMoreUrl(question);

  return `
    <div class="overlay-backdrop" role="dialog" aria-modal="true" aria-labelledby="model-title">
      <div class="overlay-sheet overlay-sheet--wide">
        <div class="overlay-head">
          <button type="button" class="back-inline-btn" data-action="back-to-result">${ICONS.back}<span>Back to Feedback</span></button>
          <a href="${esc(learnUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Study Guide &#8599;</a>
        </div>

        <div>
          <div class="eyebrow-label" style="color:var(--success-text);">MODEL ANSWER (STAR)</div>
          <h2 id="model-title" style="margin:4px 0 0; font-size:21px;">${scoredWell ? 'Strong answer — compare with an executive benchmark' : 'Listen to a structured STAR answer'}</h2>
        </div>

        <div class="card card--mint stack-sm" style="padding:16px;">
          <div style="font-size:14.5px; line-height:1.65;">
            ${highlightStarHtml(result.improvedAnswer)}
          </div>
          <div style="display:flex; justify-content:flex-end;">
            <button type="button" class="btn btn-secondary btn-sm" data-action="play-model-answer">${ICONS.volume}<span>Replay Audio</span></button>
          </div>
        </div>

        ${(result.what || result.how || result.why) ? `
          <div class="insight-grid-3">
            ${result.what ? `<div class="card" style="padding:12px;"><div class="eyebrow-label">WHAT TO INCLUDE</div><p class="hero-subtitle" style="font-size:12.5px; margin-top:4px;">${esc(result.what)}</p></div>` : ''}
            ${result.how ? `<div class="card" style="padding:12px;"><div class="eyebrow-label">STRUCTURE</div><p class="hero-subtitle" style="font-size:12.5px; margin-top:4px;">${esc(result.how)}</p></div>` : ''}
            ${result.why ? `<div class="card" style="padding:12px;"><div class="eyebrow-label">WHY IT WORKS</div><p class="hero-subtitle" style="font-size:12.5px; margin-top:4px;">${esc(result.why)}</p></div>` : ''}
          </div>
        ` : ''}

        <div class="btn-row">
          <button type="button" class="btn btn-secondary btn-sm" data-action="try-again-question">Retry Question</button>
          <button type="button" class="btn btn-primary btn-sm" data-action="next-question">${continueLabel} ${ICONS.arrowRight}</button>
        </div>
      </div>
    </div>
  `;
}

export function renderFirstSessionCelebration(ctx = {}) {
  const score = ctx.score || 0;
  const roleTitle = ctx.roleTitle || store.state.selectedRole;
  return `
    <main id="app-main" class="main-viewport" style="justify-content:center; padding:32px 20px;">
      <div class="page-container page-container--narrow" style="text-align:center;">
        <div class="card stack-lg" style="padding:36px 24px; align-items:center;">
          <div class="eyebrow-label" style="color:var(--success-text);">FIRST SESSION COMPLETE</div>
          ${radialGaugeHtml(score, { size: 132, stroke: 10, color: '#10B981' })}
          <div>
            <h1 class="hero-title">Baseline Captured!</h1>
            <p class="hero-subtitle" style="margin-top:6px;">You completed your first ${esc(roleTitle)} practice session.</p>
          </div>
          <div class="stack-sm" style="width:100%;">
            <button type="button" class="btn btn-primary btn-block" data-nav="report" data-session-id="${esc(ctx.sessionId || '')}">View Interview Feedback ${ICONS.arrowRight}</button>
            <button type="button" class="btn btn-secondary btn-block" data-nav="home">Return Home</button>
          </div>
        </div>
      </div>
    </main>
  `;
}

function stageStatusInfo() {
  if (roomState.phase === 'answering') return { state: 'answering', label: 'You are speaking' };
  if (roomState.speaking) return { state: 'speaking', label: 'Interviewer speaking' };
  return { state: 'ready', label: 'Ready for your answer' };
}

function updateStageStatus() {
  const { state, label } = stageStatusInfo();
  const pill = document.getElementById('video-status');
  const text = document.getElementById('video-status-text');
  if (pill) pill.dataset.state = state;
  if (text) text.textContent = label;
}

function syncSpeakingUi(isSpeaking) {
  roomState.speaking = isSpeaking;
  const stage = document.querySelector('.video-stage');
  if (stage) stage.classList.toggle('is-speaking', isSpeaking);
  const pill = document.getElementById('speaker-pill');
  if (pill) {
    const eq = pill.querySelector('.mini-eq');
    const dot = pill.querySelector('.pulse-dot');
    if (eq) eq.style.display = isSpeaking ? 'inline-flex' : 'none';
    if (dot) dot.style.display = isSpeaking ? 'none' : 'inline-block';
  }
  updateStageStatus();
}

export function speakCurrentQuestion() {
  const question = store.currentQuestion();
  const interviewer = store.interviewerFor(question);
  syncSpeakingUi(true);
  speakText(question.text, store.state.language, interviewer.id, {
    onStart: () => syncSpeakingUi(true),
    onBoundary: () => triggerAvatarWordPulse(),
    onEnd: () => syncSpeakingUi(false),
  });
}

function updateLiveWordBadge(text) {
  const badge = document.getElementById('word-count-badge');
  if (!badge) return;
  const count = wordCountOf(text);
  badge.style.color = count >= 14 ? 'var(--success-text)' : 'var(--text-muted)';
  badge.textContent = `${count} words ${count >= 14 ? '· Good signal' : '· Aim 14+'}`;
}

export function attachInterviewHandlers({ navigate, render, toast }) {
  const canvas = document.getElementById('interviewer-canvas');
  if (canvas) {
    const interviewerId = canvas.getAttribute('data-interviewer-id') || 'amina';
    mountTalkingAvatar(canvas, interviewerId, {
      isSpeaking: () => roomState.speaking,
    });
  } else {
    stopAvatarLoop();
  }
  updateStageStatus();

  document.querySelectorAll('[data-action="exit-interview"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      clearRoomTimers();
      roomState.phase = 'paused';
      render('interview');
    });
  });

  document.querySelectorAll('[data-action="pause-interview"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      clearRoomTimers();
      roomState.recording = false;
      roomState.phase = 'paused';
      render('interview');
    });
  });

  document.querySelectorAll('[data-action="resume-interview"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      roomState.phase = 'asking';
      render('interview');
    });
  });

  document.querySelectorAll('[data-action="save-exit-home"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      resetRoomState();
      navigate('home');
    });
  });

  document.querySelectorAll('[data-action="repeat-question"]').forEach((btn) => {
    btn.addEventListener('click', () => speakCurrentQuestion());
  });

  document.querySelectorAll('[data-action="clarify-question"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      roomState.clarifyNote = 'Start with 1 sentence Situation/Task, 2–3 sentences on your Action ("I..."), and 1 sentence on measurable Result.';
      render('interview');
    });
  });

  document.querySelectorAll('[data-action="answer-now"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopSpeaking();
      roomState.speaking = false;
      roomState.phase = 'answering';
      roomState.elapsedSec = 0;
      roomState.error = '';

      if (isSpeechRecognitionSupported()) {
        roomState.recording = true;
        roomState.recognizer = createSpeechRecognizer({
          lang: store.state.language,
          onTranscript: (text) => {
            roomState.transcript = text;
            const ta = document.getElementById('answer-transcript');
            if (ta) ta.value = text;
            updateLiveWordBadge(text);
          },
          onError: (err) => {
            roomState.recording = false;
            if (err === 'not-allowed') {
              roomState.error = 'Microphone permission blocked — type your answer below.';
            }
          },
          onEnd: () => {
            roomState.recording = false;
          },
        });
        roomState.recognizer?.start();
      } else {
        roomState.recording = false;
        roomState.error = 'Live speech recognition unavailable in this browser; type your answer below.';
      }

      clearInterval(roomState.timerId);
      roomState.timerId = setInterval(() => {
        roomState.elapsedSec += 1;
        const timerEl = document.getElementById('rec-timer');
        if (timerEl) {
          const span = timerEl.querySelector('span:last-child');
          if (span) span.textContent = formatDuration(roomState.elapsedSec);
        }
      }, 1000);

      render('interview');
    });
  });

  const transcriptEl = document.getElementById('answer-transcript');
  if (transcriptEl) {
    transcriptEl.addEventListener('input', () => {
      roomState.transcript = transcriptEl.value;
      updateLiveWordBadge(transcriptEl.value);
    });
  }

  document.querySelectorAll('[data-action="finish-answer"]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const ta = document.getElementById('answer-transcript');
      const finalTranscript = (ta ? ta.value : roomState.transcript).trim();
      const duration = Math.max(1, roomState.elapsedSec);
      clearRoomTimers();
      roomState.recording = false;
      roomState.transcript = finalTranscript;
      roomState.phase = 'processing';
      render('interview');

      store.addPracticeSeconds(duration);
      const qIdx = store.state.currentQuestionIndex;
      const question = store.currentQuestion();

      const result = await scoreAnswer({
        sessionId: store.state.activeSessionId,
        questionId: question.id,
        questionText: question.text,
        transcript: finalTranscript,
        roleTitle: store.state.selectedRole,
      });

      store.saveAnswerAt(qIdx, result);
      roomState.result = result;
      roomState.phase = 'result';
      render('interview');
    });
  });

  document.querySelectorAll('[data-action="open-model-answer"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      roomState.phase = 'model';
      render('interview');
      if (roomState.result?.improvedAnswer) {
        const interviewer = store.interviewerFor();
        speakText(roomState.result.improvedAnswer.replace(/\[(Situation|Task|Action|Result)\]\s*/gi, ''), store.state.language, interviewer.id);
      }
    });
  });

  document.querySelectorAll('[data-action="play-model-answer"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (roomState.result?.improvedAnswer) {
        const interviewer = store.interviewerFor();
        speakText(roomState.result.improvedAnswer.replace(/\[(Situation|Task|Action|Result)\]\s*/gi, ''), store.state.language, interviewer.id);
      }
    });
  });

  document.querySelectorAll('[data-action="back-to-result"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopSpeaking();
      roomState.phase = 'result';
      render('interview');
    });
  });

  document.querySelectorAll('[data-action="try-again-question"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopSpeaking();
      roomState.phase = 'asking';
      roomState.transcript = '';
      roomState.result = null;
      render('interview');
    });
  });

  document.querySelectorAll('[data-action="next-question"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopSpeaking();
      const wasFirstCompleted = store.completedSessionCount() === 0;
      const { done, sessionId } = store.advanceOrComplete();
      resetRoomState();
      if (done) {
        const answers = store.getSessionAnswers(sessionId);
        const avg = answers.length
          ? Math.round(answers.reduce((s, a) => s + (a.score || 0), 0) / answers.length)
          : 0;
        if (wasFirstCompleted && avg > 0) {
          navigate('celebration', { score: avg, sessionId, roleTitle: store.state.selectedRole });
        } else {
          navigate('report', { sessionId });
        }
        toast('Session saved!', 'success');
      } else {
        render('interview');
        speakCurrentQuestion();
      }
    });
  });
}
