// ===================== 3. UN AGENT AUDITABLE
// Chapter 2's Event History, read as an audit trail. The scene opens on chapter 2's last frame (a match cut, see
// TEMPORAL_SCENE): it builds chapter 2's composition and holds it at its end, then everything but the Event History
// card slides out to the left and fades, while the card sheds its chapter 2 tags and crash marks and travels and grows
// to the left half of the stage. The highlight scans its rows down to "Appel LLM : rembourser", the agent's decision
// to refund Léa, which opens into a detail card tied to it by a line: the audit trail of that decision, its fields
// (ENTRÉE, DÉCISION, OUTIL, HEURE) landing as the subtitle names them. The detail card ends on a neon AUDITABLE tag.
// The block keeps every name declared in this file local to this scene.
{
  const SUBTITLE = "L'Event History rend un agent IA auditable\u00a0: entrée, décision, outil, heure.";
  // seconds after c[0] when the subtitle reads the given words, at 16 characters per second plus 0.3 s
  const readAt = words => SUBTITLE.indexOf(words) / 16 + 0.3;

  // Chapter 2, already defined (its script comes first): this scene builds its composition and draws it as it ends,
  // with chapter 2's own build() and update(), so the first frame matches chapter 2's last one exactly; chapter 2
  // has no fade-out and this scene no fade-in
  const TEMPORAL_SCENE = scenes.find(sc => sc.chapter === 2);
  // Chapter 2's Event History card: its center and size (02-temporal.js, HIST: historyInset() of its TEMPORAL panel)
  const FROM = { x: 1382.5, y: 632, w: 795, h: 440 };

  // Layout grid, in whole pixels, on the stage (no shift): the composition spans x 120-1800 and y 251-779, centered
  // on y 515. Columns: the Event History card grown 1.2 times (x 120-1074, 954 x 528 px), the line from its
  // highlighted row to the detail card (x 1074-1160), and the detail card (x 1160-1800, 640 x 528 px). Rows: both
  // cards span y 251-779; the line runs level with the center of the highlighted row (y 569, see build()).
  const ZOOM = 1.2;
  const CARD = { x: 120 + FROM.w * ZOOM / 2, y: 515 }; // its center, at x 597
  const CARD_RIGHT = 120 + FROM.w * ZOOM;
  const DETAIL = { left: 1160, top: 251, w: 640, h: 528, pad: 36 };
  // the row of "Appel LLM : rembourser" (TICKET_HISTORY), the decision under audit
  const LIT_ROW = 4;
  // the detail card's fields, in the subtitle's order, each with the words that name it: its top in the card, its
  // uppercase label and its value. ENTRÉE holds what the LLM call read (rows 2 and 4), DÉCISION what it decided, OUTIL
  // the tool call that carried the decision out (row 6) and HEURE when it ran, a fixed time.
  const refund = TICKET_STEPS[2];
  const FIELDS = [
    {
      words: 'entrée', top: 120, label: 'Entrée',
      value: `Léa demande un remboursement de ${REFUND}\u00a0€<br>Commande livrée, éligible`,
    },
    { words: 'décision', top: 244, label: 'Décision', value: `Rembourser ${REFUND}\u00a0€`, color: C.violet },
    { words: 'outil', top: 334, label: 'Outil', value: `${refund.tool}\u00a0: ${refund.result}` },
    { words: 'heure', top: 424, label: 'Heure', value: '14:32:07' },
  ];
  // the detail card's header: ÉVÉNEMENT 5 on the left and, at the end, the AUDITABLE tag on the right, 36 px from the
  // card's edge and centered on the header line; a rule 92 px down, over the fields
  const HEADER = { top: 36, h: 28, ruleTop: 92 };

  scene({
    chapter: 3, title: 'Un agent auditable',
    fadeIn: 0,
    subs: [{ text: SUBTITLE, after: 0.3 }],
    build(root, s) {
      // chapter 2's composition in a full-stage layer that slides out as one, all but its Event History card, which
      // moves above it to play on in this scene
      s.layer = E(root, '', '', { opacity: 1 });
      s.chapter2 = {};
      TEMPORAL_SCENE.build(s.layer, s.chapter2);
      s.history = s.chapter2.history;
      root.appendChild(s.history);

      // the line from the highlighted row to the detail card, level with the row's center once the card has grown
      const card = s.history;
      const rowCenter = card.rowTop(LIT_ROW) + card.scanDy + parseFloat(card.scan.style.height) / 2;
      const lineY = Math.round(CARD.y + (rowCenter - FROM.h / 2) * ZOOM);
      s.svg = svgLayer(root);
      s.line = path(s.svg, `M ${CARD_RIGHT} ${lineY} H ${DETAIL.left}`, C.uv, 3, false);

      // the detail card grows out of the line's end
      s.detail = E(root,
        `<div class="mono" style="position:absolute;left:${DETAIL.pad}px;display:flex;gap:12px;align-items:center;`
        + `top:${HEADER.top}px;height:${HEADER.h}px;font-size:20px;letter-spacing:.14em">`
        + `${ICON('search', 26, C.violet, 2)} ÉVÉNEMENT ${LIT_ROW + 1}</div>`
        + `<div style="position:absolute;left:${DETAIL.pad}px;right:${DETAIL.pad}px;top:${HEADER.ruleTop}px;`
        + `border-top:1px solid ${C.line}"></div>`,
        'tile', {
          width: DETAIL.w + 'px', height: DETAIL.h + 'px', textAlign: 'left', borderColor: C.uv,
          transformOrigin: `0 ${lineY - DETAIL.top}px`,
        });
      s.fields = FIELDS.map(({ top, label, value, color = C.ink }) => E(s.detail,
        `<div class="mono" style="font-size:16px;letter-spacing:.14em;color:var(--slate)">${label.toUpperCase()}</div>`
        + `<div style="font-size:26px;line-height:34px;margin-top:8px;color:${color}">${value}</div>`,
        '', { left: DETAIL.pad + 'px', top: top + 'px', width: (DETAIL.w - 2 * DETAIL.pad) + 'px' }));
      // the AUDITABLE tag, about 38 px high: centered on the header line
      s.tag = statusTag(s.detail, { font: 18, padX: 14, padY: 6, icon: 20 });
      Object.assign(s.tag.style, {
        left: 'auto', right: DETAIL.pad + 'px', top: (HEADER.top + HEADER.h / 2 - 19) + 'px',
        transformOrigin: 'right center',
      });
    },
    update(t, c, s) {
      const card = s.history;
      // chapter 2 as it ends: every element at its final state, then this scene moves them
      TEMPORAL_SCENE.update(TEMPORAL_SCENE.dur, TEMPORAL_SCENE.cues, s.chapter2);

      // the match cut: chapter 2 slides out to the left as the Event History card travels and grows into place,
      // shedding the tags, the crash marks and the TICKET RÉSOLU chip of chapter 2
      const travel = P(t, 0.1, 1.0);
      s.layer.style.transform = `translateX(${-Math.round(1100 * P(t, 0.05, 0.8, easeIn))}px)`;
      s.layer.style.opacity = 1 - P(t, 0.15, 0.6);
      place(card, lerp(FROM.x, CARD.x, travel), lerp(FROM.y, CARD.y, travel), lerp(1, ZOOM, travel));
      const shed = 1 - P(t, 0.1, 0.35);
      card.tags.forEach(tag => tag.style.opacity = shed);
      card.kept.style.opacity = shed;
      card.cut.style.opacity = shed;
      card.done.style.opacity = shed;

      // once the card rests, the highlight scans the rows down to the decision and stays there; as "auditable" is
      // read, the decision opens into its detail and the other rows dim
      const scanned = [0, 1, 2, 3, 4].findLastIndex(i => t >= 1.6 + i * 0.2);
      scanRow(card, Math.min(scanned, LIT_ROW));
      const openAt = c[0] + readAt('auditable');
      const dim = 1 - 0.55 * P(t, openAt, 0.4);
      card.rows.forEach((row, i) => row.style.opacity = i === LIT_ROW ? 1 : dim);

      // the line draws from the row, then the detail card grows out of its end
      draw(s.line, P(t, openAt, 0.3, easeOut));
      const open = backPop(t, openAt + 0.2, 0.5);
      place(s.detail, DETAIL.left + DETAIL.w / 2, DETAIL.top + DETAIL.h / 2, open.s, open.o);

      // each field slides in as the subtitle names it
      const landAt = FIELDS.map(({ words }) => c[0] + readAt(words));
      s.fields.forEach((field, i) => showRow(field, P(t, landAt[i], 0.35, easeOut), 26, true));

      // the strong moment: AUDITABLE pops in the header and the detail card glows neon
      const stampAt = landAt[landAt.length - 1] + 0.4;
      setStatus(s.tag, 'AUDITABLE', 'ok');
      popScale(s.tag, backPop(t, stampAt));
      const stamped = P(t, stampAt, 0.3);
      s.detail.style.borderColor = stamped > 0.5 ? C.neon : C.uv;
      s.detail.style.boxShadow = glowShadow(RGB.neon, stamped, { blur: 40, alpha: 0.35 });
    }
  });
}
