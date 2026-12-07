// Ported from SessionScoring.kt + local coaching evaluation fallback

const FILLER_WORDS = new Set([
  'okay', 'ok', 'yes', 'no', 'hello', 'hi', 'hey', 'thanks', 'thank', 'fine', 'good',
  'alright', 'right', 'well', 'just', 'like', 'yeah', 'um', 'uh', 'music', 'shoot',
]);

const MIC_CHECK_PHRASES = [
  'can you hear me', 'how are you today', 'hello there', 'is it okay',
  'testing testing', 'testing one two', 'mic check', 'audio test',
  'are you there', "i'm going to do my", 'going to tell you',
];

const INTERVIEW_SIGNALS = [
  'because', 'result', 'outcome', 'customer', 'client', 'team', 'project', 'managed',
  'handled', 'resolved', 'improved', 'example', 'situation', 'challenge', 'delivered',
  'implemented', 'led', 'worked', 'helped', 'achieved', 'reduced', 'increased',
  'experience', 'understand', 'environment', 'explain', 'wanted', 'needed',
  'believe', 'decided', 'applied', 'started', 'completed', 'focused', 'learned',
  'approached', 'used', 'tried', 'created', 'developed', 'supported', 'chose',
  'role', 'company', 'field', 'background', 'skill', 'goal', 'approach',
  'encouraged', 'motivated', 'interested', 'responsible', 'involved',
];

const STOP_WORDS = new Set([
  'about', 'when', 'where', 'would', 'could', 'should', 'your', 'you', 'with', 'that', 'this',
  'from', 'into', 'have', 'were', 'been', 'will', 'tell', 'give', 'describe', 'please',
  'time', 'role', 'background', 'question', 'answer', 'interview', 'there', 'their', 'them',
]);

function meaningfulWords(lower) {
  return lower.split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !FILLER_WORDS.has(w));
}

export function isPlaceholderTranscript(transcript) {
  const normalized = String(transcript || '').trim().toLowerCase();
  if (!normalized) return true;
  if (normalized === 'no clear speech was captured.') return true;
  if (normalized.startsWith('[audio received') || normalized.startsWith('[audio captured')) return true;
  if (normalized.includes('blank audio') || normalized === '[blank]' || normalized === '[silence]') return true;
  if (normalized === '[music]' || normalized === '[noise]') return true;
  if (/^\[[^\]]+\]$/.test(normalized)) return true;
  return false;
}

export function isBlankTranscript(transcript) {
  return isPlaceholderTranscript(transcript);
}

export function formatTranscriptForDisplay(transcript) {
  return isPlaceholderTranscript(transcript) ? 'No response' : String(transcript).trim();
}

export function isSubstantiveAnswer(transcript) {
  const raw = String(transcript || '').trim();
  if (isBlankTranscript(raw)) return false;
  const lower = raw.toLowerCase();
  if (lower.includes('[music]') || lower.includes('[silence]') || lower.includes('[noise]')) return false;

  const words = meaningfulWords(lower);
  if (words.length < 14 && MIC_CHECK_PHRASES.some((p) => lower.includes(p))) return false;
  if (words.length < 14) return false;

  const signalHits = INTERVIEW_SIGNALS.filter((s) => lower.includes(s)).length;
  const personalActions = ['i ', 'my ', 'we ', 'our '].filter((p) => lower.includes(p)).length;
  if (signalHits < 1 && personalActions < 2) return false;

  const questionLikeRatio = words.filter((w) => w.length <= 3).length / words.length;
  const questionMarks = (lower.match(/\?/g) || []).length;
  if (questionMarks >= 2 && questionLikeRatio > 0.35) return false;

  return true;
}

export function sanitizeScore(transcript, score) {
  if (!isSubstantiveAnswer(transcript)) return 0;
  return Math.max(0, Math.min(100, Math.round(score || 0)));
}

export function analyzeAnswer(question, transcript) {
  if (!isSubstantiveAnswer(transcript)) {
    return { clarity: 0, relevance: 0, structure: 0, evidence: 0, conciseness: 0, overall: 0 };
  }

  const lower = String(transcript).toLowerCase().trim();
  const words = meaningfulWords(lower);
  const wordSet = new Set(words);

  const questionWords = new Set(
    String(question || '').toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length > 3 && !STOP_WORDS.has(w))
  );

  let overlap = 0;
  for (const qw of questionWords) {
    if (wordSet.has(qw)) overlap++;
  }

  const evidenceWords = [
    'customer', 'client', 'student', 'team', 'manager', 'project', 'issue', 'problem',
    'resolved', 'improved', 'reduced', 'increased', 'handled', 'measured', 'result', 'outcome',
  ].filter((w) => lower.includes(w)).length;

  const structureWords = ['situation', 'action', 'result', 'first', 'then', 'because', 'after', 'finally']
    .filter((w) => lower.includes(w)).length;

  const personalActionWords = ['i did', 'i worked', 'i handled', 'i called', 'i helped', 'i asked', 'i followed', 'i led', 'i built']
    .filter((w) => lower.includes(w)).length;

  const clamp = (n) => Math.max(0, Math.min(100, Math.round(n)));

  const clarity = clamp(
    (Math.min(words.length, 80) / 80) * 35 +
      (Math.min(structureWords, 3) / 3) * 35 +
      (lower.includes('because') || lower.includes('so that') ? 30 : 10)
  );

  const relevance = clamp((Math.min(overlap, 5) / 5) * 70 + (questionWords.size === 0 ? 30 : 22));

  const structure = clamp((Math.min(structureWords, 4) / 4) * 55 + (Math.min(personalActionWords, 2) / 2) * 45);

  const hasNumbers = /\b\d+[%x]?\b/.test(transcript);
  const evidence = clamp((Math.min(evidenceWords, 5) / 5) * 70 + (hasNumbers ? 30 : 0));

  const conciseness = words.length < 18 ? 35 : words.length <= 75 ? 88 : words.length <= 110 ? 68 : 45;

  const overall = clamp(
    clarity * 0.22 +
      relevance * 0.26 +
      structure * 0.22 +
      evidence * 0.20 +
      conciseness * 0.10
  );

  return { clarity, relevance, structure, evidence, conciseness, overall };
}

export function sessionSkillBreakdown(answers, questions) {
  const dims = answers
    .map((ans, idx) => {
      if (isBlankTranscript(ans.transcript) || ans.score <= 0) return null;
      const q = questions[idx]?.text || '';
      return analyzeAnswer(q, ans.transcript);
    })
    .filter(Boolean);

  if (!dims.length) return [];
  const avg = (key) => Math.round(dims.reduce((sum, d) => sum + d[key], 0) / dims.length);
  return [
    ['Clarity', avg('clarity')],
    ['Relevance', avg('relevance')],
    ['Structure', avg('structure')],
    ['Evidence', avg('evidence')],
    ['Conciseness', avg('conciseness')],
  ];
}

export function sessionScore(answers) {
  const scored = answers
    .filter((a) => !isBlankTranscript(a.transcript))
    .map((a) => Math.max(0, Math.min(100, a.score || 0)))
    .filter((s) => s > 0);
  if (!scored.length) return 0;
  return Math.max(0, Math.min(100, Math.round(scored.reduce((a, b) => a + b, 0) / scored.length)));
}

export function substantiveAnswerCount(answers) {
  return answers.filter((a) => !isBlankTranscript(a.transcript) && a.score > 0).length;
}

export function buildLocalEvaluation(questionText, transcript, roleTitle = 'this role') {
  const cleanTranscript = String(transcript || '').trim();
  const dims = analyzeAnswer(questionText, cleanTranscript);
  const substantive = isSubstantiveAnswer(cleanTranscript);

  if (!substantive) {
    return {
      transcript: cleanTranscript,
      score: 0,
      feedback: 'We could not detect enough interview detail yet. Try sharing a concrete example with what you did and the result.',
      improvedAnswer: buildLocalModelAnswer(questionText, roleTitle),
      what: 'Include a real situation, your specific action, and the measurable result.',
      how: 'Lead with 1 sentence of context, 2 sentences on your action, and 1 sentence on impact.',
      why: 'Concrete ownership and outcomes make your answer easy for interviewers to score highly.',
      coachingMessage: 'Let me help you refocus. Share one specific example and what happened as a result.',
      retryRequired: true,
    };
  }

  const score = dims.overall;
  const feedbackParts = [];
  if (dims.structure >= 65) feedbackParts.push('Clear flow from context to outcome.');
  else feedbackParts.push('Organize your response with Situation, Task, Action, and Result.');

  if (dims.evidence >= 65) feedbackParts.push('Good concrete details and impact signals.');
  else feedbackParts.push('Add a specific metric, timeframe, or concrete result to boost credibility.');

  if (dims.conciseness < 65) feedbackParts.push('Trim the setup so you reach your core action faster.');

  const coachingMessage =
    score < 40
      ? 'Good start! Add one concrete detail—what exactly did you do, and what happened as a result?'
      : score < 65
        ? 'You are on the right track. Highlight your personal decision and add a measurable outcome.'
        : score < 80
          ? 'Solid answer! Tightening the opening will make your impact stand out even more.'
          : 'Excellent answer! Clear structure, specific ownership, and strong signal.';

  return {
    transcript: cleanTranscript,
    score,
    feedback: feedbackParts.join(' '),
    improvedAnswer: buildLocalModelAnswer(questionText, roleTitle),
    what: 'Name the exact stake or problem, your personal decision, and the outcome you drove.',
    how: 'Use STAR: 15% Situation/Task, 55% Action ("I decided..."), 30% Result with a number or concrete change.',
    why: 'Interviewers score highest when they can trace your individual ownership directly to a result.',
    coachingMessage,
    retryRequired: false,
  };
}

export function buildLocalModelAnswer(questionText, roleTitle = 'this role') {
  const q = String(questionText || '').toLowerCase();
  if (q.includes('introduce yourself') || q.includes('background')) {
    return `[Situation] I have spent the last few years building hands-on experience aligned with ${roleTitle}, focusing on reliable execution and clear cross-team communication. [Task] In my most recent role, I was asked to take ownership of a high-visibility workflow that had inconsistent handoffs. [Action] I mapped the bottlenecks, aligned stakeholders around weekly milestones, and documented a repeatable playbook. [Result] Within two months we cut turnaround delays by 30%, which is the exact ownership mindset I want to bring to this ${roleTitle} role.`;
  }
  return `[Situation] In my previous ${roleTitle} work, our team faced an unexpected bottleneck with tight stakeholder expectations. [Task] I was responsible for keeping delivery on track without sacrificing quality. [Action] First, I clarified the highest-impact priority with the key stakeholder, broke the fix into clear owners, and communicated daily progress updates. [Result] We resolved the issue ahead of schedule, improved stakeholder confidence, and reduced repeat incidents by 25%.`;
}
