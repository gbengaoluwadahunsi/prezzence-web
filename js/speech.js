// Browser Web Speech API (TTS + SpeechRecognition) and microphone capture helpers

export function isSpeechSynthesisSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function isSpeechRecognitionSupported() {
  return typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

// Warm up voice list early so Chrome/Edge voices are ready before first speakText()
if (isSpeechSynthesisSupported()) {
  try {
    window.speechSynthesis.getVoices();
  } catch {
    // Ignore
  }
}

function getVoicesReady(timeoutMs = 280) {
  if (!isSpeechSynthesisSupported()) return Promise.resolve([]);
  const existing = window.speechSynthesis.getVoices();
  if (existing && existing.length > 0) return Promise.resolve(existing);

  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve(window.speechSynthesis.getVoices() || []);
    };
    const onChanged = () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', onChanged);
      finish();
    };
    window.speechSynthesis.addEventListener?.('voiceschanged', onChanged);
    setTimeout(finish, timeoutMs);
  });
}

const FEMALE_VOICE_RE = /\b(aria|ava|jenny|zira|hazel|susan|libby|sonia|samantha|victoria|karen|moira|tessa|fiona|serena|emma|olivia|clara|chloe|natasha|michelle|ana|elena|helena|heera|kalpana|veena|lekha|female|woman)\b|google us english/i;
const MALE_VOICE_RE = /\b(david|mark|guy|george|ryan|andrew|brian|daniel|alex|fred|christopher|eric|steffan|tony|thomas|liam|richard|ravi|hemant|male|man)\b/i;

export function pickVoiceForInterviewer(voices, lang = 'en-US', interviewerId = 'amina') {
  if (!voices || !voices.length) return null;
  const wantMale = interviewerId === 'jonas';
  const normalizedLang = (lang || 'en-US').toLowerCase();
  const langPrefix = normalizedLang.split('-')[0];

  const langMatched = voices.filter((v) => (v.lang || '').toLowerCase().startsWith(langPrefix));
  const pool = langMatched.length ? langMatched : voices;

  let best = pool[0];
  let bestScore = -Infinity;

  for (const v of pool) {
    const name = v.name || '';
    const vLang = (v.lang || '').toLowerCase();
    let score = 0;

    const isFem = FEMALE_VOICE_RE.test(name);
    const isMal = MALE_VOICE_RE.test(name);

    if (wantMale) {
      if (isMal && !isFem) score += 120;
      else if (isFem && !isMal) score -= 120;
    } else {
      if (isFem && !isMal) score += 120;
      else if (isMal && !isFem) score -= 120;
    }

    if (vLang === normalizedLang) score += 20;
    else if (vLang.startsWith(langPrefix)) score += 10;

    if (/natural|neural|online/i.test(name)) score += 18;
    if (/google/i.test(name)) score += 8;

    if (score > bestScore) {
      bestScore = score;
      best = v;
    }
  }

  return best;
}

let speechToken = 0;

export function stopSpeaking() {
  speechToken += 1;
  if (isSpeechSynthesisSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}

export async function speakText(text, lang = 'en-US', interviewerId = 'amina', { onStart, onBoundary, onEnd } = {}) {
  stopSpeaking();
  const token = speechToken;
  if (!text || !isSpeechSynthesisSupported()) {
    onEnd?.();
    return;
  }

  try {
    const voices = await getVoicesReady();
    if (token !== speechToken) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang || 'en-US';
    utterance.rate = interviewerId === 'jonas' ? 0.98 : 1.01;

    const chosen = pickVoiceForInterviewer(voices, lang, interviewerId);
    if (chosen) {
      utterance.voice = chosen;
    }

    const wantMale = interviewerId === 'jonas';
    const pickedMale = chosen && MALE_VOICE_RE.test(chosen.name) && !FEMALE_VOICE_RE.test(chosen.name);
    if (wantMale) {
      utterance.pitch = 0.90;
    } else if (!chosen || pickedMale) {
      // Lift pitch gently if OS lacked an explicit female voice
      utterance.pitch = 1.16;
    } else {
      utterance.pitch = interviewerId === 'maya' ? 1.06 : 1.03;
    }

    let ended = false;
    const finish = () => {
      if (ended) return;
      ended = true;
      onEnd?.();
    };

    utterance.onstart = () => onStart?.();
    utterance.onboundary = () => onBoundary?.();
    utterance.onend = finish;
    utterance.onerror = finish;

    window.speechSynthesis.speak(utterance);
    setTimeout(finish, Math.max(4000, Math.min(20000, text.length * 90)));
  } catch {
    onEnd?.();
  }
}

export async function requestMicrophonePermission() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    return { granted: false, reason: 'Microphone API unavailable in this browser context. You can still type your answers.' };
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((t) => t.stop());
    return { granted: true };
  } catch (err) {
    return {
      granted: false,
      reason: err?.name === 'NotAllowedError'
        ? 'Microphone permission was denied. You can allow it in browser settings or type your answers instead.'
        : 'No microphone detected. You can type your answers instead.',
    };
  }
}

export function createSpeechRecognizer({ lang = 'en-US', onTranscript, onError, onEnd }) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return null;

  const rec = new SR();
  rec.lang = lang || 'en-US';
  rec.continuous = true;
  rec.interimResults = true;

  let finalTranscript = '';

  rec.onresult = (event) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const chunk = event.results[i][0]?.transcript || '';
      if (event.results[i].isFinal) {
        finalTranscript += `${chunk} `;
      } else {
        interim += chunk;
      }
    }
    onTranscript?.(`${finalTranscript}${interim}`.trim());
  };

  rec.onerror = (event) => {
    onError?.(event?.error || 'speech-error');
  };

  rec.onend = () => {
    onEnd?.(finalTranscript.trim());
  };

  return {
    start: () => {
      try { rec.start(); } catch { /* ignore */ }
    },
    stop: () => {
      try { rec.stop(); } catch { /* ignore */ }
    },
  };
}
