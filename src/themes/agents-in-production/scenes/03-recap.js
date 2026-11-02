// ===================== 3. PRÊT POUR LA PRODUCTION
// The recap, after the two topic chapters: four benefits of Durable Execution for an agent in production, one tile
// each on the row of USE_CASE_ROW, as in ai-agent-security's recap. The first subtitle names tiles 1 and 2, the second
// tiles 3 and 4: each tile grows in as its words are read, and its border lights up (UV) until the next one lands.
// The block keeps every name declared in this file local to this scene.
{
  const SUBTITLES = [
    'Les appels en échec sont relancés, et une validation humaine peut attendre des jours.',
    "Chaque décision est tracée, avec vos SDK d'IA habituels.",
  ];
  // [icon, label, example] of each tile, left to right, then the subtitle that names it and the words that do; every
  // label takes two lines, so the icons and the lines under the labels stay aligned across the row
  const BENEFITS = [
    { tile: ['retry', 'Relances<br>automatiques', 'LLM saturé, outil en panne'], sub: 0, words: 'Les appels en échec' },
    { tile: ['user', 'Validation<br>humaine', 'une validation attend 3 jours'], sub: 0, words: 'une validation' },
    { tile: ['eye', 'Visibilité<br>totale', "l'Event History, pas à pas"], sub: 1, words: 'Chaque décision' },
    { tile: ['code', "Vos SDK<br>d'IA", 'OpenAI Agents SDK, Pydantic AI'], sub: 1, words: 'vos SDK' },
  ];
  // seconds after the start of its subtitle when each tile lands: as the subtitle names it, at the position of its
  // words at 16 characters per second plus 0.3 s
  const LAND_AFTER = BENEFITS.map(({ sub, words }) => SUBTITLES[sub].indexOf(words) / 16 + 0.3);
  const LABEL_LINES = 2;
  // the line under each label: 18 px mono (about 11 px per character), so the longest one fits the 384 px tiles
  const EXAMPLE_FONT = 18;
  const POP_D = 0.45;

  // The tile's pop: like backPop(), it grows from nothing and is fully opaque halfway, but it eases out without
  // overshoot, so the end tiles stay inside x 120-1800 and the 48 px gaps stay clear; the border glow is the highlight
  const growIn = (t, at) => {
    const s = P(t, at, POP_D, easeOut);
    return { s, o: clamp(s * 2) };
  };

  // A recap tile: its icon and two-line uppercase label, then its example in one lowercase slate line
  const makeBenefitTile = (root, [icon, label, example]) => {
    const tile = iconTile(root, icon, label, USE_CASE_ROW.w, USE_CASE_ROW.h, C.ink, USE_CASE_TYPE);
    padTileLabel(tile, LABEL_LINES);
    tile.insertAdjacentHTML('beforeend',
      `<div class="mono" style="font-size:${EXAMPLE_FONT}px;color:var(--slate);white-space:nowrap;`
      + `margin-top:16px">${example}</div>`);
    return tile;
  };

  scene({
    chapter: 3, title: 'Prêt pour la production',
    sources: [
      { label: 'Documentation Temporal, Durable AI', url: 'https://docs.temporal.io/ai' },
    ],
    subs: SUBTITLES.map(text => ({ text })),
    build(root, s) {
      s.tiles = BENEFITS.map(({ tile }) => makeBenefitTile(root, tile));
    },
    update(t, c, s) {
      const landAt = BENEFITS.map(({ sub }, i) => c[sub] + LAND_AFTER[i]);
      s.tiles.forEach((tile, i) => {
        // the tile grows into its slot, and stays there
        const pop = growIn(t, landAt[i]);
        place(tile, useCaseX(i), USE_CASE_ROW.y, pop.s, pop.o);

        // it stays lit until the next one lands; the last one for USE_CASE_LAST_LIT seconds
        const litUntil = i + 1 < landAt.length ? landAt[i + 1] : landAt[i] + USE_CASE_LAST_LIT;
        const lit = t >= landAt[i] && t < litUntil;
        tile.style.borderColor = lit ? C.uv : C.line;
        tile.style.boxShadow = lit ? glowShadow(RGB.uv, 1, { blur: 30, alpha: 0.5 }) : '';
      });
    }
  });
}
