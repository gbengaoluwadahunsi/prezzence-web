import { INTERVIEWERS, ROLES, questionsFor, panelIdsForStyle, resolvedPracticeStatus } from './models.js';
import { sessionScore, substantiveAnswerCount, isBlankTranscript, sanitizeScore } from './scoring.js';

const STORAGE_KEY = 'prezzence_web_state_v1';

function defaultState() {
  return {
    onboardingComplete: false,
    userId: '',
    userEmail: '',
    userFullName: 'Alex Morgan',
    userFocus: 'Product & Communication',
    weeklyGoal: '3 sessions / week',
    authToken: '',
    authRefreshToken: '',
    isGuestMode: false,

    // Preferences & A11y
    language: 'en-US',
    a11yLargeText: false,
    a11yHighContrast: false,
    a11yReducedMotion: false,
    wifiOnlyDownloads: false,
    pushNotificationsEnabled: true,
    emailSummariesEnabled: false,
    practiceRemindersEnabled: true,
    achievementAlertsEnabled: true,
    productUpdatesEnabled: true,

    // Subscription / Access
    subscriptionEntitled: false,
    betaUnlockAllFeatures: false,
    adminAccess: false,
    subscriptionPlan: 'Free Plan',

    // Setup / Onboarding draft
    selectedTrack: 'job',
    selectedRole: ROLES[0],
    industry: 'Customer Service',
    seniority: 'Mid',
    difficulty: 'Realistic',
    interviewMode: 'SINGLE',
    interviewerStyle: 'Balanced',
    previewGender: 'Female',
    interviewWhen: 'this_week',
    sessionLength: 'standard',
    companyName: '',
    companyWebsite: '',
    companyContext: '',
    includeTechnical: false,
    enableWebResearch: false,
    micConsentAccepted: false,

    // Active session
    activeSessionId: '',
    currentQuestionIndex: 0,
    generatedQuestions: [],
    totalPracticeSeconds: 0,

    // Persisted records
    sessionHistory: [],
    sessionAnswersById: {},
    sessionQuestionsById: {},
    deletedSessionIds: [],
    resumeProfile: null,
    notifications: [
      {
        id: 'welcome-1',
        title: 'Welcome to Prezzence Web',
        message: 'Start your first voice-led practice session to capture your baseline readiness score.',
        createdAt: 'Today',
        isRead: false,
      },
    ],

    // Optional live backend integration
    apiBaseUrl: 'https://prezzence-backend.onrender.com',
    supabaseUrl: '',
    supabaseAnonKey: '',
  };
}

class PrezzenceStore {
  constructor() {
    this.state = this._load();
    this.listeners = new Set();
  }

  _load() {
    const base = defaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      return { ...base, ...parsed };
    } catch {
      return base;
    }
  }

  _save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Ignore storage quota errors cleanly
    }
    this.listeners.forEach((fn) => fn(this.state));
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  patch(updates) {
    this.state = { ...this.state, ...updates };
    this._save();
  }

  hasPremiumAccess() {
    return Boolean(this.state.subscriptionEntitled || this.state.betaUnlockAllFeatures || this.state.adminAccess);
  }

  effectiveInterviewMode() {
    if (!this.hasPremiumAccess() && this.state.interviewMode === 'PANEL') return 'SINGLE';
    return this.state.interviewMode;
  }

  questions() {
    if (Array.isArray(this.state.generatedQuestions) && this.state.generatedQuestions.length > 0) {
      return this.state.generatedQuestions;
    }
    return questionsFor(
      this.state.selectedRole,
      this.state.interviewerStyle,
      this.state.sessionLength,
      this.state.selectedTrack,
      this.state.companyName
    );
  }

  currentQuestion() {
    const list = this.questions();
    const idx = Math.max(0, Math.min(this.state.currentQuestionIndex, list.length - 1));
    return list[idx];
  }

  interviewerFor(question = this.currentQuestion()) {
    if (!this.hasPremiumAccess()) {
      return INTERVIEWERS.find((p) => p.id === 'amina') || INTERVIEWERS[2];
    }
    const mode = this.effectiveInterviewMode();
    let targetId = 'amina';
    if (mode === 'SINGLE') {
      const style = String(this.state.interviewerStyle || '').toLowerCase();
      if (['supportive', 'friendly', 'warm', 'encouraging'].includes(style)) targetId = 'maya';
      else if (['challenging', 'tough', 'direct', 'skeptical'].includes(style)) targetId = 'jonas';
      else targetId = String(this.state.previewGender).toLowerCase() === 'male' ? 'jonas' : 'amina';
    } else {
      targetId = question?.interviewerId || panelIdsForStyle(this.state.interviewerStyle)[0];
    }
    return INTERVIEWERS.find((p) => p.id === targetId) || INTERVIEWERS[2];
  }

  getSessionAnswers(sessionId) {
    return this.state.sessionAnswersById[sessionId] || [];
  }

  questionsForSession(sessionId) {
    return this.state.sessionQuestionsById[sessionId] || this.questions();
  }

  visibleHistory() {
    const deleted = new Set(this.state.deletedSessionIds || []);
    const all = (this.state.sessionHistory || []).filter((s) => !deleted.has(s.id));
    return this.hasPremiumAccess() ? all : all.slice(0, 5);
  }

  allHistory() {
    const deleted = new Set(this.state.deletedSessionIds || []);
    return (this.state.sessionHistory || []).filter((s) => !deleted.has(s.id));
  }

  completedSessionCount() {
    return this.allHistory().filter((s) => resolvedPracticeStatus(s) === 'Completed').length;
  }

  readinessScore() {
    const scored = this.allHistory().filter((s) => s.score > 0);
    if (!scored.length) return 0;
    return Math.max(0, Math.min(100, Math.round(scored.reduce((sum, s) => sum + s.score, 0) / scored.length)));
  }

  practiceMinutes() {
    const sec = this.state.totalPracticeSeconds || 0;
    if (sec <= 0) return 0;
    return Math.max(1, Math.ceil(sec / 60));
  }

  addPracticeSeconds(seconds) {
    if (seconds > 0) {
      this.patch({ totalPracticeSeconds: (this.state.totalPracticeSeconds || 0) + Math.round(seconds) });
    }
  }

  startNewSession(customQuestions = null, customSessionId = null) {
    const sessionId = customSessionId || `session-${Date.now()}`;
    const qList = customQuestions && customQuestions.length
      ? customQuestions
      : questionsFor(
          this.state.selectedRole,
          this.state.interviewerStyle,
          this.state.sessionLength,
          this.state.selectedTrack,
          this.state.companyName
        );
    const questionsById = { ...this.state.sessionQuestionsById, [sessionId]: qList };
    const answersById = { ...this.state.sessionAnswersById, [sessionId]: [] };
    this.patch({
      activeSessionId: sessionId,
      currentQuestionIndex: 0,
      generatedQuestions: qList,
      sessionQuestionsById: questionsById,
      sessionAnswersById: answersById,
    });
    return sessionId;
  }

  saveAnswerAt(questionIndex, answerResult) {
    const sessionId = this.state.activeSessionId || this.startNewSession();
    const list = [...(this.state.sessionAnswersById[sessionId] || [])];
    const sanitized = {
      ...answerResult,
      score: sanitizeScore(answerResult.transcript, answerResult.score),
    };
    list[questionIndex] = sanitized;

    const answersById = { ...this.state.sessionAnswersById, [sessionId]: list };
    const qList = this.questions();
    const questionsById = { ...this.state.sessionQuestionsById, [sessionId]: qList };

    const score = sessionScore(list);
    const substantive = substantiveAnswerCount(list);
    const answered = list.filter((a) => a && !isBlankTranscript(a.transcript)).length;
    const total = qList.length;

    const date = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const summary = {
      id: sessionId,
      role: this.state.selectedRole || 'Interview Practice',
      track: this.state.selectedTrack || 'job',
      score,
      answered,
      total,
      date,
      status: total > 0 && answered >= total && substantive > 0 && score > 0 ? 'completed' : answered > 0 ? 'in_progress' : 'started',
    };

    const existing = (this.state.sessionHistory || []).filter((s) => s.id !== sessionId);
    this.patch({
      sessionAnswersById: answersById,
      sessionQuestionsById: questionsById,
      sessionHistory: [summary, ...existing].slice(0, 30),
    });
  }

  advanceOrComplete() {
    const qList = this.questions();
    const next = this.state.currentQuestionIndex + 1;
    if (next >= qList.length) {
      const finishedId = this.state.activeSessionId;
      const list = this.getSessionAnswers(finishedId);
      const total = qList.length;
      const score = sessionScore(list);
      const substantive = substantiveAnswerCount(list);
      const date = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      const summary = {
        id: finishedId,
        role: this.state.selectedRole || 'Interview Practice',
        track: this.state.selectedTrack || 'job',
        score,
        answered: list.length,
        total,
        date,
        status: total > 0 && list.length >= total && substantive > 0 && score > 0 ? 'completed' : 'in_progress',
      };
      const existing = (this.state.sessionHistory || []).filter((s) => s.id !== finishedId);
      this.patch({
        activeSessionId: '',
        currentQuestionIndex: 0,
        sessionHistory: [summary, ...existing].slice(0, 30),
      });
      return { done: true, sessionId: finishedId };
    }
    this.patch({ currentQuestionIndex: next });
    return { done: false, sessionId: this.state.activeSessionId };
  }

  deleteSession(sessionId) {
    const deleted = new Set(this.state.deletedSessionIds || []);
    deleted.add(sessionId);
    const answersById = { ...this.state.sessionAnswersById };
    const questionsById = { ...this.state.sessionQuestionsById };
    delete answersById[sessionId];
    delete questionsById[sessionId];
    this.patch({
      deletedSessionIds: [...deleted],
      sessionHistory: (this.state.sessionHistory || []).filter((s) => s.id !== sessionId),
      sessionAnswersById: answersById,
      sessionQuestionsById: questionsById,
      ...(this.state.activeSessionId === sessionId ? { activeSessionId: '', currentQuestionIndex: 0 } : {}),
    });
  }

  resetActiveSession() {
    this.patch({
      activeSessionId: '',
      currentQuestionIndex: 0,
      generatedQuestions: [],
    });
  }

  unreadNotificationCount() {
    return (this.state.notifications || []).filter((n) => !n.isRead).length;
  }

  signOut() {
    this.patch({
      authToken: '',
      authRefreshToken: '',
      userId: '',
      userEmail: '',
      isGuestMode: false,
      activeSessionId: '',
      currentQuestionIndex: 0,
    });
  }

  exportJsonData() {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        profile: {
          fullName: this.state.userFullName,
          email: this.state.userEmail,
          focus: this.state.userFocus,
          weeklyGoal: this.state.weeklyGoal,
          language: this.state.language,
        },
        sessions: this.allHistory(),
        answersBySession: this.state.sessionAnswersById,
      },
      null,
      2
    );
  }
}

export const store = new PrezzenceStore();
