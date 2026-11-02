// ===================== 4. DÉJÀ EN PRODUCTION
// The proof point: the official Temporal logo on the left, and on the right the companies that run on it, as text
// (no logos), each one landing as the subtitle names it, at the end of a line drawn from the logo. "Codex" lands
// under OpenAI; as "Temporal" is read, rings ripple out of its symbol and a neon EN PRODUCTION tag pops under it.
// Neon sparks then keep flowing from the logo to each company, the traffic of a system in production.
// The block keeps every name declared in this file local to this scene.
{
  const SUBTITLE = "OpenAI fait tourner Codex sur Temporal\u202f; Cursor et Lovable s'y appuient aussi.";
  // seconds after c[0] when the subtitle reads the given words, at 16 characters per second plus 0.3 s
  const readAt = words => SUBTITLE.indexOf(words) / 16 + 0.3;

  // the logo: height and width (its 1570 x 410 viewBox scaled to whole pixels), left and top edges; centered on y 515,
  // level with the middle company
  const LOGO_BOX = { w: 471, h: 123, left: 260, top: 454 };
  // the symbol's center, where the rings start: its viewBox x 414-804 scaled to the logo's height
  const SYMBOL = { x: LOGO_BOX.left + 61, y: LOGO_BOX.top + LOGO_BOX.h / 2 };
  // the EN PRODUCTION tag, 40 px high and of an even width: its center, under the logo's middle and 28 px under it
  const TAG = { x: LOGO_BOX.left + 236, y: LOGO_BOX.top + LOGO_BOX.h + 28 + 20, font: 20 };
  // the companies, left-aligned in boxes of NAME.w x NAME.h from x NAME.left, one row each, their centers 200 px apart
  // and centered on y 515
  const NAME = { left: 1320, w: 360, h: 112, font: 96 };
  const COMPANIES = [
    { name: 'OpenAI', y: 315, product: 'Codex' },
    { name: 'Cursor', y: 515 },
    { name: 'Lovable', y: 715 },
  ];
  // the lines from the logo to the companies: from 40 px right of the logo to 40 px left of the names
  const LINE = { x0: LOGO_BOX.left + LOGO_BOX.w + 40, y0: 515, x1: NAME.left - 40, draw: 0.45 };
  // the product name under OpenAI: its font and line height, 10 px under the name's box
  const PRODUCT = { font: 26, h: 32, gap: 10 };
  // how far a name slides in from the right, px
  const SLIDE = 36;
  // seconds a spark takes to flow along a line, then the pause before the next one
  const FLOW = { d: 1.1, period: 1.6 };

  scene({
    chapter: 4, title: 'Déjà en production',
    sources: [
      { label: 'Blog Temporal, mai 2025', url: 'https://temporal.io/blog/improving-java-sdk-codex-openai' },
      {
        label: 'Communiqué Temporal, septembre 2026',
        url: 'https://temporal.io/news/temporal-raises-550m-at-a-12-55b-valuation',
      },
    ],
    subs: [{ text: SUBTITLE }],
    build(root, s) {
      s.svg = svgLayer(root);
      s.rings = makeRipples(root, 2, RGB.uv);
      s.logo = E(root, `<img src="${LOGO}" style="width:${LOGO_BOX.w}px;height:${LOGO_BOX.h}px;display:block">`);
      s.tag = statusTag(root, { font: TAG.font, padX: 14, padY: 6, icon: 20 });
      s.lines = COMPANIES.map(({ y }) => path(s.svg, sCurveD(LINE.x0, LINE.y0, LINE.x1, y), C.uv, 3, false));
      s.sparks = COMPANIES.map(() => makeSpark(root, 12, RGB.neon));
      s.names = COMPANIES.map(({ name }) => E(root, name, '', {
        width: NAME.w + 'px', height: NAME.h + 'px', lineHeight: NAME.h + 'px', fontSize: NAME.font + 'px',
        letterSpacing: '-2px', whiteSpace: 'nowrap',
      }));
      s.product = E(root, 'Codex', 'mono', {
        width: NAME.w + 'px', height: PRODUCT.h + 'px', lineHeight: PRODUCT.h + 'px', fontSize: PRODUCT.font + 'px',
        letterSpacing: '.1em', textTransform: 'uppercase',
        color: C.violet, whiteSpace: 'nowrap',
      });
    },
    update(t, c, s) {
      const landAt = COMPANIES.map(({ name }) => c[0] + readAt(name));
      const productAt = c[0] + readAt('Codex');
      const temporalAt = c[0] + readAt('Temporal');

      // the logo, then the rings and the tag as the subtitle names Temporal
      const logoIn = P(t, 0.15, 0.5);
      place(s.logo, LOGO_BOX.left + LOGO_BOX.w / 2, LOGO_BOX.top + LOGO_BOX.h / 2, 1, logoIn);
      placeRipples(s.rings, t, temporalAt, SYMBOL.x, SYMBOL.y, 120, 420);
      setStatus(s.tag, 'EN PRODUCTION', 'ok');
      const tagIn = popIn(t, temporalAt);
      place(s.tag, TAG.x, TAG.y, tagIn.s, tagIn.o);

      COMPANIES.forEach(({ y }, i) => {
        // the line draws from the logo and reaches the name as it lands
        const drawn = P(t, landAt[i] - LINE.draw, LINE.draw, easeOut);
        draw(s.lines[i], drawn);
        // the name slides in from the right and stays
        const p = P(t, landAt[i], 0.45, easeOut);
        place(s.names[i], NAME.left + NAME.w / 2 + Math.round((1 - p) * SLIDE), y, 1, p);
        // a spark rides the head of the line as it draws, then flows along it on the ambient clock
        const flowing = t >= landAt[i];
        const cycle = (G - this.start - landAt[i]) % FLOW.period / FLOW.d;
        sparkOnPath(s.sparks[i], s.lines[i], flowing ? (cycle < 1 ? cycle : 0) : drawn);
      });

      const productIn = P(t, productAt, 0.4, easeOut);
      const productY = COMPANIES[0].y + NAME.h / 2 + PRODUCT.gap + PRODUCT.h / 2;
      place(s.product, NAME.left + NAME.w / 2, Math.round(productY + (1 - productIn) * 12), 1, productIn);
    }
  });
}
