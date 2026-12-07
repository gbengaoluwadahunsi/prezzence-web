import { store } from './state.js';
import {
  renderAuthLanguage,
  renderForgotPassword,
  renderLanding,
  renderSignIn,
  renderSignUp,
  renderVerify,
  attachAuthHandlers,
} from './views/auth.js';
import {
  renderEnteringRoom,
  renderMicPermission,
  renderOnboardingRole,
  renderOnboardingType,
  attachOnboardingHandlers,
} from './views/onboarding.js';
import {
  renderHomeTab,
  renderPracticeTab,
  renderProfileTab,
  renderProgressTab,
  attachTabHandlers,
} from './views/tabs.js';
import {
  renderFirstSessionCelebration,
  renderInterviewRoom,
  attachInterviewHandlers,
  speakCurrentQuestion,
} from './views/interview.js';
import {
  renderHistoryScreen,
  renderQuestionsPicker,
  renderSessionReport,
  attachReportHandlers,
} from './views/reports.js';
import {
  renderAccessibilitySettings,
  renderAccountScreen,
  renderAppSettings,
  renderDeleteAccount,
  renderDeviceQa,
  renderEditProfile,
  renderFeedbackScreen,
  renderHelpScreen,
  renderLegalScreen,
  renderNotificationsInbox,
  renderNotificationSettings,
  renderPaywall,
  renderPrivacySettings,
  renderResumeProfile,
  renderSettingsHub,
  renderSettingsLanguage,
  attachSettingsHandlers,
} from './views/settings.js';

const appRoot = document.getElementById('app');
const toastRoot = document.getElementById('toast-root');

let currentRoute = 'landing';
let currentCtx = {};

export function applyA11y() {
  const html = document.documentElement;
  html.classList.toggle('a11y-large-text', Boolean(store.state.a11yLargeText));
  html.classList.toggle('a11y-high-contrast', Boolean(store.state.a11yHighContrast));
  html.classList.toggle('a11y-reduced-motion', Boolean(store.state.a11yReducedMotion));
}

export function toast(message, kind = 'info') {
  const el = document.createElement('div');
  el.className = `toast toast--${kind}`;
  el.textContent = message;
  toastRoot.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 3200);
}

const ROUTES = {
  landing: renderLanding,
  signin: renderSignIn,
  signup: renderSignUp,
  'forgot-password': renderForgotPassword,
  verify: renderVerify,
  'auth-language': renderAuthLanguage,
  'onboarding-type': renderOnboardingType,
  'onboarding-role': renderOnboardingRole,
  'mic-permission': renderMicPermission,
  'entering-room': renderEnteringRoom,
  home: renderHomeTab,
  practice: renderPracticeTab,
  progress: renderProgressTab,
  profile: renderProfileTab,
  interview: renderInterviewRoom,
  celebration: renderFirstSessionCelebration,
  report: renderSessionReport,
  history: renderHistoryScreen,
  'questions-picker': renderQuestionsPicker,
  settings: renderSettingsHub,
  'settings-language': renderSettingsLanguage,
  account: renderAccountScreen,
  'edit-profile': renderEditProfile,
  'delete-account': renderDeleteAccount,
  paywall: renderPaywall,
  accessibility: renderAccessibilitySettings,
  'notification-settings': renderNotificationSettings,
  notifications: renderNotificationsInbox,
  'resume-profile': renderResumeProfile,
  privacy: renderPrivacySettings,
  legal: renderLegalScreen,
  'app-settings': renderAppSettings,
  feedback: renderFeedbackScreen,
  help: renderHelpScreen,
  'device-qa': renderDeviceQa,
};

function render(route = currentRoute, ctx = currentCtx) {
  currentRoute = route;
  currentCtx = ctx;
  const renderer = ROUTES[route] || renderLanding;
  appRoot.innerHTML = renderer(ctx);

  // Global navigation attributes
  document.querySelectorAll('[data-nav]').forEach((el) => {
    el.addEventListener('click', () => {
      const target = el.getAttribute('data-nav');
      const sid = el.getAttribute('data-session-id');
      navigate(target, sid ? { sessionId: sid } : {});
    });
  });

  document.querySelectorAll('[data-tab]').forEach((el) => {
    el.addEventListener('click', () => {
      const tab = el.getAttribute('data-tab');
      store.patch({ currentTab: tab });
      navigate(tab);
    });
  });

  const helpers = { navigate, render, toast, applyA11y };
  attachAuthHandlers(helpers);
  attachOnboardingHandlers(helpers);
  attachTabHandlers(helpers);
  attachInterviewHandlers(helpers);
  attachReportHandlers(helpers);
  attachSettingsHandlers(helpers);
}

function navigate(route, ctx = {}) {
  const enteringInterview = route === 'interview' && currentRoute !== 'interview';
  if (!store.state.activeSessionId && route === 'interview') {
    store.startNewSession();
  }
  window.scrollTo({ top: 0, behavior: 'auto' });
  history.replaceState({ route }, '', `#/${route}`);
  render(route, ctx);
  if (enteringInterview) {
    speakCurrentQuestion(render);
  }
}

// Initial boot
applyA11y();
function resolveRouteFromHash() {
  const hashRoute = window.location.hash.replace(/^#\/?/, '').split('?')[0];
  return hashRoute && ROUTES[hashRoute] ? hashRoute : 'landing';
}
window.addEventListener('hashchange', () => {
  const next = resolveRouteFromHash();
  if (next !== currentRoute) {
    render(next, {});
  }
});
render(resolveRouteFromHash(), {});
