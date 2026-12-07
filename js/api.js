// Optional integration with Prezzence FastAPI + Supabase Auth (mirrors PrezzenceBackendClient.kt)

import { store } from './state.js';
import { buildLocalEvaluation } from './scoring.js';
import { panelIdsForStyle } from './models.js';

function apiUrl(path) {
  return `${(store.state.apiBaseUrl || 'https://prezzence-backend.onrender.com').replace(/\/+$/, '')}${path}`;
}

export async function checkBackendHealth() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(apiUrl('/healthz'), { signal: controller.signal });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export async function signInWithSupabase(email, password) {
  const { supabaseUrl, supabaseAnonKey } = store.state;
  if (!supabaseUrl || !supabaseAnonKey) {
    return {
      ok: true,
      mode: 'local',
      session: {
        accessToken: 'local-demo-token',
        userId: `local-${btoa(email).slice(0, 8)}`,
        email,
        fullName: store.state.userFullName || email.split('@')[0],
      },
    };
  }
  try {
    const res = await fetch(`${supabaseUrl.replace(/\/+$/, '')}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
      },
      body: JSON.stringify({ email: email.trim(), password }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return { ok: false, error: err.error_description || err.msg || 'Invalid email or password.' };
    }
    const json = await res.json();
    return {
      ok: true,
      mode: 'supabase',
      session: {
        accessToken: json.access_token || '',
        refreshToken: json.refresh_token || '',
        userId: json.user?.id || '',
        email: json.user?.email || email.trim(),
        fullName: json.user?.user_metadata?.full_name || '',
        focus: json.user?.user_metadata?.focus || '',
      },
    };
  } catch {
    return { ok: false, error: 'Network error contacting authentication service.' };
  }
}

export async function signUpWithSupabase(fullName, email, password) {
  const { supabaseUrl, supabaseAnonKey } = store.state;
  if (!supabaseUrl || !supabaseAnonKey) {
    return { ok: true, mode: 'local' };
  }
  try {
    const res = await fetch(`${supabaseUrl.replace(/\/+$/, '')}/auth/v1/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
      },
      body: JSON.stringify({
        email: email.trim(),
        password,
        data: { full_name: fullName.trim() },
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return { ok: false, error: err.msg || err.error_description || 'Could not create account.' };
    }
    return { ok: true, mode: 'supabase' };
  } catch {
    return { ok: false, error: 'Network error while creating account.' };
  }
}

export async function createBackendSessionIfConnected() {
  const { authToken, isGuestMode } = store.state;
  if (!authToken || isGuestMode || authToken === 'local-demo-token') {
    return null;
  }
  try {
    const panelIds = panelIdsForStyle(store.state.interviewerStyle);
    const panelConfig = (store.effectiveInterviewMode() === 'PANEL' ? panelIds : [panelIds[0]]).map((id, idx) => ({
      persona_id: id,
      seat: ['left', 'centre', 'right'][idx] || 'centre',
    }));

    const res = await fetch(apiUrl('/api/sessions/create'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        role_title: store.state.selectedRole || 'Candidate',
        industry: store.state.industry || 'General Business',
        seniority: (store.state.seniority || 'Mid').toLowerCase(),
        interview_type: (store.state.selectedTrack || 'job').toLowerCase(),
        difficulty: (store.state.difficulty || 'Realistic').toLowerCase(),
        length: (store.state.sessionLength || 'standard').toLowerCase(),
        panel_config: panelConfig,
        enable_web_research: Boolean(store.state.enableWebResearch),
        include_technical: Boolean(store.state.includeTechnical),
        language: store.state.language || 'en-US',
        interview_when: store.state.interviewWhen || 'exploring',
        ...(store.state.companyName ? { company_name: store.state.companyName } : {}),
        ...(store.state.companyWebsite ? { company_website: store.state.companyWebsite } : {}),
        ...(store.state.companyContext ? { company_context: store.state.companyContext } : {}),
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data.session_id || !Array.isArray(data.questions)) return null;
    return {
      sessionId: data.session_id,
      questions: data.questions.map((q, idx) => ({
        id: q.id || q.number || idx + 1,
        text: q.text,
        role: store.state.selectedRole,
        interviewerId: q.interviewerId || q.persona_id || panelIds[idx % panelIds.length],
        type: q.type || (idx === 0 ? 'introduction' : 'behavioral'),
        learnMoreTopic: q.learn_more_topic || '',
        learnMoreUrl: q.learn_more_url || '',
      })),
    };
  } catch {
    return null;
  }
}

export async function scoreAnswer({ sessionId, questionId, questionText, transcript, roleTitle }) {
  const { authToken, isGuestMode } = store.state;
  if (authToken && !isGuestMode && authToken !== 'local-demo-token' && sessionId && !sessionId.startsWith('session-')) {
    try {
      const res = await fetch(apiUrl(`/api/sessions/${sessionId}/answers`), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          question_id: questionId,
          question_text: questionText,
          transcript,
          transcript_source: 'web-speech',
        }),
      });
      if (res.ok) {
        const root = await res.json();
        const a = root.analysis;
        if (a) {
          return {
            transcript: root.transcript || transcript,
            score: a.score || 0,
            feedback: a.feedback || '',
            improvedAnswer: a.improved_answer || '',
            what: a.coaching_breakdown?.what_to_include || '',
            how: a.coaching_breakdown?.how_to_structure || '',
            why: a.coaching_breakdown?.why_it_works || '',
            coachingMessage: a.coaching_message || '',
            retryRequired: Boolean(root.retry_required),
          };
        }
      }
    } catch {
      // Fallback cleanly to deterministic local evaluation
    }
  }
  return buildLocalEvaluation(questionText, transcript, roleTitle);
}
