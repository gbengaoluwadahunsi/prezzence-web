// Draws the interviewer's still portrait on the stage canvas

const AVATAR_LANDMARKS = {
  amina: {
    src: './assets/interviewer_sophia.jpg',
    mouthX: 0.48,
    mouthY: 0.515,
    mouthW: 0.21,
    lipH: 0.044,
    chinY: 0.635,
    eyeY: 0.305,
    eyeLX: 0.35,
    eyeRX: 0.595,
    eyeW: 0.095,
    eyeH: 0.036,
  },
  maya: {
    src: './assets/interviewer_maya.jpg',
    mouthX: 0.52,
    mouthY: 0.475,
    mouthW: 0.19,
    lipH: 0.044,
    chinY: 0.605,
    eyeY: 0.275,
    eyeLX: 0.42,
    eyeRX: 0.65,
    eyeW: 0.090,
    eyeH: 0.034,
  },
  jonas: {
    src: './assets/interviewer_jonas.jpg',
    mouthX: 0.46,
    mouthY: 0.615,
    mouthW: 0.19,
    lipH: 0.038,
    chinY: 0.735,
    eyeY: 0.395,
    eyeLX: 0.26,
    eyeRX: 0.50,
    eyeW: 0.088,
    eyeH: 0.034,
  },
};

const imageCache = new Map();

function loadPortrait(src) {
  if (imageCache.has(src)) return imageCache.get(src);
  const entry = { img: new Image(), loaded: false };
  entry.img.onload = () => {
    entry.loaded = true;
  };
  entry.img.src = src;
  imageCache.set(src, entry);
  return entry;
}

let activeWordBoost = 0;
let lastPulseAt = 0;

export function triggerAvatarWordPulse() {
  activeWordBoost = 1;
  lastPulseAt = performance.now();
}

let activeCleanup = null;

export function stopAvatarLoop() {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }
}

export function mountTalkingAvatar(canvas, interviewerId, { isSpeaking }) {
  stopAvatarLoop();
  if (!canvas || typeof canvas.getContext !== 'function') return;

  const lm = AVATAR_LANDMARKS[interviewerId] || AVATAR_LANDMARKS.amina;
  const entry = loadPortrait(lm.src);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let rafId = 0;
  let stopped = false;

  function drawFrame() {
    if (stopped) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width || canvas.clientWidth || 640));
    const h = Math.max(1, Math.round(rect.height || canvas.clientHeight || 520));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, w, h);

    if (!entry.loaded || !entry.img.naturalWidth) {
      rafId = requestAnimationFrame(drawFrame);
      return;
    }

    // Static portrait: no lip, blink or head motion
    const img = entry.img;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const scale = Math.min(w / iw, h / ih) * 0.95;
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.drawImage(img, 0, 0, iw, ih, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);

    rafId = requestAnimationFrame(drawFrame);
  }

  rafId = requestAnimationFrame(drawFrame);

  activeCleanup = () => {
    stopped = true;
    if (rafId) cancelAnimationFrame(rafId);
  };
}
