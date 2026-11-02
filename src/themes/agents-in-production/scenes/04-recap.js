// ===================== 4. PRÊT POUR LA PRODUCTION
// The recap, after the three topic chapters: four benefits of Durable Execution for an agent in production, one tile
// each on the row of USE_CASE_ROW, as in ai-agent-security's recap. The first subtitle names tiles 1 and 2, the second
// tiles 3 and 4: each tile drops into its slot as its words are read, tilting flat as it falls, lands with a UV pulse
// and a light sweep across it, and its border stays lit (UV) until the next one lands. The camera zooms through from
// chapter 3, pushes in slowly as the row fills, kicks as the last tile lands, when a UV wave runs back across the
// row, then rests and zooms through into the outro (setCamera).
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
  // seconds after the start of its subtitle when each tile starts its drop: as the subtitle names it, at the
  // position of its words at 16 characters per second plus 0.3 s
  const DROP_AFTER = BENEFITS.map(({ sub, words }) => SUBTITLES[sub].indexOf(words) / 16 + 0.3);
  const LABEL_LINES = 2;
  // the line under each label: 18 px mono (about 11 px per character), so the longest one fits the 384 px tiles
  const EXAMPLE_FONT = 18;
  // the drop: d seconds from DROP.y px above its slot, tilted back by DROP.tilt degrees (rotateX, seen in a
  // perspective of USE_CASE_FLIP's), with a small bounce on landing (backOut, vertical only, so the end tiles stay
  // inside x 120-1800 and the 48 px gaps stay clear)
  const DROP = { d: 0.5, y: 90, tilt: 70 };
  // the glow of a lit tile, and the stronger UV pulse it starts from as it lands, which fades to it over PULSE_D
  const LIT_GLOW = { blur: 30, alpha: 0.5 };
  const PULSE_GLOW = { blur: 70, alpha: 0.9 };
  const PULSE_D = 0.5;
  // the light sweep across a tile as it lands: a violet band SWEEP.w px wide, slanted, crossing the tile in SWEEP.d
  // seconds from SWEEP.lead seconds before the landing
  const SWEEP = { w: 140, d: 0.65, lead: 0.1, skew: -18 };
  // the camera: from PUSH_FROM it pushes in to 1 as the row fills, until the last landing, then kicks KICK further
  // in, recoiling over KICK_D; the UV wave runs back from the last tile to the first, WAVE_STEP seconds apart
  const PUSH_FROM = 0.97;
  const KICK = 0.012;
  const KICK_D = 0.35;
  const WAVE_STEP = 0.07;

  // A recap tile: its icon and two-line uppercase label, then its example in one lowercase slate line; over it, a
  // layer clipped to the tile's rounded box holds its light sweep (tile.sweep)
  const makeBenefitTile = (root, [icon, label, example]) => {
    const tile = iconTile(root, icon, label, USE_CASE_ROW.w, USE_CASE_ROW.h, C.ink, USE_CASE_TYPE);
    padTileLabel(tile, LABEL_LINES);
    tile.insertAdjacentHTML('beforeend',
      `<div class="mono" style="font-size:${EXAMPLE_FONT}px;color:var(--slate);white-space:nowrap;`
      + `margin-top:16px">${example}</div>`);
    tile.insertAdjacentHTML('beforeend',
      '<div style="position:absolute;inset:0;border-radius:inherit;overflow:hidden">'
      + `<div style="position:absolute;top:0;bottom:0;left:0;width:${SWEEP.w}px;`
      + `background:linear-gradient(90deg,rgba(${RGB.violet},0),rgba(${RGB.violet},.24),rgba(${RGB.violet},0))">`
      + '</div></div>');
    tile.sweep = tile.lastElementChild.firstElementChild;
    return tile;
  };

  // The tile drops into its slot (x, y) from dropAt, and rests there on place()'s transform alone
  const dropTile = (tile, t, dropAt, x, y) => {
    const p = P(t, dropAt, DROP.d, linear);
    const fall = 1 - backOut(p);
    place(tile, x, Math.round(y - DROP.y * fall), 1, clamp(p * 3));
    if (p > 0 && p < 1) {
      const tilt = DROP.tilt * (1 - easeOut(p));
      tile.style.transform += ` perspective(${USE_CASE_FLIP.perspective}px) rotateX(${tilt.toFixed(2)}deg)`;
    }
  };

  // The light sweep crosses the tile from its left edge to its right one, from sweepAt
  const placeSweep = (sweep, t, sweepAt) => {
    const p = P(t, sweepAt, SWEEP.d, easeOut);
    const x = lerp(-SWEEP.w * 1.5, USE_CASE_ROW.w + SWEEP.w * 0.5, p);
    sweep.style.transform = `translateX(${Math.round(x)}px) skewX(${SWEEP.skew}deg)`;
    sweep.style.visibility = p > 0 && p < 1 ? 'visible' : 'hidden';
  };

  scene({
    chapter: 4, title: 'Prêt pour la production',
    subs: SUBTITLES.map(text => ({ text })),
    build(stage, s) {
      const root = s.cam = makeCamera(stage);
      s.tiles = BENEFITS.map(({ tile }) => makeBenefitTile(root, tile));
    },
    update(t, c, s) {
      const dropAt = BENEFITS.map(({ sub }, i) => c[sub] + DROP_AFTER[i]);
      const landAt = dropAt.map(at => at + DROP.d);
      const lastLand = landAt[landAt.length - 1];

      // the camera: the zoom-through, the push-in as the row fills, the kick of the last landing
      const push = lerp(PUSH_FROM, 1, P(t, 0.6, lastLand - 0.6, easeOut));
      setCamera(s.cam, t, this.dur, { scale: push * (1 + KICK * recoil(t, lastLand, KICK_D)) });

      s.tiles.forEach((tile, i) => {
        dropTile(tile, t, dropAt[i], useCaseX(i), USE_CASE_ROW.y);
        placeSweep(tile.sweep, t, landAt[i] - SWEEP.lead);

        // lit from its drop until the next one drops; the last one for USE_CASE_LAST_LIT seconds after its landing
        const litUntil = i + 1 < dropAt.length ? dropAt[i + 1] : lastLand + USE_CASE_LAST_LIT;
        const lit = t >= dropAt[i] && t < litUntil;
        // the landing pulse, then the wave the last landing sends back across the row
        const pulse = t >= landAt[i] ? 1 - P(t, landAt[i], PULSE_D, easeOut) : 0;
        const waveAt = lastLand + (s.tiles.length - 1 - i) * WAVE_STEP;
        const wave = t >= waveAt ? 1 - P(t, waveAt, PULSE_D, easeOut) : 0;
        const flare = Math.max(pulse, wave);
        tile.style.borderColor = lit || flare > 0.3 ? C.uv : C.line;
        if (flare > 0) {
          tile.style.boxShadow = glowShadow(RGB.uv, 1, {
            blur: lerp(lit ? LIT_GLOW.blur : 0, PULSE_GLOW.blur, flare),
            alpha: lerp(lit ? LIT_GLOW.alpha : 0, PULSE_GLOW.alpha, flare),
          });
        } else {
          tile.style.boxShadow = lit ? glowShadow(RGB.uv, 1, LIT_GLOW) : '';
        }
      });
    }
  });
}
