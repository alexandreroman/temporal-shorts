// ===================== OUTRO
// End card; above the title, the LLM orb drops in and lands on a beat, with violet ripples and glow, then looks
// up at the title, as in durable-ai-agents' outro: the agent, resilient in production. The end card follows in
// three steps: the title rises in, then the tagline, then the logo, which a glint crosses. The camera zoom-through
// (setCamera) brings the scene in from the recap; the card then holds, calm, until the video fades out.
// The block keeps every name declared in this file local to this scene.
{
  // where the orb rests, its size, and its drop: from ORB.drop px higher, landing ORB.d seconds after ORB.at
  const ORB = { x: 960, y: 286, size: 120, drop: 70, at: 0.15, d: 0.5 };
  // where placeEndCard() centers the end card
  const CARD = { x: 960, y: 560 };
  // when each part of the end card starts to rise in (title, tagline, logo), how long it takes and from how far
  // below; the glint crosses the logo's symbol from GLINT.at, for GLINT.d seconds
  const RISE = { title: 0.6, tagline: 0.95, logo: 1.25, d: 0.5, dy: 24 };
  const GLINT = { at: 1.6, d: 0.6, size: 88 };
  // the centre of the logo's symbol, from its image's top left corner, in px at the end card's 70 px logo height
  // (LOCKUP: the symbol spans viewBox x 414-804 of the image's 405-1975, and its full height)
  const LOGO_H = 70;
  const SYMBOL_AT = {
    x: Math.round(((LOCKUP.symbolLeft + LOCKUP.symbolRight) / 2 - LOCKUP.x) * LOGO_H / LOCKUP.h),
    y: LOGO_H / 2,
  };

  // A four-pointed star, white with a violet halo: the glint on the logo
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
    pre: 0.4, post: 2.6,
    // orb and end card, centered on y 515
    shift: [0, 51],
    subs: [{ text: "Temporal\u00a0: vos agents IA, résilients en production." }],
    build(stage, s) {
      const root = s.cam = makeCamera(stage);
      s.ripples = makeRipples(root, 2, RGB.violet);
      s.t = makeEndCard(root, 'Des agents IA résilients', "GRÂCE À L'EXÉCUTION DURABLE");
      [s.title, s.tagline, s.logo] = s.t.children;
      s.glint = makeGlint(s.t, GLINT.size);
      s.llm = makeLLM(root, ORB.size, '');
    },
    update(t, c, s) {
      const landAt = ORB.at + ORB.d;
      setCamera(s.cam, t, this.dur);

      // the orb drops in, fully opaque halfway, and lands with a small bounce, a violet glow and violet ripples
      const p = P(t, ORB.at, ORB.d, linear);
      const y = ORB.y - ORB.drop * (1 - backOut(p));
      place(s.llm.root, ORB.x, Math.round(y), 1, clamp(p * 2));
      const glow = t >= landAt ? 1 - P(t, landAt, 0.8, easeOut) : 0;
      s.llm.root.style.filter = glow > 0
        ? `drop-shadow(0 0 ${Math.round(40 * glow)}px rgba(${RGB.violet},${(0.8 * glow).toFixed(3)}))` : '';
      placeRipples(s.ripples, t, landAt, ORB.x, ORB.y, ORB.size + 20, ORB.size + 300, { d: 1.0, step: 0.2 });
      llmState(s.llm, { lookY: 0.4 });

      // the end card: the title, then the tagline, then the logo rise in
      place(s.t, CARD.x, CARD.y, 1, 1);
      riseIn(s.title, t, RISE.title);
      riseIn(s.tagline, t, RISE.tagline);
      riseIn(s.logo, t, RISE.logo);

      // the glint on the logo's symbol: it grows, turns a quarter turn and shrinks away
      const g = P(t, GLINT.at, GLINT.d, linear);
      const flare = Math.sin(Math.PI * g);
      const gx = s.logo.offsetLeft + SYMBOL_AT.x - GLINT.size / 2;
      const gy = s.logo.offsetTop + SYMBOL_AT.y - GLINT.size / 2;
      s.glint.style.left = gx + 'px';
      s.glint.style.top = gy + 'px';
      s.glint.style.transform = `rotate(${(90 * g).toFixed(1)}deg) scale(${flare.toFixed(3)})`;
      s.glint.style.opacity = flare;
      s.glint.style.visibility = g > 0 && g < 1 ? 'visible' : 'hidden';
    }
  });
}
