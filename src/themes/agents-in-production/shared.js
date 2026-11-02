// ===================== Agents IA en production helpers (shared by the scenes of this theme)
// The video text is French (Tech.Rocks Paris): labels below are French, with a no-break space (\u00a0) before ":"
// and a narrow no-break space (\u202f) before "?", "!" and ";".

// ---------- the voice-over, for playback on a conference room's sound system (README.md, "Voice-over"): a serious
// French voice, set by the audio tag at the start of each subtitle's `say`; eleven_v4 ignores the API's speed, so
// `tempo` sets the pace. The lexicon respells, whole words, the English terms a French voice reads the French way
// ("Event" as the French "évent", "timer" as the verb "timer"), the way a French developer says them. The music
// bed stays audible in a hall: the default level and duck, which the quieter headphone levels would lose.
voiceOver({
  voiceId: 'Xy5q4w05TJGcKXPWeWoz',
  modelId: 'eleven_v4',
  language: 'fr',
  tempo: 1.08,
  trim: true,
  lexicon: {
    LLM: 'elle elle aime',
    'Event History': 'Ivènnte Histori',
    timer: 'taïmeur',
    token: 'tokène',
  },
  music: {
    // A composition plan, so that the ending is a section of its own, in the last three seconds of the video
    plan: {
      styles: [
        'modern, confident, cinematic electronic underscore for a tech conference keynote video',
        'warm pulsing synths', 'a subtle build', 'light and restrained percussion', 'instrumental', 'mono-safe mix',
      ],
      negativeStyles: ['vocals', 'singing', 'lead melody competing with speech', 'fade-out', 'early ending'],
      endingStyles: [
        'clear, conclusive ending', 'a resolved final chord struck at the start of the section', 'the chord rings out',
        'instrumental',
      ],
      endingNegativeStyles: ['vocals', 'fade-out', 'continuing groove', 'new melody'],
      endingDuration: 3,
    },
    level: -8,
    duck: 6,
    ending: true,
  },
});
// Seconds after the start of subtitle `sub` when its voice speaks a word, for the beats keyed to that word: `at`
// seconds into its clip as timed (word timestamps of the clip, trimmed and at the tempo above), when the clip lasted
// `dur` seconds; scaled to the clip's duration, so that a new tempo keeps each beat on its word, and `at` as is while
// the clip is missing. Re-time `at` when the spoken text changes.
function spokenAt(sub, at, dur) {
  return sub.voice ? at * sub.voice.dur / dur : at;
}

// ---------- the running example: a customer support agent handles ticket #4821, a refund request of 89 €
// Each step: its icon and its action, the label of its node
const TICKET_STEPS = [
  { icon: 'ticket', action: 'Lire le ticket' },
  { icon: 'box', action: 'Vérifier la commande' },
  { icon: 'coin', action: 'Rembourser' },
  { icon: 'mail', action: 'Répondre' },
];
// The number of events in the agent's Event History: the LLM call of each step, then its tool call. Events alternate
// as the rows of LUNCH_HISTORY, so isLLMRow() (src/shared.js) tells the LLM calls
const TICKET_EVENTS = 2 * TICKET_STEPS.length;
// The refund the customer asks for, in euros
const REFUND = 89;

// ===================== "le fil de l'exécution": the visual language of the video
// One language for every scene, drawn on the starry sky with no grid, boxes kept for the product's own screens:
// - the thread (makeThread, setThread): the agent's execution, a curve whose lit part, a violet to UV gradient with a
//   glow, runs from its start to its head over a dim track (the route ahead); the lit part can go dark, turn red, and
//   the thread can snap, a gap opening at a point (makeShards: the slivers of light it bursts into)
// - the step nodes (makeNode, setNodeState): orbs on the thread, each with its step icon, and its French label under
//   it; idle, running, paused, done or crashed
// - the Event History necklace (makeNecklace): a string hanging under the thread, outside the app, whose clasp is the
//   Temporal symbol, with EVENT HISTORY written along it; its beads (makeBead, placeBead) drop from the nodes and
//   string on, UV for an LLM call and neon for a tool call, each with its step icon; they freeze as they are saved
//   and flare as a replay reads them (placeNecklaceRunner: the light that runs along the string bead to bead)
// - the app light (makeAppLight, placeAppLight): the instance running the agent, a halo round the thread's head,
//   named in small mono above it, carrying its context as motes of light (makeMotes, moteOrbit)
// - the light counters (makeLightCounter): a label, a glowing value, coins of light (the LLM calls billed) and a note
// FIL is chapter 1's layout, whose last frame chapter 2 opens on.

// ---------- chapter 1's layout, in whole pixels on the stage. Its two timelines mirror each other, both centered on
// x 960 and spanning x 220-1700:
// - the thread winds across the upper half of the frame, from its start (where the app light is born) through the
//   four step nodes, 360 px apart, troughs and crests of a wave 120 px high so each node's label sits clear under
//   it, to its end; the wave is symmetric through its middle (960, 324), each end 200 px beyond its outer node
// - the necklace hangs below it: its clasp under the thread's start, its string symmetric about x 960, so its free
//   end falls near the thread's end; its 8 beads evenly spaced 180 px apart, each step's pair (its LLM call, then
//   its tool call) 90 px either side of the step's node
// The counters mirror each other under the necklace's ends: the bill aligned on the thread's start, the refund on
// its end. Three rows spread over the content frame, 64 px apart: the thread from y 220 (its crest nodes' tops) to
// 486 (its trough labels), the necklace from 550 (the clasp's top) to 646 (its lowest beads' rings), the counters from
// 710 to 840. The necklace's label and note hang between the counters on their lines: EVENT HISTORY on their values'
// middle (y 772), "Hors de l'app" on their notes' (y 826), well under the beads, so that chapter 2's magnifier lens,
// ring and handle, glides along the beads clear above them. The composition spans y 220-840 (its middle 530 with
// the notes, 513 before them), and y 150 at the top while the app light's label rides over a crest node.
const FIL = {
  start: [220, 324],
  nodes: [[420, 384], [780, 264], [1140, 384], [1500, 264]],
  end: [1700, 324],
  // the string from x0 to x1, its ends at y, its middle `sag` px lower; the beads' x, one per event (TICKET_EVENTS);
  // its label's baseline labelDy px under the string (at the lowest point, y 779), its capitals' middle on the
  // counters' values'
  necklace: {
    x0: 258, x1: 1662, y: 582, sag: 36, slots: [330, 510, 690, 870, 1050, 1230, 1410, 1590], labelDy: 161,
  },
  // the necklace's note ("Hors de l'app"), centered under its label, its capitals' middle on the counters' notes'
  note: [960, 826],
  // the counters, their top: the bill by its left edge, the refund, right-aligned, by its right edge
  bill: { left: 220, top: 710 },
  refund: { right: 1700, top: 710 },
  // TICKET RÉSOLU, on the line of the trough nodes' labels, under the last node: it mirrors "Lire le ticket" about
  // x 960
  done: { x: 1500, y: 472 },
};
// the thread's points: its start, the nodes, its end
FIL.points = [FIL.start, ...FIL.nodes, FIL.end];

// ---------- the thread
// SVG path of a wave through points [[x, y], ...]: an S-curve between each two points (sCurveD), leaving and reaching
// each one level, so every point is a crest, a trough or a step of the wave
function waveD(points) {
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length; i++) {
    const [px, py] = points[i - 1];
    const [x, y] = points[i];
    const xm = (px + x) / 2;
    d += ` C ${xm} ${py} ${xm} ${y} ${x} ${y}`;
  }
  return d;
}
// Number of threads and necklaces built so far: it makes the ids of their gradients and filters unique
let filCount = 0;
// The thread along the SVG path d, in the SVG layer svg: a dim track, then the lit part, a violet to UV gradient
// across the path's width, over a blurred glow. Returns { track, glow, lit, L (the path's length), at(len) (the point
// at len px along it, [x, y]), lengthAtX(x) (for a path that runs left to right: how far along it x is) }.
function makeThread(svg, d) {
  // the lit stroke's width, px; the glow under it is four times as wide
  const width = 4;
  filCount += 1;
  const gradientId = `fil-gradient-${filCount}`, blurId = `fil-blur-${filCount}`;
  const track = path(svg, d, `rgba(${RGB.ink},.16)`, 3, false);
  // the path's left and right ends, sampled along it: getBBox() reads nothing while the scene is hidden, as it is
  // when the scenes are built
  const xs = Array.from({ length: 65 }, (_, i) => track.getPointAtLength(track._L * i / 64).x);
  const left = Math.min(...xs), right = Math.max(...xs);
  svg.querySelector('defs').insertAdjacentHTML('beforeend',
    `<linearGradient id="${gradientId}" gradientUnits="userSpaceOnUse" x1="${left}" y1="0" x2="${right}"`
    + ` y2="0"><stop offset="0" stop-color="${C.violet}"/><stop offset="1" stop-color="${C.uv}"/></linearGradient>`
    + `<filter id="${blurId}" filterUnits="userSpaceOnUse" x="-200" y="-200" width="2320" height="1480">`
    + '<feGaussianBlur stdDeviation="7"/></filter>');
  const gradient = `url(#${gradientId})`;
  const glow = path(svg, d, gradient, width * 4, false);
  glow.setAttribute('filter', `url(#${blurId})`);
  const lit = path(svg, d, gradient, width, false);
  const L = track._L;
  const at = len => {
    const p = track.getPointAtLength(clamp(len, 0, L));
    return [p.x, p.y];
  };
  const lengthAtX = x => {
    let lo = 0, hi = L;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (at(mid)[0] < x) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  };
  return { track, glow, lit, gradient, L, at, lengthAtX };
}
// stroke-dasharray showing the first `shown` px of a path L px long, but for a gap `gap` px wide centered gapAt px
// along it. A dash of length 0 would draw a dot with the round cap: the part after the gap shows only once it is
// longer than nothing.
function gapDash(shown, L, gapAt, gap) {
  const before = gapAt - gap / 2, after = gapAt + gap / 2;
  if (gap <= 0 || shown <= before) return `${shown} ${2 * L}`;
  if (shown <= after) return `${before} ${2 * L}`;
  return `${before} ${gap} ${shown - after} ${2 * L}`;
}
// Draws the thread: its track up to `track` (0 to 1) of its length, its lit part from its start to `lit` px along it;
// a gap `gap` px wide at `gapAt` px through both (a snap); dark (0 to 1) fades the lit part out, red turns it red
function setThread(thread, { track = 1, lit = 0, gapAt = 0, gap = 0, dark = 0, red = false }) {
  const { L } = thread;
  thread.track.setAttribute('stroke-dasharray', gapDash(track * L, L, gapAt, gap));
  thread.track.style.opacity = track > 0 ? 1 : 0;
  const litO = lit > 0.5 ? 1 - dark : 0;
  const dash = gapDash(lit, L, gapAt, gap);
  const color = red ? C.red : thread.gradient;
  thread.lit.setAttribute('stroke-dasharray', dash);
  thread.lit.setAttribute('stroke', color);
  thread.lit.style.opacity = litO;
  thread.glow.setAttribute('stroke-dasharray', dash);
  thread.glow.setAttribute('stroke', color);
  thread.glow.style.opacity = 0.55 * litO;
}
// Shards of a snapped thread: n slivers of light in a color (an RGB triplet)
function makeShards(root, n, rgb) {
  return Array.from({ length: n }, () => E(root, '', '', {
    width: '5px', height: '20px', borderRadius: '3px', background: `rgb(${rgb})`,
    boxShadow: glowShadow(rgb, 1, { blur: 12, alpha: 0.8 }),
  }));
}
// The shards burst from (x, y) at `at`: each flies out its own hashed way (seed varies them between bursts), slows
// down, falls and spins, and fades out within d seconds
function placeShards(shards, t, at, x, y, { d = 0.9, reach = 260, seed = 0 } = {}) {
  const u = P(t, at, d, linear);
  shards.forEach((e, i) => {
    const angle = (i / shards.length + 0.5 * hash(seed + 3 * i + 1)) * 2 * Math.PI;
    const dist = reach * (0.45 + 0.55 * hash(seed + 3 * i + 2)) * easeOut(u);
    const spin = (hash(seed + 3 * i + 3) * 2 - 1) * 540 * u;
    const shown = u > 0 && u < 1;
    place(e, x + Math.cos(angle) * dist, y + Math.sin(angle) * dist + 220 * u * u, 1, shown ? (1 - u) ** 1.5 : 0,
      angle * 180 / Math.PI + 90 + spin);
  });
}

// ---------- the step nodes
// An orb `size` px wide with an `icon` px icon; its label, `label.font` px, in a fixed box `label.gap` px under it;
// the check of a done node, `check` px, on its ring at the top right
const NODE = { size: 88, icon: 36, check: 26, label: { gap: 30, w: 320, h: 28, font: 22 } };
// The look of each state: the ring, icon and label colors, the glow (an RGB triplet), the spinner of a running node,
// the slow breathing glow of a paused one, the check of a done one
const NODE_STATES = {
  idle: { ring: C.line, icon: C.slate, label: C.slate },
  running: { ring: C.violet, icon: C.ink, label: C.ink, rgb: RGB.violet, spin: true },
  paused: { ring: C.violet, icon: C.ink, label: C.ink, rgb: RGB.violet, breathe: true },
  done: { ring: C.neon, icon: C.ink, label: C.ink, check: true },
  crashed: { ring: C.red, icon: C.red, label: C.red, rgb: RGB.red },
};
// A step node: the orb with its icon, the spinner round it, the check and the label under it; place() centers the
// orb. Solid, so the thread passes under it.
function makeNode(root, icon, label) {
  const { size, check } = NODE;
  const node = E(root, '', '', { width: size + 'px', height: size + 'px' });
  const ring = size + 18;
  node.spin = E(node, '', '', {
    left: (size - ring) / 2 + 'px', top: (size - ring) / 2 + 'px', width: ring + 'px', height: ring + 'px',
    borderRadius: '50%', border: '3px solid transparent', borderTopColor: C.violet, borderRightColor: C.violet,
  });
  node.orb = E(node, ICON(icon, NODE.icon, C.slate, 1.8), '', {
    width: size + 'px', height: size + 'px', borderRadius: '50%', background: C.bg, border: `2px solid ${C.line}`,
    display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1,
  });
  node.icon = node.orb.querySelector('svg');
  // the check's center on the ring, 45 degrees up and right
  const checkAt = Math.round(size / 2 + size / 2 * Math.SQRT1_2 - check / 2);
  node.check = E(node, ICON('check', 18, C.bg, 3), '', {
    left: checkAt + 'px', top: Math.round(size / 2 - size / 2 * Math.SQRT1_2 - check / 2) + 'px',
    width: check + 'px', height: check + 'px', borderRadius: '50%', background: C.neon, display: 'flex',
    alignItems: 'center', justifyContent: 'center',
  });
  const { gap, w, h, font } = NODE.label;
  node.label = E(node, label, '', {
    left: (size - w) / 2 + 'px', top: size + gap + 'px', width: w + 'px', height: h + 'px',
    lineHeight: h + 'px', textAlign: 'center', fontSize: font + 'px', whiteSpace: 'nowrap', opacity: 1,
  });
  return node;
}
// Sets a node's state (a key of NODE_STATES); the spinner turns and the paused glow breathes on the ambient clock
function setNodeState(node, state) {
  const look = NODE_STATES[state];
  node.orb.style.borderColor = look.ring;
  node.icon.setAttribute('stroke', look.icon);
  node.label.style.color = look.label;
  const breath = look.breathe ? 0.55 + 0.45 * Math.sin(G * 2.4) : 1;
  node.orb.style.boxShadow = look.rgb ? glowShadow(look.rgb, breath, { blur: 34, spread: 4, alpha: 0.55 }) : '';
  node.spin.style.opacity = look.spin ? 1 : 0;
  node.spin.style.transform = look.spin ? `rotate(${Math.round((G * 320) % 360)}deg)` : '';
  node.check.style.opacity = look.check ? 1 : 0;
}

// ---------- the Event History necklace and its beads
// A bead `size` px wide with an `icon` px step icon; the ring of a saved bead, `ring` px wide
const BEAD = { size: 44, icon: 22, ring: 58 };
// The necklace: the string from (x0, y) to (x1, y), its middle `sag` px lower, fading out at its free end; its clasp,
// the official Temporal symbol, against its start; EVENT HISTORY written along it, labelDy px under it; its note,
// HORS DE L'APP, which each scene places. slots: the beads' x. Returns the necklace with its string, text, clasp and
// note, slots (the beads' resting centers, [x, y] in whole pixels) and atX(x) (the point of the string at x).
function makeNecklace(root, svg, { x0, x1, y, sag, slots, labelDy }) {
  // the clasp's width, px
  const clasp = 64;
  filCount += 1;
  const gradientId = `fil-string-${filCount}`, labelPathId = `fil-label-${filCount}`;
  const curve = dy => `M ${x0} ${y + dy} Q ${(x0 + x1) / 2} ${y + 2 * sag + dy} ${x1} ${y + dy}`;
  svg.querySelector('defs').insertAdjacentHTML('beforeend',
    `<linearGradient id="${gradientId}" gradientUnits="userSpaceOnUse" x1="${x0}" y1="0" x2="${x1}" y2="0">`
    + `<stop offset="0" stop-color="${C.slate}" stop-opacity=".7"/>`
    + `<stop offset=".9" stop-color="${C.slate}" stop-opacity=".7"/>`
    + `<stop offset="1" stop-color="${C.slate}" stop-opacity="0"/></linearGradient>`
    + `<path id="${labelPathId}" d="${curve(labelDy)}"/>`);
  const neck = { x0, x1, y, sag };
  neck.string = path(svg, curve(0), `url(#${gradientId})`, 2, false);
  neck.text = document.createElementNS(SVGNS, 'text');
  neck.text.innerHTML = `<textPath href="#${labelPathId}" startOffset="50%" text-anchor="middle">`
    + 'EVENT HISTORY</textPath>';
  Object.entries({ 'font-family': 'Mono', 'font-size': 18, 'letter-spacing': 5.4, fill: C.slate })
    .forEach(([name, value]) => neck.text.setAttribute(name, value));
  neck.text.style.opacity = 0;
  svg.appendChild(neck.text);
  neck.atX = x => {
    const u = (x - x0) / (x1 - x0);
    return [x, y + 4 * u * (1 - u) * sag];
  };
  neck.slots = slots.map(x => neck.atX(x).map(Math.round));
  neck.claspAt = [x0 - clasp / 2 - 6, y];
  neck.clasp = E(root,
    `<img src="${assetUrl('assets/temporal-symbol-light-cropped.svg')}" style="display:block;width:${clasp}px;`
    + `height:${clasp}px">`, '', { width: clasp + 'px', height: clasp + 'px' });
  neck.clasp.style.filter = `drop-shadow(0 0 14px rgba(${RGB.violet},.55))`;
  neck.note = E(root, "Hors de l'app", 'mono', {
    width: '220px', height: '20px', lineHeight: '20px', textAlign: 'center', fontSize: '14px',
    letterSpacing: '.14em', textTransform: 'uppercase', color: C.slate, whiteSpace: 'nowrap',
  });
  return neck;
}
// Shows the necklace from `at`: the clasp pops, the string draws from it, then its label fades in (the scene fades
// its note in with it); o: its opacity
function placeNecklace(neck, t, at, o = 1) {
  const pop = backPop(t, at - 0.1);
  place(neck.clasp, neck.claspAt[0], neck.claspAt[1], pop.s, pop.o * o);
  draw(neck.string, P(t, at, 0.8), o);
  neck.text.style.opacity = P(t, at + 0.4, 0.5) * o;
}
// A bead of the necklace, with its step icon: UV for an LLM call, neon for a tool call; its ring shows once saved
function makeBead(root, icon, isModelCall) {
  const { size, ring } = BEAD;
  const bead = E(root, ICON(icon, BEAD.icon, isModelCall ? C.ink : C.bg, 2), '', {
    width: size + 'px', height: size + 'px', borderRadius: '50%', background: isModelCall ? C.uv : C.neon,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  });
  bead.ring = E(bead, '', '', {
    left: (size - ring) / 2 + 'px', top: (size - ring) / 2 + 'px', width: ring + 'px', height: ring + 'px',
    borderRadius: '50%', border: `2px solid ${C.ink}`,
  });
  bead.rgb = isModelCall ? RGB.uv : RGB.neon;
  return bead;
}
// How long a bead takes to drop from its node to its slot
const BEAD_DROP = 0.55;
// A bead dropped at dropAt from `from` ([x, y]) onto its slot (x, y): it leaves sideways and falls (a curve whose
// control point is level with its start, above the slot), growing to its size. It lands BEAD_DROP seconds later and
// freezes there, saved: a flash of its color, and its ring closes in from wide and stays, faint. replayAt: when a
// replay reads it, a violet flare.
function placeBead(bead, t, { x, y, from, dropAt, replayAt = null }) {
  const landAt = dropAt + BEAD_DROP;
  if (t < dropAt) {
    place(bead, x, y, 1, 0);
    return;
  }
  const u = P(t, dropAt, BEAD_DROP, linear);
  const [x0, y0] = from;
  const bx = x0 + (x - x0) * (1 - (1 - u) ** 2);
  const by = y0 + (y - y0) * u * u;
  const grow = lerp(0.5, 1, P(t, dropAt, BEAD_DROP * 0.5));
  const flare = replayAt === null ? 0 : P(t, replayAt, 0.08, linear) * (1 - P(t, replayAt + 0.1, 0.6));
  const bump = swell(t, landAt - 0.1, 0.14) * (1 + 0.16 * flare);
  place(bead, u < 1 ? bx : x, u < 1 ? by : y, grow * bump, 1);
  const saved = P(t, landAt, 0.35, easeOut);
  const flash = t >= landAt ? 1 - P(t, landAt, 0.6) : 0;
  // no transform once it has closed in, so it rasters the same whatever frames came before
  bead.ring.style.transform = saved < 1 ? `scale(${lerp(2.2, 1, saved).toFixed(3)})` : '';
  bead.ring.style.opacity = t >= landAt ? Math.max(lerp(1, 0.4, P(t, landAt + 0.35, 0.5)), flare) : 0;
  bead.ring.style.borderColor = flare > 0.05 ? C.violet : C.ink;
  const glows = [glowShadow(bead.rgb, Math.max(flash, 0.35), { blur: 26, spread: 4, alpha: 0.8 }),
    glowShadow(RGB.violet, flare, { blur: 40, spread: 12, alpha: 0.95 })].filter(Boolean);
  bead.style.boxShadow = glows.join(',');
}
// The replay's light along the necklace: a spark that reaches slot i at times[i], running along the string from one
// slot to the next, and fades out just after the last one
function placeNecklaceRunner(spark, neck, t, times) {
  const last = times.length - 1;
  if (t < times[0] - 0.1 || t > times[last] + 0.3) {
    place(spark, 0, 0, 1, 0);
    return;
  }
  let x = neck.slots[last][0];
  for (let i = 0; i < last; i++) {
    if (t < times[i + 1]) {
      x = lerp(neck.slots[i][0], neck.slots[i + 1][0], clamp((t - times[i]) / (times[i + 1] - times[i])));
      break;
    }
  }
  const [rx, ry] = neck.atX(x);
  place(spark, rx, ry, 1, P(t, times[0] - 0.1, 0.1, linear) * (1 - P(t, times[last] + 0.05, 0.25, linear)));
}

// ---------- the app light
// The halo, `halo` px wide; the head, `core` px; the name and status of the instance, in a fixed box `label.gap` px
// above the head; the motes of its context circle the head at `moteR` px, clear of a node's orb and label
const LIGHT = { halo: 220, core: 16, moteR: 62, mote: 10, label: { gap: 74, w: 200, h: 40 } };
// The light of an app instance: its halo and head (build it before the nodes, which then cover the head when it
// reaches one), and its label (name, then status)
function makeAppLight(root) {
  const light = {};
  light.halo = E(root, '', '', { width: LIGHT.halo + 'px', height: LIGHT.halo + 'px', borderRadius: '50%' });
  light.core = E(root, '', '', {
    width: LIGHT.core + 'px', height: LIGHT.core + 'px', borderRadius: '50%', background: C.ink,
  });
  const { w, h } = LIGHT.label;
  light.label = E(root, '<div style="height:22px;line-height:22px;font-size:16px;letter-spacing:.14em;'
    + `color:${C.ink}"></div><div style="height:18px;line-height:18px;font-size:14px;letter-spacing:.12em"></div>`,
  'mono', { width: w + 'px', height: h + 'px', textAlign: 'center', whiteSpace: 'nowrap' });
  [light.name, light.status] = light.label.children;
  return light;
}
// halo background in a color (an RGB triplet)
const lightHalo = rgb => `radial-gradient(circle, rgba(${rgb},.5) 0%, rgba(${rgb},.18) 38%, rgba(${rgb},0) 70%)`;
// Places the app light with its head at (x, y): o its opacity, s its scale (a birth, a death), rgb the halo's color;
// name and status in its label (statusColor), labelO the label's opacity; the label's center stays between x 220 and
// 1700, so it never leaves the frame
function placeAppLight(light, x, y, {
  o = 1, s = 1, rgb = RGB.violet, name = '', status = '', statusColor = C.slate, labelO = o,
} = {}) {
  const halo = lightHalo(rgb);
  if (light.halo._bg !== halo) {
    light.halo.style.background = halo;
    light.halo._bg = halo;
  }
  place(light.halo, x, y, s, o);
  place(light.core, x, y, s, o);
  light.core.style.boxShadow = glowShadow(rgb, 1, { blur: 22, spread: 6, alpha: 0.9 });
  setText(light.name, name);
  setText(light.status, status);
  light.status.style.color = statusColor;
  const { gap, h } = LIGHT.label;
  place(light.label, Math.round(clamp(x, 220, 1700)), Math.round(y - gap - h / 2), 1, labelO);
}
// The context an app light carries: one mote of light per color (RGB triplets), e.g. one per result it holds
const makeMotes = (root, rgbs) => rgbs.map(rgb => makeGlowDot(root, LIGHT.mote, rgb, { blur: 12, spread: 2 }));
// Where mote i of n circles a head at (x, y) at ambient time g: evenly spaced on a circle of radius r
function moteOrbit(x, y, i, n, g, r = LIGHT.moteR) {
  const angle = g * 1.5 + i * 2 * Math.PI / n;
  return [x + r * Math.cos(angle), y + r * Math.sin(angle)];
}

// ---------- the light counters
// A counter's box, which holds its parts in whole pixels: the value's top, height and font size, the coins' size,
// gap and left edge
const COUNTER = { w: 440, h: 96, valueTop: 30, valueH: 66, valueFont: 60, coin: 30, coinGap: 10, coinsLeft: 66 };
// A counter with no box, COUNTER.w px wide, placed by its left edge and top (placeLightCounter): its label (mono,
// slate), then its value, large and glowing, with `coins` coins of light after it (the LLM calls billed), and a note
// (neon) under it. Returns the counter with its value, coins and note.
function makeLightCounter(root, label, { coins = 0 } = {}) {
  const { w, h, valueTop, valueH, valueFont, coin, coinGap, coinsLeft } = COUNTER;
  const e = E(root, `<div class="mono" style="position:absolute;left:0;top:0;height:20px;line-height:20px;`
    + `font-size:16px;letter-spacing:.14em;color:${C.slate};white-space:nowrap">${label}</div>`, '', {
    width: w + 'px', height: h + 'px',
  });
  e.value = E(e, '', '', {
    top: valueTop + 'px', height: valueH + 'px', lineHeight: valueH + 'px', fontSize: valueFont + 'px',
    whiteSpace: 'nowrap', opacity: 1,
  });
  e.coins = Array.from({ length: coins }, (_, i) => E(e, ICON('coin', 20, C.ink, 2), '', {
    left: coinsLeft + i * (coin + coinGap) + 'px', top: valueTop + (valueH - coin) / 2 + 'px', width: coin + 'px',
    height: coin + 'px', borderRadius: '50%', background: C.uv, display: 'flex', alignItems: 'center',
    justifyContent: 'center',
  }));
  e.note = E(e, '', 'mono', {
    left: 0, top: '104px', height: '26px', lineHeight: '26px', fontSize: '22px',
    letterSpacing: '.12em', color: C.neon, whiteSpace: 'nowrap', transformOrigin: '0 50%',
  });
  return e;
}
// Places a light counter with its left edge at x and its top at y, at opacity o
function placeLightCounter(e, x, y, o = 1) {
  place(e, x + COUNTER.w / 2, y + COUNTER.h / 2, 1, o);
}
// Sets a light counter's value (its text, color and glow: an RGB triplet and a strength k from 0 to 1)
function setCounterValue(e, text, { color = C.ink, rgb = RGB.violet, glow = 0 } = {}) {
  setText(e.value, text);
  e.value.style.color = color;
  e.value.style.textShadow = glowShadow(rgb, glow, { blur: 28, alpha: 0.9 });
}
// Coins of light: coin i drops into its place at times[i] (none before), from just above it, and lands with a flash
// of light; the coins with no time stay hidden
function placeCoins(e, t, times) {
  e.coins.forEach((coin, i) => {
    const at = times[i];
    if (at === undefined || t < at) {
      coin.style.opacity = 0;
      return;
    }
    const fall = P(t, at, 0.3, easeIn);
    coin.style.opacity = P(t, at, 0.12, linear);
    coin.style.transform = `translateY(${Math.round(-16 * (1 - fall))}px) scale(${swell(t, at + 0.2, 0.2).toFixed(3)})`;
    const flash = fall >= 1 ? 1 - P(t, at + 0.3, 0.6) : 0;
    coin.style.boxShadow = glowShadow(RGB.uv, Math.max(flash, 0.4), { blur: 18, spread: 2, alpha: 0.9 });
  });
}
// The note of a light counter: its text, slammed in at `at` (slam()) with a neon glow
function slamNote(e, t, text, at) {
  setText(e.note, text);
  const hit = slam(t, at, 1.4);
  popScale(e.note, hit);
  e.note.style.textShadow = glowShadow(RGB.neon, hit.glow, { blur: 18, alpha: 0.9 });
}

// ---------- effects
// A "slam" (chapters 1 and 3): the element drops onto its place from `from` times its size within 0.2 s (easeIn),
// already opaque halfway, then a glow (0 to 1) fades out over 0.7 s after the hit. Returns { s, o, glow }.
function slam(t, at, from = 1.9) {
  const d = 0.2;
  const p = P(t, at, d, easeIn);
  return { s: lerp(from, 1, p), o: P(t, at, d / 2, linear), glow: p >= 1 ? 1 - P(t, at + d, 0.7) : 0 };
}

// ---------- the finale: chapter 3's thread runs on into the outro
// One rightward move across the cut. Chapter 3's head leaves its thread's end, still heading right, and runs on along
// a continuation of the thread while the camera pans one screen to the right: chapter 3's composition slides out to
// the left, the head drifts back toward the left of the frame, and the pan comes to rest exactly at the cut. The
// outro opens on that frame, its camera at rest: the head, its trail coming in from the left of the frame, travels on
// to the right and closes the loop that resolves into the Temporal symbol.
// Both scenes draw the continuation the same way (makeFinale()), in the outro's coordinates: its scene shift `shift`
// and its camera at rest. Chapter 3 lays it out of its camera, on a layer shifted the same way plus what is left of
// the pan, so its last frame and the outro's first one match.
// - pan: how far the camera moves right, px, over chapter 3's last `exit` seconds (an ease in and out)
// - start: where chapter 3's thread ends on screen before the pan (x 1760, y 478 on its stage, under its held push-in
//   of 1.02 round the content frame's middle: x 1776, y 478), one pan to the left of the outro's frame, heading right
// - crest: the gentle wave's crest on the way to the loop
// - loop: the loop's center, where the outro's symbol rests, and its radius; the head reaches its bottom heading
//   right and closes it counterclockwise
// - exit: the seconds chapter 3's head takes to leave its thread's end, gathering speed, up to the cut; sweep: the
//   seconds the outro's head takes from there to close the loop, slowing down. The cut falls `handoff` px along the
//   continuation, where both heads run at the same speed (see makeFinale()).
const FINALE = {
  shift: [0, 57], pan: 1920, crest: [408, 350], loop: { x: 960, y: 286, r: 100 }, exit: 1.2, sweep: 1.65,
};
FINALE.start = [1776 - FINALE.pan, 478 - FINALE.shift[1]];
FINALE.loopLength = 2 * Math.PI * FINALE.loop.r;
// The comet behind the head is as long as the loop: it lights the whole loop, and nothing before it, as the head
// closes the loop
FINALE.comet = FINALE.loopLength;
// The pan at t: how far the camera has moved right, from 0 at `at` to FINALE.pan at the cut, `exit` seconds later
const finalePan = (t, at) => FINALE.pan * P(t, at, FINALE.exit, p => (1 - Math.cos(Math.PI * p)) / 2);
// SVG path of the continuation: a gentle wave from the start to the bottom of the loop, then the loop
function finaleD() {
  const { loop } = FINALE;
  const bottom = [loop.x, loop.y + loop.r];
  return `${waveD([FINALE.start, FINALE.crest, bottom])}`
    + ` A ${loop.r} ${loop.r} 0 0 0 ${loop.x} ${loop.y - loop.r}`
    + ` A ${loop.r} ${loop.r} 0 0 0 ${bottom[0]} ${bottom[1]}`;
}
// The continuation in root: its SVG layer and thread, and the head's app light (no label). Its gradient runs UV at the
// start (as chapter 3's thread's end), violet at the loop's left side, UV again at its right side. Chapter 3's head
// gathers speed up to the cut (an ease-in over `exit`), the outro's slows down from it (an ease-out over `sweep`):
// the cut falls where both run at the same speed, `handoff` px along it.
function makeFinale(root) {
  const svg = svgLayer(root);
  // the continuation starts left of the layer's frame (FINALE.start), which an SVG would clip
  svg.style.overflow = 'visible';
  const thread = makeThread(svg, finaleD());
  const { loop } = FINALE;
  const x1 = FINALE.start[0], x2 = loop.x + loop.r;
  const gradient = svg.querySelector('linearGradient');
  gradient.setAttribute('x1', x1);
  gradient.setAttribute('x2', x2);
  gradient.innerHTML = `<stop offset="0" stop-color="${C.uv}"/>`
    + `<stop offset="${((loop.x - loop.r - x1) / (x2 - x1)).toFixed(4)}" stop-color="${C.violet}"/>`
    + `<stop offset="1" stop-color="${C.uv}"/>`;
  thread.track.style.opacity = 0;
  const light = makeAppLight(root);
  const handoff = thread.L * FINALE.exit / (FINALE.exit + FINALE.sweep);
  return { svg, thread, light, handoff, waveLength: thread.L - FINALE.loopLength };
}
// Lights a thread from `from` to `to` px along it (a comet), at opacity o; its dim track is left as it is
function showComet(thread, from, to, o = 1) {
  const len = Math.max(0, to - from);
  for (const e of [thread.lit, thread.glow]) {
    e.setAttribute('stroke-dasharray', `${len} ${2 * thread.L}`);
    e.setAttribute('stroke-dashoffset', -from);
  }
  thread.lit.style.opacity = len > 0.5 ? o : 0;
  thread.glow.style.opacity = len > 0.5 ? 0.55 * o : 0;
}
