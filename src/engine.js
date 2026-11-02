// ---------- helpers
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const linear = p => p;
const ease = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
const easeIn = p => p * p * p;
const easeOut = p => 1 - (1 - p) ** 3;
const backOut = p => {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
};
// Progress from 0 to 1 over the d seconds after `a`, eased by f; with d <= 0, a step at `a` (a hard cut)
function P(t, a, d, f = ease) {
  if (d <= 0) return f(t >= a ? 1 : 0);
  return f(clamp((t - a) / d));
}
const lerp = (a, b, p) => a + (b - a) * p;
const win = (t, a, b, f = 0.4) => P(t, a, f) * (1 - P(t, b, f)); // visible between a and b
// Scale of a short swell when a value or status changes at `at`: 1 + amp at its peak, 1 outside it
const swell = (t, at, amp) => 1 + amp * Math.max(0, 1 - Math.abs(t - at - 0.1) / 0.25);
// Position that starts at `from`, then eases to each [at, x, y] stop in turn, over d seconds or the stop's own
// duration ([at, x, y, d]); stops may overlap. Used for a scene camera offset (`shift`) or a route.
function pan(t, from, stops, d) {
  let [x, y] = from;
  for (const [a, sx, sy, sd = d] of stops) { const p = P(t, a, sd); x = lerp(x, sx, p); y = lerp(y, sy, p); }
  return [x, y];
}
// Point at u (0 to 1) of the cubic Bezier curve of control points [p0, p1, p2, p3], each one [x, y]
function bezier([p0, p1, p2, p3], u) {
  const v = 1 - u;
  const at = k => v * v * v * p0[k] + 3 * v * v * u * p1[k] + 3 * v * u * u * p2[k] + u * u * u * p3[k];
  return [at(0), at(1)];
}
// SVG path of an S-curve from (x0, y0) to (x1, y1), its control points level with its ends at their midpoint: it
// leaves and arrives horizontally, or vertically if `vertical`
function sCurveD(x0, y0, x1, y1, vertical = false) {
  if (vertical) {
    const ym = (y0 + y1) / 2;
    return `M ${x0} ${y0} C ${x0} ${ym} ${x1} ${ym} ${x1} ${y1}`;
  }
  const xm = (x0 + x1) / 2;
  return `M ${x0} ${y0} C ${xm} ${y0} ${xm} ${y1} ${x1} ${y1}`;
}
// SVG path through the points of an orthogonal line, its corners rounded with radius r (less where a segment is too
// short); repeated points are skipped
function roundedPath(points, r) {
  const pts = points.filter((p, i) => i === 0 || p[0] !== points[i - 1][0] || p[1] !== points[i - 1][1]);
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1], [x, y] = pts[i], [nx, ny] = pts[i + 1];
    const inLen = Math.hypot(x - px, y - py), outLen = Math.hypot(nx - x, ny - y);
    const corner = Math.min(r, inLen / 2, outLen / 2);
    const from = [x - (x - px) / inLen * corner, y - (y - py) / inLen * corner];
    const to = [x + (nx - x) / outLen * corner, y + (ny - y) / outLen * corner];
    d += ` L ${from[0]} ${from[1]} Q ${x} ${y} ${to[0]} ${to[1]}`;
  }
  const last = pts[pts.length - 1];
  return d + ` L ${last[0]} ${last[1]}`;
}
// The point at fraction u (0 to 1) of a line through points (straight segments), at constant speed: a chip or a
// card moving along a connector
function pointAlong(points, u) {
  const lengths = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
  let rest = clamp(u) * lengths.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lengths.length; i++) {
    if (rest <= lengths[i] || i === lengths.length - 1) {
      const p = lengths[i] > 0 ? clamp(rest / lengths[i]) : 1;
      return [lerp(points[i][0], points[i + 1][0], p), lerp(points[i][1], points[i + 1][1], p)];
    }
    rest -= lengths[i];
  }
  return points[points.length - 1];
}
// Global time, the ambient clock. Endless loops (a pulse, a flow, a breathing slot) read it: in the live player G
// keeps real time while the scene time t slows down at 0.5x, and the player only counts the story moving on t as
// motion. A loop that starts with its scene reads G - this.start in update(), which equals t in frozen frames.
// Story animations stay on t.
let G = 0;

const stage = document.getElementById('stage');

// Deterministic star field: a fixed-seed generator, so every page and every render worker draws the same sky.
// Draws 110 stars over a 1920x1080 area of `sky`; the live player draws extra tiles with other seeds.
function drawStars(sky, seed) {
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 110; i++) {
    const star = document.createElement('i');
    star.style.left = (random() * 1920) + 'px';
    star.style.top = (random() * 1080) + 'px';
    star.style.opacity = (0.08 + random() * 0.35).toFixed(2);
    if (random() > .85) star.style.width = star.style.height = '3px';
    sky.appendChild(star);
  }
}
drawStars(document.getElementById('sky'), 7);

// A div of class `abs cls` holding html, with the css styles, appended to parent. It starts hidden, for place() or
// an opacity to show it, unless css sets its opacity (opacity: 1 for a layer or a part always shown).
function E(parent, html = '', cls = '', css = {}) {
  const e = document.createElement('div');
  e.className = 'abs ' + cls;
  e.innerHTML = html;
  e.style.opacity = 0;
  Object.assign(e.style, css);
  parent.appendChild(e);
  return e;
}
function place(e, x, y, s = 1, o = 1, r = 0) {
  e.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${r}deg) scale(${s})`;
  e.style.opacity = clamp(o);
  e.style.visibility = o <= 0.001 ? 'hidden' : 'visible';
}
const SVGNS = 'http://www.w3.org/2000/svg';
function svgLayer(parent) {
  const s = document.createElementNS(SVGNS, 'svg');
  s.setAttribute('width', 1920); s.setAttribute('height', 1080);
  s.setAttribute('viewBox', '0 0 1920 1080');
  s.classList.add('layer');
  s.innerHTML = '<defs></defs>';
  parent.appendChild(s);
  return s;
}
// Number of arrow head markers created so far: it makes each marker id unique in the document
let arrowHeadCount = 0;
// Arrow head marker of `color` in an SVG layer, created on first use and cached on the layer by color (no id is
// built from the color). Its fill is explicit: WebKit (Safari) does not render fill="context-stroke".
function arrowHead(svg, color) {
  svg._heads ??= new Map();
  if (!svg._heads.has(color)) {
    arrowHeadCount += 1;
    const id = `ah${arrowHeadCount}`;
    const marker = document.createElementNS(SVGNS, 'marker');
    const attrs = { id, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 5, markerHeight: 5,
      orient: 'auto-start-reverse' };
    for (const [name, value] of Object.entries(attrs)) marker.setAttribute(name, value);
    const head = document.createElementNS(SVGNS, 'path');
    head.setAttribute('d', 'M0,0 L10,5 L0,10 z');
    head.setAttribute('fill', color);
    marker.appendChild(head);
    svg.querySelector('defs').appendChild(marker);
    svg._heads.set(color, `url(#${id})`);
  }
  return svg._heads.get(color);
}
function path(svg, d, color, w, arrow = true, dash = null) {
  const p = document.createElementNS(SVGNS, 'path');
  p.setAttribute('d', d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', color);
  p.setAttribute('stroke-width', w); p.setAttribute('stroke-linecap', 'round');
  // draw() shows the arrow head only once the stroke is nearly drawn
  p._marker = arrow ? arrowHead(svg, color) : null;
  svg.appendChild(p);
  const L = p.getTotalLength();
  p._L = L; p._dash = dash;
  p.style.opacity = 0;
  return p;
}
// Sets a path's d, and its length (for draw()), only when it changes: update() runs every frame
function setD(pathEl, d) {
  if (pathEl._d === d) return;
  pathEl.setAttribute('d', d);
  pathEl._L = pathEl.getTotalLength();
  pathEl._d = d;
}
// Sets an element's HTML, only when it changes: update() runs every frame, and rewriting the same HTML costs a
// relayout for nothing
function setHtml(e, html) {
  if (e._html !== html) {
    e.innerHTML = html;
    e._html = html;
  }
}
// Sets an element's text, only when it changes, like setHtml()
function setText(e, text) {
  if (e._text !== text) {
    e.textContent = text;
    e._text = text;
  }
}
// draw: progress p of stroke drawing, o opacity
function draw(p, prog, o = 1) {
  if (p._dash) {
    p.setAttribute('stroke-dasharray', p._dash);
    p.setAttribute('stroke-dashoffset', -G * 40);
    p.style.opacity = o * clamp(prog);
  } else {
    p.setAttribute('stroke-dasharray', `${p._L} ${p._L}`);
    p.setAttribute('stroke-dashoffset', p._L * (1 - prog));
    p.style.opacity = prog > 0.001 ? o : 0;
  }
  // hide arrow head until nearly drawn; set on every call so the frame never depends on earlier ones
  if (p._marker) p.setAttribute('marker-end', prog > 0.92 ? p._marker : '');
}

// ---------- icons (stroke, 24 grid)
// The outline of the `shield` icon, without its check: an SVG path on the 24 grid
const SHIELD_OUTLINE = 'M12 3l8 3v6c0 4.5-3.4 7.7-8 9-4.6-1.3-8-4.5-8-9V6z';
const ICONS = {
  cal: '<rect x="3" y="5" width="18" height="16"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  mail: '<rect x="3" y="6" width="18" height="13"/><path d="M3 7l9 6 9-6"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M16 16l5 5"/>',
  server: '<rect x="4" y="4" width="16" height="7"/><rect x="4" y="13" width="16" height="7"/>'
    + '<path d="M8 7.5h.01M8 16.5h.01"/>',
  book: '<rect x="5" y="3" width="14" height="18"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  ticket: '<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z"/><path d="M15 7v10" stroke-dasharray="2 2"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 10-13h-7z"/>',
  code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2.5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  eye: '<path d="M2 12c3-6 17-6 20 0-3 6-17 6-20 0z"/><circle cx="12" cy="12" r="3"/>',
  play: '<path d="M7 4l13 8-13 8z"/>',
  retry: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
  upload: '<path d="M12 15V4M7 9l5-5 5 5"/><path d="M4 14v6h16v-6"/>',
  bot: '<rect x="4" y="8" width="16" height="12"/><path d="M12 4.5V8M9 13h.01M15 13h.01M9.5 16.5h5"/>'
    + '<circle cx="12" cy="3.5" r="1"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M15 9.2c-.6-.9-1.7-1.4-3-1.4-1.7 0-3 .9-3 2.1 0 2.8 6 1.5 6 4.3'
    + ' 0 1.2-1.3 2.1-3 2.1-1.4 0-2.6-.6-3.1-1.6M12 6v1.8M12 16.3V18"/>',
  cart: '<path d="M2 4h3l2.5 11h11L21 7H6.2"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/>',
  card: '<rect x="2.5" y="5" width="19" height="14"/><path d="M2.5 9.5h19M6 15h5"/>',
  // a screen over a keyboard
  laptop: '<rect x="5" y="5" width="14" height="10"/><path d="M5 15l-2 4h18l-2-4"/>',
  // an ID card: a portrait (head and shoulders) on the left, two text lines on the right
  idCard: '<rect x="2.5" y="5" width="19" height="14"/><circle cx="8" cy="10.5" r="2"/>'
    + '<path d="M4.5 16.5c0-2 1.6-3 3.5-3s3.5 1 3.5 3M14 10.5h4.5M14 14h4.5"/>',
  box: '<path d="M12 3l8.5 4.5v9L12 21l-8.5-4.5v-9z"/><path d="M3.5 7.5L12 12l8.5-4.5M12 12v9M7.8 5.3l8.5 4.5"/>',
  truck: '<path d="M14 18V5H2v13h3M9 18h6M19 18h3v-5l-4-5h-4"/><circle cx="7" cy="18" r="2"/>'
    + '<circle cx="17" cy="18" r="2"/>',
  lock: '<rect x="5" y="11" width="14" height="10"/><path d="M8 11V7a4 4 0 0 1 8 0v4M12 15v2"/>',
  // a shield with a check
  shield: `<path d="${SHIELD_OUTLINE}"/><path d="M8.5 12l2.5 2.5 4.5-5"/>`,
  // a key: its bow and its bit
  key: '<circle cx="7.5" cy="12" r="4"/><path d="M11.5 12H21M17.5 12v3.5M20.5 12v2.5"/>',
  // a key management service (KMS): a vault holding a key
  kms: '<rect x="3" y="4" width="18" height="16"/><circle cx="8.5" cy="12" r="2.5"/><path d="M11 12h6.5M15.5 12v2.5"/>',
  // a globe, its equator and a meridian: a network address
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/>'
    + '<path d="M12 3c2.4 2.5 3.6 5.5 3.6 9s-1.2 6.5-3.6 9c-2.4-2.5-3.6-5.5-3.6-9S9.6 5.5 12 3z"/>',
  // an identity badge on its clip: a photo and a name line
  badge: '<rect x="4" y="5" width="16" height="16"/><path d="M10 2.5h4V7h-4z"/><circle cx="12" cy="11.5" r="2"/>'
    + '<path d="M8.5 17.5c.7-1.4 2-2.1 3.5-2.1s2.8.7 3.5 2.1"/>',
  // a cloud on a flat base: a hosted service
  cloud: '<path d="M7 19h10.5a4.5 4.5 0 0 0 .4-9A6 6 0 0 0 6.3 11.6 3.8 3.8 0 0 0 7 19z"/>',
  food: '<path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-2.5 2-3 6-1 9h1"/>',
  hourglass: '<path d="M6 3h12M6 21h12"/><path d="M8 3v3.5l4 5.5-4 5.5V21M16 3v3.5L12 12l4 5.5V21"/>'
    + '<path d="M10 18.5h4"/>',
  // 8 trapezoidal teeth (tips at r 10, root circle r 7) around a center hole; centered on (12, 12) for gearSpin()
  gear: '<path d="M11.09 5.06L11.13 2.04L12.87 2.04L12.91 5.06'
    + 'A7 7 0 0 1 16.26 6.45L18.43 4.34L19.66 5.57L17.55 7.74'
    + 'A7 7 0 0 1 18.94 11.09L21.96 11.13L21.96 12.87L18.94 12.91'
    + 'A7 7 0 0 1 17.55 16.26L19.66 18.43L18.43 19.66L16.26 17.55'
    + 'A7 7 0 0 1 12.91 18.94L12.87 21.96L11.13 21.96L11.09 18.94'
    + 'A7 7 0 0 1 7.74 17.55L5.57 19.66L4.34 18.43L6.45 16.26'
    + 'A7 7 0 0 1 5.06 12.91L2.04 12.87L2.04 11.13L5.06 11.09'
    + 'A7 7 0 0 1 6.45 7.74L4.34 5.57L5.57 4.34L7.74 6.45'
    + 'A7 7 0 0 1 11.09 5.06z"/><circle cx="12" cy="12" r="3"/>',
};
function ICON(n, size, col, w = 1.8) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${col}"`
    + ` stroke-width="${w}" stroke-linecap="square" stroke-linejoin="miter" style="display:block">${ICONS[n]}</svg>`;
}

// ---------- components
// Options: `seed`, the phase of the blink (0 to 4.3 s), to give two orbs the same blink; by default each orb
// gets its own from a counter of the orbs built so far.
function makeLLM(parent, size, label = 'LLM', { seed } = {}) {
  const root = E(parent, `
    <div class="llm-glow"></div>
    <div class="llm-body"></div>
    <div class="llm-eye l"><div class="pupil"></div></div>
    <div class="llm-eye r"><div class="pupil"></div></div>
    <div class="llm-dots"><i></i><i></i><i></i></div>
    <div class="llm-q">?</div>
    ${label ? `<div class="under-label">${label}</div>` : ''}`, 'llm');
  root.style.width = size + 'px'; root.style.height = size + 'px'; root.style.fontSize = (size / 10) + 'px';
  // counted even with a `seed`, so the default seeds of the other orbs never depend on it
  makeLLM.n = (makeLLM.n || 0) + 1;
  const o = {
    root,
    eyes: root.querySelectorAll('.llm-eye'),
    pupils: root.querySelectorAll('.pupil'),
    dots: root.querySelector('.llm-dots'),
    dotI: root.querySelectorAll('.llm-dots i'),
    q: root.querySelector('.llm-q'),
    seed: seed ?? (makeLLM.n * 1.37) % 3,
  };
  return o;
}
function llmState(L, { think = 0, q = 0, look = 0, lookY = 0 } = {}) {
  const ph = (G + L.seed) % 4.3;
  const blink = ph < 0.16 ? 0.12 : 1;
  L.eyes.forEach(e => e.style.transform = `scaleY(${blink})`);
  L.pupils.forEach(p => p.style.transform = `translate(${look * 0.35}em, ${lookY * 0.35}em)`);
  L.dots.style.opacity = think;
  L.dotI.forEach((d, i) => d.style.transform = `translateY(${-Math.max(0, Math.sin(G * 6 - i * 0.9)) * 0.35}em)`);
  L.q.style.opacity = q; L.q.style.transform = `scale(${0.6 + 0.4 * q}) rotate(${Math.sin(G * 3) * 8}deg)`;
}
function gearSpin(app, on) {
  // the gear turns with the clock whenever it shows as on, so it never races while `on` fades
  app.gear.style.transform = `rotate(${on > 0 ? G * 220 : 0}deg)`;
  app.gear.style.opacity = 0.35 + 0.65 * on;
}

// kind: 'user', 'llm', 'tool' or 'bad'; a 'tool' card has no default label, pass `who`
function makeCard(parent, text, kind, who = null, width = null) {
  const labels = { user: 'YOU', llm: 'MODEL', bad: 'MODEL' };
  const w = who === null ? labels[kind] : who;
  const e = E(parent, `${w ? `<div class="who">${w}</div>` : ''}<div class="txt">${text}</div>`, 'card k-' + kind);
  if (width) e.style.width = width + 'px';
  e.txt = e.querySelector('.txt'); e.full = text;
  return e;
}
// Types a makeCard's text word by word, p from 0 to 1
function typeWords(card, p) {
  const words = card.full.split(' ');
  const n = Math.round(words.length * clamp(p));
  card.txt.innerHTML = words.map((w, i) => `<span style="opacity:${i < n ? 1 : 0}">${w}</span>`).join(' ');
}

// ---------- timeline
const scenes = [];
function scene(def) { scenes.push(def); }
// Default duration of a scene's fade-in and fade-out, in seconds: a scene's `fadeIn` and `fadeOut` override it
const SCENE_FADE = 0.5;
function autoDur(text) { return clamp(text.replace(/<[^>]+>/g,'').length / 16 + 0.6, 2.4, 8); }

// ---------- voice-over
// A theme opts in to a voice-over by calling voiceOver() in its own shared.js: one clip per subtitle, generated by
// `make voice` (scripts/voice.py) from the ElevenLabs API and listed with its duration by the generated
// voice/clips.js of the theme, which calls voiceClips(). A voiced subtitle lasts as long as its clip, plus VOICE_PAD.
// Without voiceOver(), VOICE stays null and every subtitle keeps its autoDur() timing. The engine never plays audio:
// the voice-over exists in the rendered MP4 only (render_video.py mixes the clips at the subtitle starts).

// The voice-over settings, JSON-serializable: scripts/voice.py reads them from the page to call the API.
let VOICE = null;
// The lexicon keys as one regex, longest key first: it replaces every key in a single pass, so a replacement is
// never matched again by a shorter key. null without a lexicon.
let voiceLexicon = null;
// The clips listed by voice/clips.js: spoken text -> { file, dur }. A Map, so a text such as "constructor" never
// finds an object property.
let VOICE_CLIPS = null;
// Seconds a voiced subtitle stays on screen after its clip ends: between two voiced clips, the silence is then
// VOICE_PAD + the 0.25 s gap between subtitles (see buildAll()) + the subtitle's `after`.
const VOICE_PAD = 0.2;

const VOICE_OPTIONS = [
  'voiceId', 'modelId', 'language', 'settings', 'seed', 'outputFormat', 'lexicon', 'tempo', 'trim', 'music',
];
const MUSIC_OPTIONS = ['prompt', 'plan', 'modelId', 'level', 'duck', 'fadeIn', 'fadeOut', 'ending'];
const MUSIC_PLAN_OPTIONS = ['styles', 'negativeStyles', 'endingStyles', 'endingNegativeStyles', 'endingDuration'];
// The ElevenLabs models that take a composition plan of chunks, the shape scripts/voice.py sends
const MUSIC_PLAN_MODELS = ['music_v2', 'music_v2_5'];

// The voiceOver() config of the page language: the English config itself, or its `languages` entry merged over it,
// with the entry's own language (default: its key) and lexicon only; null for a language without one, which is silent.
// Checks every entry, whatever the page language.
function voiceOfLanguage(config) {
  const languages = config?.languages ?? {};
  for (const [lang, options] of Object.entries(languages)) {
    if (lang === 'en' || !LANG_CODE.test(lang)) {
      throw new Error(`voiceOver() languages: ${lang} is not a language code other than en (two lowercase letters)`);
    }
    const unknown = Object.keys(options ?? {}).filter(key => !VOICE_OPTIONS.includes(key));
    if (unknown.length) {
      throw new Error(`voiceOver() languages.${lang}: unknown option ${unknown.join(', ')}; valid: ${VOICE_OPTIONS}`);
    }
  }
  const lang = playedLanguage();
  if (lang === 'en') return config;
  if (!Object.hasOwn(languages, lang)) return null;
  const options = languages[lang] ?? {};
  // The English language code would be sent with French text, and English respellings would mispronounce another
  // language: neither is inherited
  return { ...config, language: lang, ...options, lexicon: options.lexicon ?? {} };
}

// Opt the theme in to a voice-over. config: voiceId and modelId (required, ElevenLabs ids), language (ISO 639-1),
// settings (sent as is as the API's voice_settings, keys spelled as the API does: stability, similarity_boost...),
// seed (default 1), outputFormat (default 'mp3_44100_128', mp3_* or wav_*), lexicon ({ word: 'how to say it' },
// whole words, case-sensitive), tempo (default 1, 0.5 to 2: speeds the speech up or down, pitch kept; some models
// ignore the speed of `settings`) and trim (default true: cuts the silence the API leaves at both ends of a clip).
// tempo and trim apply when the clips are mixed, not to the committed clips: changing them costs no API call.
// music (default null): an instrumental bed under the voice, one track per theme, see voiceMusic().
// A subtitle's optional `say` replaces its text for the voice; `say: ''` keeps it silent.
// languages (default {}): the voice of each other language of the theme, { fr: { voiceId, language: 'fr', ... } },
// each option above merged over this English config, which it inherits unless the entry gives it (music included:
// `make voice` generates one track per language), except the language, the entry's key unless the entry gives it,
// and the lexicon, never inherited: the entry's own lexicon, or {} without one. A language with no entry is silent:
// VOICE stays null on its page, and its subtitles keep their autoDur() timing.
function voiceOver(config) {
  // An unknown key, such as a misspelled outputFormat, would silently fall back to a default
  const unknown = Object.keys(config ?? {}).filter(key => key !== 'languages' && !VOICE_OPTIONS.includes(key));
  if (unknown.length) throw new Error(`voiceOver(): unknown option ${unknown.join(', ')}; valid: ${VOICE_OPTIONS}`);
  config = voiceOfLanguage(config);
  if (config === null) return;
  if (!config?.voiceId) throw new Error('voiceOver() needs a `voiceId`, the ElevenLabs voice of the subtitles');
  if (!config.modelId) throw new Error("voiceOver() needs a `modelId`, the ElevenLabs model, e.g. 'eleven_v4'");
  VOICE = {
    voiceId: config.voiceId,
    modelId: config.modelId,
    language: config.language ?? null,
    settings: config.settings ?? null,
    seed: config.seed ?? 1,
    outputFormat: config.outputFormat ?? 'mp3_44100_128',
    lexicon: config.lexicon ?? {},
    tempo: config.tempo ?? 1,
    trim: config.trim ?? true,
    music: voiceMusic(config.music ?? null),
  };
  // the range of a single ffmpeg atempo stage, which keeps the pitch
  if (typeof VOICE.tempo !== 'number' || !(VOICE.tempo >= 0.5 && VOICE.tempo <= 2)) {
    throw new Error(`voiceOver(): tempo ${VOICE.tempo} is not a number from 0.5 to 2`);
  }
  if (typeof VOICE.trim !== 'boolean') throw new Error(`voiceOver(): trim ${VOICE.trim} is not true or false`);
  // An empty or blank key would match between any two non-letters and insert its replacement there
  if (Object.keys(VOICE.lexicon).some(key => !key.trim())) throw new Error('voiceOver(): the lexicon has an empty key');
  voiceLexicon = lexiconRegex(Object.keys(VOICE.lexicon));
}

// The music bed of voiceOver(), with its defaults, or null. config: prompt (what ElevenLabs composes) or, with ending:
// true, plan (a composition plan, see musicPlan()), one of the two; modelId (default 'music_v2_5'), level (dB,
// default -8: the music's loudness relative to the voice, where no one speaks), duck (dB, default 6: how much lower
// the music plays under the voice), fadeIn and fadeOut (seconds, default 1 and 3, at the start and at the end of the
// video) and ending (default false). `make voice` generates the track once, a little longer than the video; the
// render fades it out at the end. With ending: true, the track is composed at the video's length and plays its own
// ending at the end of the video, with no fade-out (fadeOut then defaults to 0, and any other value is an error). It
// changes no timing: the engine only passes it on.
function voiceMusic(config) {
  if (config === null) return null;
  const unknown = Object.keys(config).filter(key => !MUSIC_OPTIONS.includes(key));
  if (unknown.length) {
    throw new Error(`voiceOver() music: unknown option ${unknown.join(', ')}; valid: ${MUSIC_OPTIONS}`);
  }
  const plan = musicPlan(config.plan ?? null);
  // As in the API: a composition plan replaces the prompt
  if (plan !== null && config.prompt !== undefined) {
    throw new Error('voiceOver() music takes a `prompt` or a `plan`, not both');
  }
  if (plan === null && (typeof config.prompt !== 'string' || !config.prompt.trim())) {
    throw new Error('voiceOver() music needs a `prompt`, the description of the music to compose, or a `plan`');
  }
  const music = {
    prompt: config.prompt ?? null,
    plan,
    modelId: config.modelId ?? 'music_v2_5',
    level: config.level ?? -8,
    duck: config.duck ?? 6,
    fadeIn: config.fadeIn ?? 1,
    fadeOut: config.fadeOut ?? (config.ending ? 0 : 3),
    ending: config.ending ?? false,
  };
  if (typeof music.modelId !== 'string') throw new Error(`voiceOver() music: modelId ${music.modelId} is not a string`);
  if (!Number.isFinite(music.level)) throw new Error(`voiceOver() music: level ${music.level} is not a number of dB`);
  for (const name of ['duck', 'fadeIn', 'fadeOut']) {
    if (!(Number.isFinite(music[name]) && music[name] >= 0)) {
      throw new Error(`voiceOver() music: ${name} ${music[name]} is not a number from 0 up`);
    }
  }
  if (typeof music.ending !== 'boolean') {
    throw new Error(`voiceOver() music: ending ${music.ending} is not true or false`);
  }
  // The music's own ending plays to the last frame: a fade-out would hide it
  if (music.ending && music.fadeOut) {
    throw new Error('voiceOver() music: fadeOut does not apply with ending: true, which plays the music to its end');
  }
  if (plan !== null && !music.ending) throw new Error('voiceOver() music: a `plan` needs ending: true');
  if (plan !== null && !MUSIC_PLAN_MODELS.includes(music.modelId)) {
    throw new Error(`voiceOver() music: a \`plan\` needs one of the models ${MUSIC_PLAN_MODELS}, not ${music.modelId}`);
  }
  return music;
}

// The composition plan of a music bed with an ending, with its defaults, or null: `make voice` composes the piece as
// a main part, then a final section of endingDuration seconds (default 3, 3 to 120), so that the ending lands at
// the end of the video. config: styles and endingStyles (required: the styles and musical directions of each part,
// e.g. 'warm pulsing synths', 'resolved final chord'), negativeStyles and endingNegativeStyles (default []: those
// to keep out, e.g. 'vocals', 'fade-out'). A plan has no force_instrumental: keep the vocals out in the styles.
function musicPlan(config) {
  if (config === null) return null;
  const unknown = Object.keys(config).filter(key => !MUSIC_PLAN_OPTIONS.includes(key));
  if (unknown.length) {
    throw new Error(`voiceOver() music plan: unknown option ${unknown.join(', ')}; valid: ${MUSIC_PLAN_OPTIONS}`);
  }
  const plan = {
    styles: config.styles,
    negativeStyles: config.negativeStyles ?? [],
    endingStyles: config.endingStyles,
    endingNegativeStyles: config.endingNegativeStyles ?? [],
    endingDuration: config.endingDuration ?? 3,
  };
  for (const name of ['styles', 'negativeStyles', 'endingStyles', 'endingNegativeStyles']) {
    const styles = plan[name];
    if (!Array.isArray(styles) || styles.some(style => typeof style !== 'string' || !style.trim())) {
      throw new Error(`voiceOver() music plan: ${name} is not a list of styles, such as ['warm pulsing synths']`);
    }
  }
  if (!plan.styles.length || !plan.endingStyles.length) {
    throw new Error('voiceOver() music plan needs `styles` and `endingStyles`, each with one style at least');
  }
  // The API's bounds of a section
  if (!(Number.isFinite(plan.endingDuration) && plan.endingDuration >= 3 && plan.endingDuration <= 120)) {
    throw new Error(`voiceOver() music plan: endingDuration ${plan.endingDuration} is not a number from 3 to 120`);
  }
  return plan;
}

// One regex matching any of the keys as a whole word: neither preceded nor followed by a letter or a digit, in any
// script. Longest keys first, as an alternation takes the first alternative that matches. null without keys.
function lexiconRegex(keys) {
  if (!keys.length) return null;
  const longestFirst = [...keys].sort((a, b) => b.length - a.length);
  const alternatives = longestFirst.map(key => key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  return new RegExp(`(?<![\\p{L}\\p{N}])(?:${alternatives})(?![\\p{L}\\p{N}])`, 'gu');
}

// Called by the generated voice/clips.js of a voiced theme: map = { "<spoken text>": { file, dur } }, the clips of
// lang (voice/<lang>/clips.js in another language than English). A page lists the clips of all its languages and
// keeps those of the language it plays in.
function voiceClips(map, lang = 'en') {
  if (lang !== playedLanguage()) return;
  VOICE_CLIPS = new Map(Object.entries(map));
}

// The text the voice speaks for subtitle s: its `say`, else its text with its tags stripped and its entities decoded
// by the HTML parser; whitespace collapsed (no-break spaces included), so that a lexicon key of several words matches
// across a line break, then the lexicon applied, then trimmed. '' for a silent one.
function spokenText(s) {
  let text = s.say;
  if (text === undefined) {
    // An inert template: its content is parsed, never rendered, and its images never load
    const template = document.createElement('template');
    template.innerHTML = s.text;
    text = template.content.textContent;
  } else if (typeof text !== 'string') {
    throw new Error(`The subtitle "${s.text}" has a \`say\` that is not a string: use text, or '' for silence`);
  }
  text = text.replace(/\s+/g, ' ');
  if (voiceLexicon) text = text.replace(voiceLexicon, key => VOICE.lexicon[key]);
  return text.trim();
}

// The duration of subtitle s on screen. Without a voice-over, autoDur() of its text, and s stays untouched. With one,
// it sets s.spoken and s.voice ({ file, dur } of its clip, or null): a clip not generated yet, or whose text was
// edited since, falls back to autoDur(), so the page still plays while the text is being written (the render, SRT
// and Markdown exports refuse it: see require_clips() in scripts/voice.py).
function subDur(s) {
  if (!VOICE) return autoDur(s.text);
  s.spoken = spokenText(s);
  const clip = s.spoken ? VOICE_CLIPS?.get(s.spoken) : undefined;
  if (!clip) {
    s.voice = null;
    return autoDur(s.text);
  }
  s.voice = clip;
  return clip.dur + VOICE_PAD;
}

// One warning in the console of a voiced page whose spoken subtitles miss a clip, with the command that adds them
function warnMissingClips() {
  if (!VOICE) return;
  const subs = scenes.flatMap(sc => sc.subs);
  const missing = subs.filter(s => s.spoken && !s.voice).length;
  if (missing) console.warn(`voice-over: ${missing} subtitle(s) without a clip use autoDur(); run make voice`);
}

// The chapter scenes, in playing order: each chapter is one scene, which sets `chapter` (its number) and `title`.
// Filled by buildAll(); the intro and the outro have no chapter.
let chapterScenes = [];

function collectChapters() {
  chapterScenes = scenes.filter(sc => sc.chapter);
  chapterScenes.forEach((sc, i) => {
    if (sc.chapter !== i + 1) {
      throw new Error(`Chapter ${sc.chapter} plays as chapter ${i + 1}: number the chapter scenes 1, 2, 3... in order`);
    }
    if (!sc.title) throw new Error(`Chapter ${sc.chapter} has no title: set \`title\` next to \`chapter\``);
  });
}

// Translates the text of every scene into the page language (see i18n.js), before anything reads it: the subtitle
// timings follow the translated text. A `say` takes the translation of the English `say` when the dictionary has one,
// else it is dropped, so that the voice speaks the translated text; `say: ''` stays silent in every language. In
// English, tr() returns each text as is.
function translateScenes() {
  const english = playedLanguage() === 'en';
  for (const sc of scenes) {
    if (sc.title) sc.title = tr(sc.title);
    for (const s of sc.subs) {
      s.text = tr(s.text);
      if (!english && typeof s.say === 'string' && s.say) {
        const say = trOptional(s.say);
        if (say === undefined) delete s.say;
        else s.say = say;
      }
    }
    // new objects: a source list may be shared by several scenes, and must be translated once
    if (sc.sources) sc.sources = sc.sources.map(source => ({ ...source, label: tr(source.label) }));
  }
}

function buildAll() {
  translateScenes();
  collectChapters();
  // inserted before #hdr so the header, progress segments and subtitles stay on top of every scene
  const hdr = document.getElementById('hdr');
  let T = 0;
  for (const sc of scenes) {
    sc.start = T; let t = T + (sc.pre ?? 0.6);
    sc.cues = [];
    for (const s of sc.subs) {
      s.start = t; s.end = t + subDur(s);
      sc.cues.push(t - sc.start);
      t = s.end + 0.25 + (s.after ?? 0);
    }
    sc.end = t + (sc.post ?? 0.35); sc.dur = sc.end - sc.start; T = sc.end;
    // `holdBeforeEnd` (see player.js) and `headerOutAt` (see renderAt()) are seconds, or (c, dur) => seconds when
    // they follow the scene's cues c: resolved here, once the timings are known
    for (const name of ['holdBeforeEnd', 'headerOutAt']) {
      if (typeof sc[name] === 'function') sc[name] = sc[name](sc.cues, sc.dur);
    }
    sc.root = document.createElement('div'); sc.root.className = 'scene';
    stage.insertBefore(sc.root, hdr);
    sc.el = {};
    sc.build(sc.root, sc.el);
  }
  window.TOTAL = T;
  warnMissingClips();
  // header
  const segs = document.getElementById('segs');
  segs.innerHTML = chapterScenes.map(() => '<i><b></b></i>').join('');
}

// `g` is the ambient clock (G) driving continuous loops such as spinners and blinks; scenes animate on `t`.
function renderAt(t, g = t) {
  G = g;
  let cur = null;
  for (const sc of scenes) {
    const vis = t >= sc.start && t < sc.end;
    if (!vis) { sc.root.style.display = 'none'; continue; }
    cur = sc;
    sc.root.style.display = 'block';
    const lt = t - sc.start;
    const fadeIn = sc.fadeIn ?? SCENE_FADE, fadeOut = sc.fadeOut ?? SCENE_FADE;
    const o = P(lt, 0, fadeIn) * (1 - P(lt, sc.dur - fadeOut, fadeOut));
    sc.root.style.opacity = o;
    // optional `shift`: [dx, dy] or (t, c) => [dx, dy], centers the composition in the content frame (y 150-880,
    // middle 515)
    const sh = typeof sc.shift === 'function' ? sc.shift(lt, sc.cues) : sc.shift;
    sc.root.style.transform = sh ? `translate(${sh[0]}px,${sh[1]}px)` : '';
    sc.update(lt, sc.cues, sc.el);
  }
  // subtitles
  const sub = document.getElementById('sub');
  let st = null;
  for (const sc of scenes) for (const s of sc.subs) if (t >= s.start && t < s.end) st = s;
  if (st) {
    sub.innerHTML = st.text;
    const so = P(t, st.start, 0.18, linear) * (1 - P(t, st.end - 0.18, 0.18, linear));
    sub.parentNode.style.opacity = so;
  } else sub.parentNode.style.opacity = 0;
  // header, which fades in and out with each chapter, and the Temporal symbol, which stays fully visible across
  // chapter changes: it fades in over SCENE_FADE from the first chapter's start and out over SCENE_FADE before the
  // last chapter's end, whatever the fadeIn and fadeOut of those scenes
  const hdr = document.getElementById('hdr');
  const mark = document.getElementById('mark');
  if (cur && cur.chapter) {
    const lt = t - cur.start;
    // optional `headerOutAt`: the scene time at which the header fades out early, over 0.4 s (see buildAll())
    const headerOut = cur.headerOutAt === undefined ? 1 : 1 - P(lt, cur.headerOutAt, 0.4);
    hdr.style.opacity = P(lt, 0.2, 0.5) * (1 - P(lt, cur.dur - 0.5, 0.4)) * headerOut;
    const firstStart = chapterScenes[0].start;
    const lastEnd = chapterScenes[chapterScenes.length - 1].end;
    mark.style.opacity = P(t, firstStart, SCENE_FADE) * (1 - P(t, lastEnd - SCENE_FADE, SCENE_FADE));
    hdr.querySelector('.num').textContent = String(cur.chapter).padStart(2, '0');
    hdr.querySelector('.ttl').textContent = cur.title;
  } else {
    hdr.style.opacity = 0;
    mark.style.opacity = 0;
  }
  const segs = document.querySelectorAll('#segs i b');
  const chap = cur?.chapter || 0;
  segs.forEach((b, i) => {
    let f = 0;
    if (i + 1 < chap) f = 1;
    else if (i + 1 === chap) f = clamp((t - cur.start) / cur.dur);
    // whole pixels of the 56 px segment (#segs i in styles.css): a fractional edge varies from run to run
    b.style.width = Math.round(f * 56) + 'px';
  });
  // optional `segsOut`: the progress segments fade out with the header at the scene's end (the last chapter's cut
  // into an outro that opens on its last frame, which shows no segments)
  const segsOut = chap && cur.segsOut ? 1 - P(t - cur.start, cur.dur - 0.5, 0.4) : 1;
  document.getElementById('segs').style.opacity = chap ? segsOut : 0;
}

// Start a theme page, called by its last script: build every scene, then freeze on ?t=<seconds> (frame capture)
// or start the live player (startPlayer() comes from player.js, loaded after the scenes).
function boot() {
  // The page language shapes the text rendering (uppercase, font locl features, hyphenation) of the live page and the
  // frozen frames alike. English pages keep their <html lang="en"> untouched, so their frames stay pixel-identical.
  const lang = playedLanguage();
  if (lang !== 'en') document.documentElement.lang = lang;
  buildAll();
  const query = new URLSearchParams(location.search);
  if (query.has('t')) renderAt(parseFloat(query.get('t')));
  else startPlayer();
}
