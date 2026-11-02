// ===================== OUTRO
// The thread of the agent's execution (the theme's shared.js, "le fil de l'exécution") runs on from chapter 3: the
// scene opens on chapter 3's last frame (no fade, no zoom-through), as the camera's pan to the right comes to rest,
// the head running on along the thread's continuation (FINALE), its trail coming in from the left of the frame. The
// comet travels on to the right, slows down and closes into a loop. Where it closes, its head flares, the loop
// tightens onto its center and dissolves there into the official Temporal symbol, which lights up with violet
// ripples, then a glint crosses it, all during the first subtitle.
// On the second, the end card rises under the symbol in three steps: the title, then the tagline, then the link to
// temporal.io, which stands in for the official logo: the symbol above already names Temporal. The card then holds,
// calm, until the video fades out.
// The block keeps every name declared in this file local to this scene.
{
  const { loop: LOOP } = FINALE;
  // the symbol's size
  const SYMBOL = 120;
  // the head runs from the cut (the continuation's handoff point) to the loop's close in FINALE.sweep seconds, slowing
  // down (a quadratic ease-out, as fast at the cut as chapter 3's head)
  const sweepEase = p => 1 - (1 - p) ** 2;
  // after the loop closes: it tightens onto the symbol (TIGHTEN, from `at` seconds after the closing, for d seconds,
  // down to the symbol's size) while the symbol forms (FORM); the ripples, then the glint (GLINT) follow
  const TIGHTEN = { at: 0.1, d: 0.5, to: SYMBOL / 2 / LOOP.r };
  const FORM = { at: 0.1, d: 0.6 };
  const GLINT = { at: 0.6, d: 0.7, size: 100 };
  // The end card under the symbol, the whole composition (y 283-747) centered on y 515: the same clear space, 77 px
  // from letter to letter, between the symbol and the title as between the tagline and the link, which comes
  // LINK_GAP px under the tagline's line box (makeEndCard() leaves the logo's gap). CARD: where the card is centered;
  // TITLE_DX: the title's nudge, whose letters' ink sits 4 px right of its box's center (the D's side bearing and the
  // tight letter spacing), so that it centers on x 960 with the symbol, the tagline and the link.
  const CARD = { x: 960, y: 549 };
  const LINK_GAP = 64;
  const TITLE_DX = -4;
  // when each part of the end card starts to rise in (title, tagline, link), seconds after the second subtitle starts,
  // how long it takes and from how far below
  const RISE = { title: 0.1, tagline: 0.5, link: 0.9, d: 0.6, dy: 24 };

  // A four-pointed star, white with a violet halo: the glint on the symbol
  const makeGlint = (parent, size) => E(parent,
    `<svg width="${size}" height="${size}" viewBox="-12 -12 24 24" style="display:block;overflow:visible">`
    + '<path d="M0 -12 C1 -2 2 -1 12 0 C2 1 1 2 0 12 C-1 2 -2 1 -12 0 C-2 -1 -1 -2 0 -12 Z" fill="#fff"/></svg>',
    '', { width: size + 'px', height: size + 'px', filter: `drop-shadow(0 0 6px rgba(${RGB.violet},.9))` });

  // One part of the end card rises into its place in the card's flow from `at`, fading in
  const riseIn = (part, t, at) => {
    const p = P(t, at, RISE.d, easeOut);
    part.style.opacity = p;
    part.style.transform = p < 1 ? `translateY(${((1 - p) * RISE.dy).toFixed(2)}px)` : '';
  };

  scene({
    pre: 0.4, post: 1.8,
    // it opens on chapter 3's last frame
    fadeIn: 0,
    // symbol and end card, centered on y 515
    shift: FINALE.shift,
    subs: [
      {
        text: "En production, les agents IA ont besoin d'<b>exécution durable</b>.",
        say: "[serious] En production, les agents IA ont besoin d'exécution durable.",
      },
      {
        text: 'Utilisez Temporal pour rendre vos agents IA résilients.',
        say: '[confident] Utilisez Temporal pour rendre vos agents IA résilients.',
      },
    ],
    build(stage, s) {
      const root = s.cam = makeCamera(stage);
      // the thread's continuation and its head, as chapter 3 draws them
      s.finale = makeFinale(root);
      s.finale.svg.style.transformOrigin = `${LOOP.x}px ${LOOP.y}px`;
      s.ripples = makeRipples(root, 2, RGB.violet);
      s.symbol = E(root,
        `<img src="${assetUrl('assets/temporal-symbol-light-cropped.svg')}" style="display:block;width:${SYMBOL}px;`
        + `height:${SYMBOL}px">`, '', { width: SYMBOL + 'px', height: SYMBOL + 'px' });
      s.glint = makeGlint(root, GLINT.size);
      s.card = makeEndCard(root, 'Des agents IA résilients', "GRÂCE À L'EXÉCUTION DURABLE", {
        link: 'temporal.io',
      });
      [s.title, s.tagline, s.link] = s.card.children;
      // riseIn() owns the parts' transforms: the title moves by its offset instead
      Object.assign(s.title.style, { position: 'relative', left: TITLE_DX + 'px' });
      s.link.style.marginTop = LINK_GAP + 'px';
    },
    update(t, c, s) {
      const { thread, light, handoff, waveLength, svg } = s.finale;
      const closeAt = FINALE.sweep;
      // no zoom-through in: the scene opens on chapter 3's last frame, the camera at rest
      setCamera(s.cam, t, this.dur, { enter: 1 });

      // the sweep: the head runs on from the cut and round the loop; the comet behind it is as long as the loop, so
      // it lights the whole loop, and nothing before it, as the head closes it
      const head = lerp(handoff, thread.L, P(t, 0, FINALE.sweep, sweepEase));
      const tail = clamp(head - FINALE.comet, 0, waveLength);
      showComet(thread, tail, head);
      const [hx, hy] = thread.at(head);

      // the head's light, where it closes the loop: its halo blooms and fades out, its core shrinks into it
      const flare = P(t, closeAt, 0.5, easeOut);
      placeAppLight(light, hx, hy, { o: 1 - flare, labelO: 0 });
      place(light.halo, hx, hy, 1 + 0.8 * flare, 1 - flare);
      place(light.core, hx, hy, 1 - flare, 1 - flare);

      // the loop tightens onto its center, down to the symbol's size, and dissolves into it
      const tighten = P(t, closeAt + TIGHTEN.at, TIGHTEN.d, easeIn);
      svg.style.transform = tighten > 0 ? `scale(${lerp(1, TIGHTEN.to, tighten).toFixed(4)})` : '';
      svg.style.opacity = 1 - tighten;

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

      // the end card, on the second subtitle: the title, then the tagline, then the link rise in
      place(s.card, CARD.x, CARD.y, 1, 1);
      riseIn(s.title, t, c[1] + RISE.title);
      riseIn(s.tagline, t, c[1] + RISE.tagline);
      riseIn(s.link, t, c[1] + RISE.link);
    }
  });
}
