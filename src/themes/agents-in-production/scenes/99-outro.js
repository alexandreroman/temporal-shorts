// ===================== OUTRO
// The thread of the agent's execution (the theme's shared.js, "le fil de l'exécution") comes back one last time: a
// comet of light sweeps in from the frame's left edge along a wave, curls round and closes into a loop. Where it
// closes, its head flares, the loop tightens onto its center and dissolves there into the official Temporal symbol,
// which lights up with violet ripples, then a glint crosses it. The end card follows under the symbol in three steps:
// the title rises in, then the tagline, then the link to temporal.io, which stands in for the official logo: the
// symbol above already names Temporal. The camera zoom-through (setCamera) brings the scene in from chapter 3; the
// card then holds, calm, until the video fades out.
// The block keeps every name declared in this file local to this scene.
{
  // the loop: its center, where the symbol rests, and its radius; the symbol's size
  const LOOP = { x: 960, y: 286, r: 100 };
  const SYMBOL = 120;
  // the thread's wave, from off the frame's left edge to the bottom of the loop, which it reaches level, heading right
  const WAVE = [[-60, 330], [380, 420], [680, 330], [LOOP.x, LOOP.y + LOOP.r]];
  // the loop after the wave: two half circles, counterclockwise on screen, from its bottom back to its bottom
  const LOOP_D = `A ${LOOP.r} ${LOOP.r} 0 0 0 ${LOOP.x} ${LOOP.y - LOOP.r}`
    + ` A ${LOOP.r} ${LOOP.r} 0 0 0 ${LOOP.x} ${LOOP.y + LOOP.r}`;
  const LOOP_LENGTH = 2 * Math.PI * LOOP.r;
  // the head sweeps the whole thread from SWEEP.at in SWEEP.d seconds, closing the loop at SWEEP.at + SWEEP.d: it
  // enters fast and slows down as it closes the loop (a quadratic ease-out)
  const SWEEP = { at: 0.15, d: 1.5 };
  const sweepEase = p => 1 - (1 - p) ** 2;
  // the thread's violet to UV gradient runs across the loop, from its left to its right side: the comet is violet,
  // the loop turns UV round its right side
  const GRADIENT = { x1: LOOP.x - LOOP.r, x2: LOOP.x + LOOP.r };
  // after the loop closes: it tightens onto the symbol (TIGHTEN, from `at` seconds after the closing, for d seconds,
  // down to the symbol's size) while the symbol forms (FORM); the ripples, then the glint (GLINT) follow
  const TIGHTEN = { at: 0.1, d: 0.5, to: SYMBOL / 2 / LOOP.r };
  const FORM = { at: 0.1, d: 0.6 };
  const GLINT = { at: 0.6, d: 0.7, size: 100 };
  // the head of the thread: its halo and its core, px
  const HEAD = { halo: 180, core: 16 };
  // where the end card is centered: 15 px above placeEndCard()'s center, as its link line is shorter than the logo,
  // so that its title keeps the usual gap under the symbol
  const CARD = { x: 960, y: 545 };
  // when each part of the end card starts to rise in (title, tagline, link), seconds after the loop closes, how long
  // it takes and from how far below
  const RISE = { title: 0.6, tagline: 1.0, link: 1.4, d: 0.6, dy: 24 };

  // A four-pointed star, white with a violet halo: the glint on the symbol
  const makeGlint = (parent, size) => E(parent,
    `<svg width="${size}" height="${size}" viewBox="-12 -12 24 24" style="display:block;overflow:visible">`
    + '<path d="M0 -12 C1 -2 2 -1 12 0 C2 1 1 2 0 12 C-1 2 -2 1 -12 0 C-2 -1 -1 -2 0 -12 Z" fill="#fff"/></svg>',
    '', { width: size + 'px', height: size + 'px', filter: `drop-shadow(0 0 6px rgba(${RGB.violet},.9))` });

  // Lights the thread from `from` to `to` px along it (a comet), at opacity o; its dim track stays hidden
  const showThread = (thread, from, to, o) => {
    const len = Math.max(0, to - from);
    for (const e of [thread.lit, thread.glow]) {
      e.setAttribute('stroke-dasharray', `${len} ${2 * thread.L}`);
      e.setAttribute('stroke-dashoffset', -from);
    }
    thread.lit.style.opacity = len > 0.5 ? o : 0;
    thread.glow.style.opacity = len > 0.5 ? 0.55 * o : 0;
  };

  // One part of the end card rises into its place in the card's flow from `at`, fading in
  const riseIn = (part, t, at) => {
    const p = P(t, at, RISE.d, easeOut);
    part.style.opacity = p;
    part.style.transform = p < 1 ? `translateY(${((1 - p) * RISE.dy).toFixed(2)}px)` : '';
  };

  scene({
    pre: 0.4, post: 3.4,
    // symbol and end card, centered on y 515
    shift: [0, 57],
    subs: [{ text: "Temporal\u00a0: vos agents IA, résilients en production." }],
    build(stage, s) {
      const root = s.cam = makeCamera(stage);
      s.svg = svgLayer(root);
      s.svg.style.transformOrigin = `${LOOP.x}px ${LOOP.y}px`;
      s.thread = makeThread(s.svg, `${waveD(WAVE)} ${LOOP_D}`, { width: 5 });
      s.waveLength = s.thread.L - LOOP_LENGTH;
      const gradient = s.svg.querySelector('linearGradient');
      gradient.setAttribute('x1', GRADIENT.x1);
      gradient.setAttribute('x2', GRADIENT.x2);
      s.halo = E(root, '', '', {
        width: HEAD.halo + 'px', height: HEAD.halo + 'px', borderRadius: '50%', background: lightHalo(RGB.violet),
      });
      // white, glowing violet, as the head of chapter 1's app light
      s.core = E(root, '', '', {
        width: HEAD.core + 'px', height: HEAD.core + 'px', borderRadius: '50%', background: C.ink,
        boxShadow: glowShadow(RGB.violet, 1, { blur: 22, spread: 6, alpha: 0.9 }),
      });
      s.ripples = makeRipples(root, 2, RGB.violet);
      s.symbol = E(root,
        `<img src="${assetUrl('assets/temporal-symbol-light-cropped.svg')}" style="display:block;width:${SYMBOL}px;`
        + `height:${SYMBOL}px">`, '', { width: SYMBOL + 'px', height: SYMBOL + 'px' });
      s.glint = makeGlint(root, GLINT.size);
      s.card = makeEndCard(root, 'Des agents IA résilients', "GRÂCE À L'EXÉCUTION DURABLE", {
        link: 'temporal.io',
      });
      [s.title, s.tagline, s.link] = s.card.children;
    },
    update(t, c, s) {
      const closeAt = SWEEP.at + SWEEP.d;
      setCamera(s.cam, t, this.dur);

      // the sweep: the head runs the wave and round the loop; the comet behind it is as long as the loop, so it lights
      // the whole loop, and nothing of the wave, as the head closes it
      const head = s.thread.L * P(t, SWEEP.at, SWEEP.d, sweepEase);
      const tail = clamp(head - LOOP_LENGTH, 0, s.waveLength);
      showThread(s.thread, tail, head, 1);
      const [hx, hy] = s.thread.at(head);
      const sweeping = t >= SWEEP.at;

      // the head's light, where it closes the loop: its halo blooms and fades out, its core shrinks into it
      const flare = P(t, closeAt, 0.5, easeOut);
      place(s.halo, hx, hy, 1 + 0.8 * flare, sweeping ? 1 - flare : 0);
      place(s.core, hx, hy, 1 - flare, sweeping ? 1 - flare : 0);

      // the loop tightens onto its center, down to the symbol's size, and dissolves into it
      const tighten = P(t, closeAt + TIGHTEN.at, TIGHTEN.d, easeIn);
      s.svg.style.transform = tighten > 0 ? `scale(${lerp(1, TIGHTEN.to, tighten).toFixed(4)})` : '';
      s.svg.style.opacity = 1 - tighten;

      // the symbol forms where the loop closed, flaring violet, its glow settling to a soft halo
      const form = P(t, closeAt + FORM.at, FORM.d, backOut);
      place(s.symbol, LOOP.x, LOOP.y, lerp(0.4, 1, form), clamp(form * 2));
      const glow = lerp(1, 0.4, P(t, closeAt + FORM.at + FORM.d, 1.2));
      s.symbol.style.filter = form > 0
        ? `drop-shadow(0 0 ${Math.round(8 + 22 * glow)}px rgba(${RGB.violet},${(0.9 * glow).toFixed(3)}))` : '';
      placeRipples(s.ripples, t, closeAt + FORM.at, LOOP.x, LOOP.y, SYMBOL, SYMBOL + 260, { d: 0.9, step: 0.2 });

      // the glint on the symbol: it grows, turns a quarter turn and shrinks away
      const g = P(t, closeAt + GLINT.at, GLINT.d, linear);
      const sparkle = Math.sin(Math.PI * g);
      place(s.glint, LOOP.x, LOOP.y, sparkle, g > 0 && g < 1 ? sparkle : 0, 90 * g);

      // the end card: the title, then the tagline, then the link rise in
      place(s.card, CARD.x, CARD.y, 1, 1);
      riseIn(s.title, t, closeAt + RISE.title);
      riseIn(s.tagline, t, closeAt + RISE.tagline);
      riseIn(s.link, t, closeAt + RISE.link);
    }
  });
}
