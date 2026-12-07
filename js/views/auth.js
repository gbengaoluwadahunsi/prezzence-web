import { brandRowHtml, esc, ICONS, subPageShell } from '../ui.js';
import { LANGUAGES } from '../models.js';
import { store } from '../state.js';
import { signInWithSupabase, signUpWithSupabase } from '../api.js';

export function renderLanding() {
  return `
    <main id="app-main" class="landing-screen">
      <nav class="landing-nav" aria-label="Landing navigation">
        <div class="landing-nav-inner">
          ${brandRowHtml()}
          <div class="landing-nav-links">
            <button type="button" data-action="continue-guest">Features</button>
            <button type="button" data-action="enter-job-seeker">For Job Seekers</button>
            <button type="button" data-action="enter-executive">For Executives</button>
            <button type="button" data-nav="paywall">Pricing</button>
          </div>
          <div style="display:flex; align-items:center; gap:10px;">
            <button type="button" class="btn btn-secondary btn-sm" data-nav="auth-language" aria-label="Language">
              ${ICONS.globe}
              <span>${esc(store.state.language.toUpperCase())}</span>
            </button>
            <button type="button" class="btn btn-secondary btn-sm" data-nav="signin">Log in</button>
            <button type="button" class="btn btn-primary btn-sm" data-action="start-practicing">Get Started</button>
          </div>
        </div>
      </nav>

      <div class="landing-inner">
        <section class="landing-hero">
          <div>
            <span class="landing-pill">AI-Powered Interview Practice</span>
            <h1 class="landing-headline">
              Practice. Improve.<br>
              Interview <span class="landing-highlight">with Confidence.</span>
            </h1>
            <p class="landing-lead">
              Realistic, AI-powered interview simulations for job seekers and CEOs/executives — from technical interviews to board, investor, and leadership interviews.
            </p>
            <div class="landing-actions">
              <button type="button" class="btn btn-primary" data-action="start-practicing">
                <span>Get Started Free</span>
                ${ICONS.arrowRight}
              </button>
              <button type="button" class="btn btn-secondary" data-action="continue-guest">
                ${ICONS.playCircle}
                <span>See How It Works</span>
              </button>
            </div>

            <div class="landing-features-strip">
              <div class="landing-feature-chip">
                <span class="landing-feature-icon">${ICONS.mic}</span>
                <span>Realistic AI Interviews</span>
              </div>
              <div class="landing-feature-chip">
                <span class="landing-feature-icon">${ICONS.message}</span>
                <span>Personalised Feedback</span>
              </div>
              <div class="landing-feature-chip">
                <span class="landing-feature-icon">${ICONS.layers}</span>
                <span>Role-Specific Scenarios</span>
              </div>
              <div class="landing-feature-chip">
                <span class="landing-feature-icon">${ICONS.progress}</span>
                <span>Track Your Progress</span>
              </div>
            </div>
          </div>

          <aside class="landing-visual" aria-label="Interview modes preview">
            <div class="hero-portraits-row">
              <div class="hero-portrait-card">
                <img src="./assets/interviewer_sophia.jpg" alt="Sophia, AI Domain Interviewer">
              </div>
              <div class="hero-portrait-card">
                <img src="./assets/interviewer_jonas.jpg" alt="Jonas, AI Executive Hiring Manager">
              </div>
            </div>
            <div class="floating-mode-cards">
              <button type="button" class="float-badge-card" data-action="enter-job-seeker">
                <span class="float-badge-icon float-badge-icon--indigo">${ICONS.briefcase}</span>
                <div>
                  <strong style="display:block; font-size:13.5px;">Job Seekers</strong>
                  <span style="font-size:12px; color:var(--text-secondary);">Land your next role</span>
                </div>
              </button>
              <button type="button" class="float-badge-card" data-action="enter-executive">
                <span class="float-badge-icon float-badge-icon--amber">${ICONS.crown}</span>
                <div>
                  <strong style="display:block; font-size:13.5px;">CEOs &amp; Executives</strong>
                  <span style="font-size:12px; color:var(--text-secondary);">Prepare for high-stakes talks</span>
                </div>
              </button>
            </div>
          </aside>
        </section>

        <footer class="landing-footer">
          <span>Prezzence AI · Static-First Web Edition</span>
          <div style="display:flex; gap:18px;">
            <button type="button" class="link-btn link-btn--muted" style="padding:0; font-size:12px;" data-nav="legal">Privacy &amp; Terms</button>
            <button type="button" class="link-btn link-btn--muted" style="padding:0; font-size:12px;" data-nav="help">Help</button>
          </div>
        </footer>
      </div>
    </main>
  `;
}

export function renderSignIn(ctx = {}) {
  return subPageShell({
    title: 'Welcome Back',
    subtitle: 'Sign in to continue your interview preparation.',
    eyebrow: 'LOG IN',
    backRoute: 'landing',
    narrow: true,
    bodyHtml: `
      <div class="card stack-md">
        ${ctx.success ? `<div class="banner banner--success" role="status">${ICONS.checkCircle}<span>${esc(ctx.success)}</span></div>` : ''}
        ${ctx.error ? `<div class="banner banner--danger" role="alert">${esc(ctx.error)}</div>` : ''}
        <form id="signin-form" class="stack-md" novalidate>
          <div class="field-group">
            <label class="field-label" for="signin-email">Email Address</label>
            <input id="signin-email" name="email" type="email" class="input" placeholder="name@example.com" required autocomplete="email">
          </div>
          <div class="field-group">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <label class="field-label" for="signin-password">Password</label>
              <button type="button" class="link-btn" style="padding:0; font-size:12px;" data-nav="forgot-password">Forgot Password?</button>
            </div>
            <div class="input-row">
              <input id="signin-password" name="password" type="password" class="input" placeholder="Enter your password" required autocomplete="current-password">
              <button type="button" class="input-toggle" data-toggle-pw="signin-password">Show</button>
            </div>
          </div>
          <button type="submit" class="btn btn-primary btn-block">Sign In</button>
        </form>
        <div class="divider-or"><span>or</span></div>
        <button type="button" class="btn btn-secondary btn-block" data-action="continue-guest">Continue in Demo Mode</button>
      </div>
      <p class="hero-subtitle" style="text-align:center;">
        Don't have an account? <button type="button" class="link-btn" data-nav="signup">Sign Up</button>
      </p>
    `,
  });
}

export function renderSignUp(ctx = {}) {
  return subPageShell({
    title: 'Create your account',
    subtitle: 'Start building readiness across technical, behavioral, and executive interviews.',
    eyebrow: 'GET STARTED',
    backRoute: 'landing',
    narrow: true,
    bodyHtml: `
      <div class="card stack-md">
        ${ctx.error ? `<div class="banner banner--danger" role="alert">${esc(ctx.error)}</div>` : ''}
        <form id="signup-form" class="stack-md" novalidate>
          <div class="field-group">
            <label class="field-label" for="signup-name">Full Name</label>
            <input id="signup-name" name="fullName" type="text" class="input" placeholder="Kemi Adeyemi" required>
          </div>
          <div class="field-group">
            <label class="field-label" for="signup-email">Email Address</label>
            <input id="signup-email" name="email" type="email" class="input" placeholder="name@example.com" required>
          </div>
          <div class="field-group">
            <label class="field-label" for="signup-password">Password</label>
            <div class="input-row">
              <input id="signup-password" name="password" type="password" class="input" placeholder="At least 8 characters" minlength="8" required>
              <button type="button" class="input-toggle" data-toggle-pw="signup-password">Show</button>
            </div>
          </div>
          <button type="submit" class="btn btn-primary btn-block">Create Account</button>
        </form>
      </div>
      <p class="hero-subtitle" style="text-align:center;">
        Already have an account? <button type="button" class="link-btn" data-nav="signin">Log in</button>
      </p>
    `,
  });
}

export function renderForgotPassword(ctx = {}) {
  return subPageShell({
    title: 'Forgot Password',
    subtitle: ctx.sent ? 'Reset instructions sent to your inbox.' : "Enter your email and we'll send reset instructions.",
    eyebrow: 'RECOVERY',
    backRoute: 'signin',
    narrow: true,
    bodyHtml: ctx.sent
      ? `
        <div class="card card--mint stack-sm">
          <div style="display:flex; align-items:center; gap:8px; color:var(--success-text);">${ICONS.checkCircle}<strong>Check your inbox</strong></div>
          <p class="hero-subtitle">We sent password reset instructions to ${esc(ctx.email || 'your email')}.</p>
        </div>
        <button type="button" class="btn btn-secondary btn-block" data-nav="signin">Back to Log in</button>
      `
      : `
        <div class="card stack-md">
          ${ctx.error ? `<div class="banner banner--danger" role="alert">${esc(ctx.error)}</div>` : ''}
          <form id="forgot-form" class="stack-md" novalidate>
            <div class="field-group">
              <label class="field-label" for="forgot-email">Email Address</label>
              <input id="forgot-email" name="email" type="email" class="input" placeholder="name@example.com" required>
            </div>
            <button type="submit" class="btn btn-primary btn-block">Send Instructions</button>
          </form>
        </div>
      `,
  });
}

export function renderVerify(ctx = {}) {
  return subPageShell({
    title: 'Email Confirmed',
    subtitle: 'Your profile is verified. Set up your first interview session.',
    eyebrow: 'VERIFIED',
    backRoute: 'signin',
    narrow: true,
    bodyHtml: `
      <div class="card card--mint stack-sm" style="text-align:center; padding:28px;">
        <div style="color:var(--success); display:flex; justify-content:center;">${ICONS.checkCircle}</div>
        <h2 style="margin:6px 0 4px;">Ready to practice</h2>
        <p class="hero-subtitle">${esc(ctx.email || 'Your account is ready.')}</p>
      </div>
      <button type="button" class="btn btn-primary btn-block" data-nav="home">Go to Dashboard ${ICONS.arrowRight}</button>
    `,
  });
}

export function renderAuthLanguage() {
  const current = store.state.language;
  return subPageShell({
    title: 'Choose interview language',
    subtitle: 'Speech recognition and AI interviewer voice adapt automatically.',
    eyebrow: 'LANGUAGE',
    backRoute: 'landing',
    narrow: true,
    bodyHtml: `
      <input id="lang-search" type="search" class="input" placeholder="Search languages..." aria-label="Search languages">
      <div id="lang-list" class="stack-sm">
        ${LANGUAGES.map((l) => `
          <button type="button" class="select-row ${current === l.id ? 'is-selected' : ''}" data-select-lang="${esc(l.id)}">
            <div>
              <strong>${esc(l.name)}</strong>
              <span class="select-row-sub">${esc(l.native)}</span>
            </div>
            <span class="pill ${current === l.id ? 'pill--accent' : ''}">${esc(l.code)}</span>
          </button>
        `).join('')}
      </div>
      <button type="button" class="btn btn-primary btn-block" data-nav="landing">Continue</button>
    `,
  });
}

export function attachAuthHandlers({ navigate, render, toast }) {
  document.querySelectorAll('[data-toggle-pw]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.getAttribute('data-toggle-pw'));
      if (!input) return;
      const showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      btn.textContent = showing ? 'Show' : 'Hide';
    });
  });

  document.querySelectorAll('[data-action="start-practicing"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.patch({ isGuestMode: true, onboardingComplete: true });
      navigate('home');
    });
  });

  document.querySelectorAll('[data-action="continue-guest"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.patch({ isGuestMode: true, onboardingComplete: true });
      navigate('home');
      toast('Demo mode active — sessions save locally.', 'success');
    });
  });

  document.querySelectorAll('[data-action="enter-job-seeker"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.patch({ isGuestMode: true, onboardingComplete: true, selectedTrack: 'job' });
      navigate('practice');
    });
  });

  document.querySelectorAll('[data-action="enter-executive"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.patch({ isGuestMode: true, onboardingComplete: true, selectedTrack: 'leadership' });
      navigate('practice');
    });
  });

  const signInForm = document.getElementById('signin-form');
  if (signInForm) {
    signInForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = signInForm.email.value.trim();
      const password = signInForm.password.value;
      if (!email || !password) {
        render('signin', { error: 'Please fill in all fields.' });
        return;
      }
      const res = await signInWithSupabase(email, password);
      if (!res.ok) {
        render('signin', { error: res.error });
        return;
      }
      store.patch({
        authToken: res.session.accessToken,
        authRefreshToken: res.session.refreshToken || '',
        userId: res.session.userId,
        userEmail: res.session.email,
        userFullName: res.session.fullName || store.state.userFullName,
        userFocus: res.session.focus || store.state.userFocus,
        isGuestMode: res.mode === 'local',
        onboardingComplete: true,
      });
      navigate('home');
      toast(res.mode === 'local' ? 'Signed in locally.' : 'Welcome back!', 'success');
    });
  }

  const signUpForm = document.getElementById('signup-form');
  if (signUpForm) {
    signUpForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fullName = signUpForm.fullName.value.trim();
      const email = signUpForm.email.value.trim();
      const password = signUpForm.password.value;
      if (!fullName || !email || !password) {
        render('signup', { error: 'Please fill in all fields.' });
        return;
      }
      if (password.length < 8) {
        render('signup', { error: 'Password must be at least 8 characters.' });
        return;
      }
      const res = await signUpWithSupabase(fullName, email, password);
      if (!res.ok) {
        render('signup', { error: res.error });
        return;
      }
      store.patch({
        userFullName: fullName,
        userEmail: email,
        isGuestMode: res.mode === 'local',
      });
      render('verify', { email });
    });
  }

  const forgotForm = document.getElementById('forgot-form');
  if (forgotForm) {
    forgotForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = forgotForm.email.value.trim();
      if (!email) {
        render('forgot-password', { error: 'Enter the email address on your account.' });
        return;
      }
      render('forgot-password', { sent: true, email });
    });
  }

  const langSearch = document.getElementById('lang-search');
  if (langSearch) {
    langSearch.addEventListener('input', () => {
      const q = langSearch.value.trim().toLowerCase();
      document.querySelectorAll('[data-select-lang]').forEach((el) => {
        el.style.display = el.textContent.toLowerCase().includes(q) ? 'flex' : 'none';
      });
    });
  }

  document.querySelectorAll('[data-select-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.patch({ language: btn.getAttribute('data-select-lang') });
      render('auth-language');
    });
  });
}
