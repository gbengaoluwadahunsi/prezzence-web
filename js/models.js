// Ported from AppModels.kt & ComposeScreens.kt

export const FREE_SESSION_LIMIT = 3;

export const INTERVIEWERS = [
  {
    id: 'maya',
    name: 'Maya',
    title: 'People Lead',
    modelName: 'Lily',
    personality: 'friendly',
    avatar: './assets/interviewer_maya.jpg',
    bio: 'Warm, structured, and focused on communication and teamwork.',
  },
  {
    id: 'jonas',
    name: 'Jonas',
    title: 'Hiring Manager',
    modelName: 'Oliver',
    personality: 'tough',
    avatar: './assets/interviewer_jonas.jpg',
    bio: 'Direct, results-driven, and focused on ownership and tradeoffs.',
  },
  {
    id: 'amina',
    name: 'Sophia',
    title: 'Domain Expert',
    modelName: 'Sofia',
    personality: 'neutral',
    avatar: './assets/interviewer_sophia.jpg',
    bio: 'Analytical, fair, and focused on depth and real-world clarity.',
  },
];

export const TRACKS = [
  { id: 'job', title: 'Job Interview', desc: 'Practice for a role, company, or hiring panel.', color: '#6C63FF' },
  { id: 'promotion', title: 'Promotion', desc: 'Prepare to show impact, readiness, and leadership.', color: '#00D68F' },
  { id: 'pitch', title: 'Pitch', desc: 'Sharpen investor, sales, or presentation answers.', color: '#FFB020' },
  { id: 'leadership', title: 'Leadership', desc: 'Practice executive presence and people decisions.', color: '#24C8F2' },
  { id: 'behavioral', title: 'Behavioral', desc: 'Build stronger STAR stories and examples.', color: '#FF5A7A' },
  { id: 'technical', title: 'Technical', desc: 'Answer specialist and role-specific questions.', color: '#8E7DFF' },
];

export const PRACTICE_MODES = [
  { id: 'full', title: 'Full interview', desc: 'Practice a complete interview from start to finish.', color: '#7C3AED', track: 'job', length: 'standard' },
  { id: 'quick', title: 'Quick practice', desc: 'Answer a few short questions when you have limited time.', color: '#0EA5E9', track: 'job', length: 'quick' },
  { id: 'behavioral', title: 'Story questions', desc: 'Practice examples about teamwork, leadership, and problem solving.', color: '#10B981', track: 'behavioral', length: 'standard' },
  { id: 'technical', title: 'Role skills', desc: 'Practice questions about the real work in your target role.', color: '#F59E0B', track: 'technical', length: 'standard' },
  { id: 'promotion', title: 'Leadership questions', desc: 'Prepare for manager, senior, promotion, or impact questions.', color: '#EF4444', track: 'promotion', length: 'standard' },
];

export const ROLES = [
  'Customer Support Representative',
  'Administrative Assistant',
  'Teacher',
  'Sales Representative',
  'Project Coordinator',
  'Software Engineer',
];

export const LANGUAGES = [
  { id: 'en-US', name: 'English', native: 'English', code: 'US' },
  { id: 'es', name: 'Spanish', native: 'Español', code: 'ES' },
  { id: 'fr', name: 'French', native: 'Français', code: 'FR' },
  { id: 'de', name: 'German', native: 'Deutsch', code: 'DE' },
  { id: 'it', name: 'Italian', native: 'Italiano', code: 'IT' },
  { id: 'pt', name: 'Portuguese', native: 'Português', code: 'BR' },
  { id: 'zh', name: 'Chinese', native: '中文', code: 'CN' },
  { id: 'ja', name: 'Japanese', native: '日本語', code: 'JP' },
  { id: 'ko', name: 'Korean', native: '한국어', code: 'KR' },
  { id: 'ar', name: 'Arabic', native: 'العربية', code: 'SA' },
  { id: 'hi', name: 'Hindi', native: 'हिन्दी', code: 'IN' },
];

const ROLE_QUESTIONS = {
  'Administrative Assistant': [
    'Please introduce yourself and give me a quick overview of your background.',
    'How do you prioritize urgent requests from different people?',
    'Tell me about a time you kept an office or team organized under pressure.',
    'How do you handle confidential information?',
    'Describe a time you solved a scheduling or communication problem.',
  ],
  'Teacher': [
    'Please introduce yourself and give me a quick overview of your background.',
    'Tell me about a time you helped a struggling learner improve.',
    'How do you manage a classroom when attention is low?',
    'Describe how you plan lessons for different learning levels.',
    'How do you handle feedback from parents or school leadership?',
  ],
  'Sales Representative': [
    'Please introduce yourself and give me a quick overview of your background.',
    'Tell me about a time you handled a difficult objection.',
    'How do you qualify a new prospect?',
    'Describe a deal or customer conversation you moved forward.',
    'How do you recover after missing a sales target?',
  ],
  'Project Coordinator': [
    'Please introduce yourself and give me a quick overview of your background.',
    'Tell me about a time you coordinated work across multiple people.',
    'How do you handle a project that is falling behind?',
    'Describe a time you communicated risk early.',
    'How do you keep stakeholders aligned?',
  ],
  'Software Engineer': [
    'Please introduce yourself and give me a quick overview of your background.',
    'Tell me about a time you debugged a difficult issue.',
    'How do you balance speed and code quality?',
    'Describe a technical tradeoff you made.',
    'How do you explain technical work to non-technical people?',
  ],
  'Customer Support Representative': [
    'Please introduce yourself and give me a quick overview of your background.',
    'Tell me about a time you handled a frustrated customer.',
    'How do you decide when to escalate a customer issue?',
    'Describe a time you stayed calm under pressure.',
    'How would you manage a high volume of customer requests?',
  ],
};

const EXTRA_QUESTIONS = [
  'Tell me about feedback you received and how you used it.',
  'Describe a time you had to learn something quickly.',
  'Why are you interested in this opportunity now?',
];

export function panelIdsForStyle(style = 'Balanced') {
  const s = String(style).toLowerCase();
  if (['supportive', 'friendly', 'warm', 'encouraging'].includes(s)) {
    return ['amina', 'maya', 'jonas'];
  }
  if (['challenging', 'tough', 'direct', 'skeptical'].includes(s)) {
    return ['jonas', 'maya', 'amina'];
  }
  return ['maya', 'jonas', 'amina'];
}

export function panelInterviewersForStyle(style = 'Balanced') {
  const byId = Object.fromEntries(INTERVIEWERS.map((p) => [p.id, p]));
  return panelIdsForStyle(style).map((id) => byId[id]).filter(Boolean);
}

export function getInterviewerById(id) {
  return INTERVIEWERS.find((p) => p.id === id) || INTERVIEWERS[2];
}

export function questionsFor(role, panelStyle = 'Balanced', length = 'standard', track = 'job', companyName = '') {
  const normalized = (role || '').trim() || ROLES[0];
  let base = ROLE_QUESTIONS[normalized];

  if (!base) {
    base = [
      `Please introduce yourself and give me a quick overview of your background for ${normalized}.`,
      track === 'pitch'
        ? `Walk me through your core pitch for ${companyName || normalized} in under two minutes.`
        : `Tell me about a high-impact achievement that prepares you for ${normalized}.`,
      track === 'technical'
        ? `Describe a complex technical or domain tradeoff you made recently in ${normalized}.`
        : 'Tell me about a time you handled conflict or pushback from a colleague or stakeholder.',
      'How do you prioritize competing urgent deadlines when resources are tight?',
      'Describe a mistake or setback and what you changed afterward.',
    ];
  } else if (companyName) {
    base = base.map((q, idx) =>
      idx === base.length - 1 ? `Why are you excited about ${companyName} and this ${normalized} role?` : q
    );
  }

  const all = base.length >= 8 ? base : [...base, ...EXTRA_QUESTIONS.slice(0, 8 - base.length)];
  const count = length === 'quick' ? 3 : length === 'deep' ? 8 : 5;
  const panel = panelIdsForStyle(panelStyle);

  return all.slice(0, count).map((text, index) => ({
    id: index + 1,
    text,
    role: normalized,
    interviewerId: panel[index % panel.length],
    type: index === 0 ? 'introduction' : track === 'technical' && index % 2 === 1 ? 'technical' : 'behavioral',
    learnMoreTopic: '',
    learnMoreUrl: '',
  }));
}

export function resolvedLearnMoreTopic(question) {
  if (question.learnMoreTopic) return question.learnMoreTopic;
  const cleaned = String(question.text || '').trim().replace(/\s+/g, ' ').replace(/[?.!]+$/, '');
  if (!cleaned) return 'Interview question prep';
  return cleaned.length <= 72 ? cleaned : `${cleaned.slice(0, 69).trimEnd()}...`;
}

export function resolvedLearnMoreUrl(question) {
  const cleaned = String(question.text || '').trim().replace(/\s+/g, ' ').replace(/[?.!]+$/, '');
  const subject = cleaned || resolvedLearnMoreTopic(question) || question.role || 'behavioral interview questions';
  const roleHint = question.role && !subject.toLowerCase().includes(question.role.toLowerCase()) ? ` (${question.role})` : '';
  const rawQuery = `how to answer: ${subject}${roleHint} interview`.slice(0, 180);
  return `https://www.google.com/search?q=${encodeURIComponent(rawQuery)}`;
}

export function onboardingSetupForTrack(track) {
  switch ((track || 'job').toLowerCase()) {
    case 'promotion':
      return {
        title: 'Tell us about\nthe next level.',
        subtitle: 'We will tune practice around promotion readiness.',
        primaryLabel: 'TARGET ROLE OR LEVEL',
        primaryPlaceholder: 'Senior Product Manager',
        secondaryLabel: 'FUNCTION OR TEAM',
        secondaryPlaceholder: 'Product, Engineering, Sales',
        levelLabel: 'EXPERIENCE LEVEL',
        levelOptions: ['Junior', 'Mid', 'Senior', 'Executive'],
        detailsTitle: 'Promotion context',
        detailsSubtitle: 'Optional. Add scope, wins, and manager expectations.',
        detailNamePlaceholder: 'Company or team name',
        detailLinkPlaceholder: 'Promotion packet, review link, or notes URL',
        detailContextPlaceholder: 'Paste accomplishments, current scope, target level, feedback, or promotion criteria.',
        detailsHelp: 'Add the strongest context you have. Research can add public company context when enabled.',
        researchLabel: 'ONLINE COMPANY RESEARCH',
        askerLabel: 'WHO SHOULD CHALLENGE YOU?',
        askerHelp: 'Use single mode for direct manager practice, or panel mode for cross-functional promotion review.',
        coachStyleLabel: 'INTERVIEWER STYLE',
        coachStyleHelp: 'Choose how direct the promotion committee should feel.',
        difficultyLabel: 'READINESS BAR',
        skillQuestionsLabel: 'ASK LEADERSHIP-SPECIFIC QUESTIONS',
        skillQuestionsHelp: 'Useful for scope, judgment, ownership, influence, and strategic impact.',
      };
    case 'pitch':
      return {
        title: 'Tell us about\nthe pitch.',
        subtitle: 'We will tune objections, follow-ups, and clarity.',
        primaryLabel: 'WHAT ARE YOU PITCHING?',
        primaryPlaceholder: 'Seed round for Prezzence',
        secondaryLabel: 'AUDIENCE',
        secondaryPlaceholder: 'Investors, customers, partners',
        levelLabel: 'PITCH STAGE',
        levelOptions: ['Draft', 'Ready', 'High stakes', 'Executive'],
        detailsTitle: 'Pitch details',
        detailsSubtitle: 'Optional. Add deck context, ask, audience, and objections.',
        detailNamePlaceholder: 'Company, product, or idea name',
        detailLinkPlaceholder: 'Website, deck link, or product URL',
        detailContextPlaceholder: 'Paste your pitch, target audience, pricing, traction, risks, or objections you expect.',
        detailsHelp: 'Add the concrete pitch details. Research can add public market or company context when enabled.',
        researchLabel: 'ONLINE CONTEXT RESEARCH',
        askerLabel: 'WHO SHOULD ASK FOLLOW-UPS?',
        askerHelp: 'Use single mode for one decision-maker, or panel mode for multiple stakeholder angles.',
        coachStyleLabel: 'AUDIENCE STYLE',
        coachStyleHelp: 'Choose whether the audience feels encouraging, balanced, or skeptical.',
        difficultyLabel: 'OBJECTION LEVEL',
        skillQuestionsLabel: 'ASK DOMAIN-SPECIFIC OBJECTIONS',
        skillQuestionsHelp: 'Useful for investor, sales, product, and partnership pitches.',
      };
    case 'leadership':
      return {
        title: 'Tell us about\nyour leadership scenario.',
        subtitle: 'We will tune questions around judgment and executive presence.',
        primaryLabel: 'LEADERSHIP SCOPE',
        primaryPlaceholder: 'Head of Customer Success',
        secondaryLabel: 'ORG OR FUNCTION',
        secondaryPlaceholder: 'Operations, Product, People',
        levelLabel: 'EXPERIENCE LEVEL',
        levelOptions: ['Junior', 'Mid', 'Senior', 'Executive'],
        detailsTitle: 'Scenario context',
        detailsSubtitle: 'Optional. Add team size, stakes, and decision context.',
        detailNamePlaceholder: 'Company, team, or business unit',
        detailLinkPlaceholder: 'Company site or context link',
        detailContextPlaceholder: 'Paste the leadership challenge, team context, metrics, conflicts, or strategic decision.',
        detailsHelp: 'Add enough context for realistic leadership follow-ups. Research can add public company context.',
        researchLabel: 'ONLINE ORG RESEARCH',
        askerLabel: 'WHO SHOULD ASK QUESTIONS?',
        askerHelp: 'Panel mode is useful for leadership because it creates multiple executive perspectives.',
        coachStyleLabel: 'INTERVIEWER STYLE',
        coachStyleHelp: 'Choose how direct and senior the leadership conversation should feel.',
        difficultyLabel: 'PRESSURE LEVEL',
        skillQuestionsLabel: 'ASK STRATEGIC JUDGMENT QUESTIONS',
        skillQuestionsHelp: 'Useful for conflict, prioritization, people leadership, strategy, and tradeoffs.',
      };
    case 'behavioral':
      return {
        title: 'Tell us about\nyour stories.',
        subtitle: 'We will tune STAR practice around your examples.',
        primaryLabel: 'TARGET ROLE OR THEME',
        primaryPlaceholder: 'Customer Success Manager',
        secondaryLabel: 'STORY AREA',
        secondaryPlaceholder: 'Leadership, conflict, ownership',
        levelLabel: 'EXPERIENCE LEVEL',
        levelOptions: ['Junior', 'Mid', 'Senior', 'Executive'],
        detailsTitle: 'Story context',
        detailsSubtitle: 'Optional. Add examples, achievements, and weak spots.',
        detailNamePlaceholder: 'Company, team, or project',
        detailLinkPlaceholder: 'Resume, portfolio, or context link',
        detailContextPlaceholder: 'Paste story bullets, wins, failures, conflicts, metrics, or examples you want to practice.',
        detailsHelp: 'Add real examples for better follow-ups. Research can add public company context when enabled.',
        researchLabel: 'ONLINE CONTEXT RESEARCH',
        askerLabel: 'WHO SHOULD ASK FOLLOW-UPS?',
        askerHelp: 'Use single mode for focused STAR practice, or panel mode for varied follow-up styles.',
        coachStyleLabel: 'INTERVIEWER STYLE',
        coachStyleHelp: 'Choose how supportive or challenging the behavioral follow-ups should be.',
        difficultyLabel: 'FOLLOW-UP DEPTH',
        skillQuestionsLabel: 'ASK ROLE-SPECIFIC BEHAVIORAL QUESTIONS',
        skillQuestionsHelp: 'Useful when your stories need to connect to a specific role or industry.',
      };
    case 'technical':
      return {
        title: 'Tell us about\nthe technical role.',
        subtitle: 'We will tune specialist and role-specific questions.',
        primaryLabel: 'TECHNICAL ROLE',
        primaryPlaceholder: 'Backend Engineer',
        secondaryLabel: 'DOMAIN OR STACK',
        secondaryPlaceholder: 'TypeScript, cloud, data, ML',
        levelLabel: 'EXPERIENCE LEVEL',
        levelOptions: ['Junior', 'Mid', 'Senior', 'Executive'],
        detailsTitle: 'Technical context',
        detailsSubtitle: 'Optional. Add stack, job description, and focus areas.',
        detailNamePlaceholder: 'Company or team name',
        detailLinkPlaceholder: 'Job link, repo, portfolio, or product URL',
        detailContextPlaceholder: 'Paste job requirements, stack, architecture topics, system design focus, or project notes.',
        detailsHelp: 'Add technical context for sharper specialist questions. Research can add public company context.',
        researchLabel: 'ONLINE COMPANY RESEARCH',
        askerLabel: 'WHO SHOULD ASK QUESTIONS?',
        askerHelp: 'Use single mode for one interviewer, or panel mode for recruiter, hiring manager, and technical depth.',
        coachStyleLabel: 'INTERVIEWER STYLE',
        coachStyleHelp: 'Choose how direct the technical interviewer should be.',
        difficultyLabel: 'TECHNICAL DIFFICULTY',
        skillQuestionsLabel: 'ASK DEEP TECHNICAL QUESTIONS',
        skillQuestionsHelp: 'Useful for coding, architecture, systems, domain knowledge, and tradeoffs.',
      };
    default:
      return {
        title: 'Tell us about\nthe role.',
        subtitle: 'We will tune your questions to match.',
        primaryLabel: 'ROLE YOU WANT',
        primaryPlaceholder: 'Senior Product Manager',
        secondaryLabel: 'INDUSTRY',
        secondaryPlaceholder: 'Customer Service',
        levelLabel: 'EXPERIENCE LEVEL',
        levelOptions: ['Junior', 'Mid', 'Senior', 'Executive'],
        detailsTitle: 'Company or job details',
        detailsSubtitle: 'Optional. Helps the app ask better questions.',
        detailNamePlaceholder: 'Company name, e.g. Stripe or Goldman Sachs',
        detailLinkPlaceholder: 'Website or job link',
        detailContextPlaceholder: 'Paste job description, company notes, products, market, or interview focus.',
        detailsHelp: 'Paste details for the best results. Online research can add public company context when enabled.',
        researchLabel: 'ONLINE COMPANY RESEARCH',
        askerLabel: 'WHO SHOULD ASK QUESTIONS?',
        askerHelp: 'Start with one interviewer for speed, or use panel mode when you want multiple interviewer styles.',
        coachStyleLabel: 'INTERVIEWER STYLE',
        coachStyleHelp: 'Choose whether the interviewer feels supportive, balanced, or challenging.',
        difficultyLabel: 'QUESTION DIFFICULTY',
        skillQuestionsLabel: 'ASK ROLE-SPECIFIC SKILL QUESTIONS',
        skillQuestionsHelp: 'Useful for software, finance, healthcare, law, sales, and other specialist roles.',
      };
  }
}

export function resolvedPracticeStatus(summary) {
  const backend = String(summary.status || '').trim().toLowerCase();
  if (summary.total > 0 && summary.answered >= summary.total && summary.score > 0) return 'Completed';
  if (backend === 'completed' && summary.answered > 0 && summary.score <= 0) return 'In progress';
  if (summary.answered > 0) return 'In progress';
  return 'Started';
}
