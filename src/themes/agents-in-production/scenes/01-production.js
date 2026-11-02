// ===================== 1. CE QUI CASSE EN PRODUCTION
// Without Temporal (modeled on durable-ai-agents chapter 6): instance A runs the support agent on ticket #4821 with
// the context in its memory. Each step makes one LLM call, billed, then one tool call; the Remboursement step refunds
// Léa 89 €. As step 4 starts, the app crashes and the LLM API answers 429: the context blocks fall, VIDE, and the dead
// instance greys, drops and fades with its context panel. A new copy, instance B, slides in with an empty memory and
// the agent starts over from step 1 ("Repart de zéro"). The rerun pays for every LLM call again, each one hitting the
// bill (jolt, red glow, red cells), and refunds Léa a second time: REMBOURSEMENTS slams to 178 € in red, DEUX FOIS !
// The block keeps every name declared in this file local to this scene.
{
  // Layout grid, in whole pixels, laid out on the stage itself (no shift): the composition spans x 120-1800 around
  // x 960, and y 156-876 ("Repart de zéro" arc to panel bottom) around y 516, the content frame's middle.
  // Columns: the 4 step tiles, 360 wide and 80 apart. The instance panel spans the first three, from the Ticket
  // tile's left edge to the Remboursement tile's right edge; the right column (the bill, the refunds) is exactly as
  // wide as the Réponse tile, under it.
  // Rows, 72 px apart: the step tiles (216-356), the tags (428-494: CRASH and 429 API SATURÉE centered under the
  // Commande and Remboursement tiles), the instance panel (566-876). The right column spans both lower rows: the
  // bill (428-628) on the tags row's top edge, the refunds (676-876) on the instance panel's bottom edge, 48 px
  // apart. The "Repart de zéro" arc and its label use the 60 px above the tiles.
  const TILE = { w: 360, h: 140, gap: 80 };
  const PITCH = TILE.w + TILE.gap;
  const ROW_GAP = 72;
  const GRID_LEFT = 960 - (4 * TILE.w + 3 * TILE.gap) / 2; // 120
  const colX = i => GRID_LEFT + TILE.w / 2 + i * PITCH; // column centers: 300, 740, 1180, 1620
  const STEPS_Y = 286;
  const STEPS_TOP = STEPS_Y - TILE.h / 2;
  const STEPS_BOTTOM = STEPS_Y + TILE.h / 2;
  const TAGS_H = 66; // the CRASH tag (big pill); 429 API SATURÉE is 50 high, on the same center line
  const TAGS_TOP = STEPS_BOTTOM + ROW_GAP; // 428
  const TAGS_Y = TAGS_TOP + TAGS_H / 2; // 461
  const APP = { x: colX(1), w: 3 * TILE.w + 2 * TILE.gap, h: 310 };
  APP.y = TAGS_Y + TAGS_H / 2 + ROW_GAP + APP.h / 2; // 721
  const APP_TOP = APP.y - APP.h / 2, APP_BOTTOM = APP.y + APP.h / 2;
  // context panel, 24 px inside the instance panel (as in durable-ai-agents chapter 6)
  const MEM = { x: APP.x, y: APP.y + 24, w: APP.w - 48, h: 210 };
  MEM.slotY = MEM.y + 15;
  // right column: two counter tiles 200 high, the bill on top, the refunds below
  const COL = { x: colX(3), w: TILE.w };
  const COUNTER_H = 200;
  const BILL = { x: COL.x, y: TAGS_TOP + COUNTER_H / 2 }; // 528
  const REFUNDS = { x: COL.x, y: APP_BOTTOM - COUNTER_H / 2 }; // 776
  // the tags share the step tiles' width, centered under their columns
  const CRASH_TAG = { x: colX(1), w: TILE.w };
  const API_TAG = { x: colX(2), w: TILE.w };
  // "+89 €" chips: each refund flies from the bottom of the Remboursement tile into the refunds tile, where it is
  // absorbed on the free right end of its label row (1640-1780, 683-725), clear of the amount. Fixed even width: it
  // rests on whole pixels
  const CHIP = { w: 140, from: [colX(2), STEPS_BOTTOM], to: [COL.x + 90, REFUNDS.y - COUNTER_H / 2 + 28] };
  // A chip's flight from `at`: it pops in, travels 0.45 s from 0.1 s on, then shrinks and fades within 0.25 s. y
  // leads, so it drops past the instance panel's corner before it turns right, under the bill rather than over it
  const flyRefundChip = (chip, t, at) => {
    const pop = backPop(t, at);
    const x = lerp(CHIP.from[0], CHIP.to[0], P(t, at + 0.1, 0.45, easeIn));
    const y = lerp(CHIP.from[1], CHIP.to[1], P(t, at + 0.1, 0.45, easeOut));
    const absorb = P(t, at + 0.55, 0.25, easeIn);
    place(chip, x, y, pop.s * (1 - 0.65 * absorb), pop.o * (1 - absorb));
  };
  // the bolt strikes the Réponse tile's top right corner, inside the right column's edge
  const BOLT = { x: COL.x + COL.w / 2 - 20, y: STEPS_TOP - 36 };
  // "Repart de zéro": from the Réponse tile's top back to the Ticket tile's, peaking 60 px above the tiles, its label
  // under the peak, 20 px above the tiles
  const REDO = { from: [colX(3), STEPS_TOP - 10], ctrl: [960, STEPS_TOP - 108], to: [colX(0), STEPS_TOP - 15] };
  const REDO_LABEL_Y = STEPS_TOP - 33;
  // NOUVELLE INSTANCE: centered on the top edge of instance B's panel (the Commande column's axis), well clear of
  // its name and its status
  const NEW_TAG = { x: APP.x, y: APP_TOP };
  // Red halo around a tile, k from 0 (none) to 1
  const redHalo = (e, k, blur) => {
    e.style.boxShadow = glowShadow(RGB.red, k, { blur, alpha: 0.5, spread: 4 });
  };
  // A "+89 €" chip, neon for the refund Léa asked for, red for the one she gets again
  const makeRefundChip = (root, color, solid) => E(root, `${ICON('coin', 24, color, 1.8)}+${REFUND}\u00a0€`, 'mono', {
    width: CHIP.w + 'px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
    padding: '6px 14px 6px 12px', fontSize: '20px', lineHeight: '28px', letterSpacing: '.08em',
    whiteSpace: 'nowrap', color, border: '1px solid ' + color, background: solid, borderRadius: 'var(--rs)',
  });
  scene({
    chapter: 1, title: 'Ce qui casse en production',
    subs: [
      { text: "Un agent enchaîne les étapes\u00a0: appels au <b>LLM</b> et aux outils." },
      { text: "Un crash, une API saturée\u00a0: le contexte est perdu, l'agent repart de zéro." },
      { text: "Les appels au LLM sont refacturés et Léa est remboursée deux fois." },
    ],
    build(root, s) {
      s.svg = svgLayer(root);
      s.steps = makeStepRow(root, s.svg, TICKET_STEPS, colX(0), PITCH, STEPS_Y, TILE.w, TILE.h);
      // the app instance holding the context, then the new copy that takes its place after the crash
      s.A = makeAppPanel(root, INSTANCE_NAMES.a, APP.w, APP.h);
      s.B = makeAppPanel(root, INSTANCE_NAMES.b, APP.w, APP.h);
      s.mem = makeContext(root, MEM.w, MEM.h);
      s.mblocks = makeTicketBlocks(root, 6);
      s.newTag = makeNewTag(root, NEW_INSTANCE, null);
      s.bill = makeBill(root, COL.w);
      s.bill.n.style.transformOrigin = '50% 60%';
      // the refunds tile, its note under the amount: "178 €" and "DEUX FOIS !" side by side overflow the column
      s.refunds = makeCounter(root, 'Remboursements', COL.w, { h: COUNTER_H, noteBelow: true });
      s.refunds.n.style.transformOrigin = '0 60%';
      // DEUX FOIS ! is the chapter's punch line: larger than a counter note
      Object.assign(s.refunds.note.style, { fontSize: '24px', transformOrigin: '0 50%' });
      // built after the panels and the counters: the chips fly over them
      s.chips = [makeRefundChip(root, C.neon, 'var(--neon-solid)'), makeRefundChip(root, C.red, 'var(--red-solid)')];
      s.crash = fixedTag(root, CRASHED_STATUS, 'red big solid', CRASH_TAG.w);
      s.api = fixedTag(root, '429 API saturée', 'red solid', API_TAG.w);
      s.bolt = E(root, ICON('bolt', 150, C.red, 1.6));
      s.flash = makeFlash(root);
      // the label at a fixed even width: centered, it rests on whole pixels
      s.redo = makeRestartArc(root, s.svg, `M ${REDO.from} Q ${REDO.ctrl} ${REDO.to}`, 'Repart de zéro', C.red,
        { width: '210px', textAlign: 'center' });
    },
    update(t, c, s) {
      fitTag(s.newTag);
      // the app crashes as the second subtitle starts, while step 4 runs; the context blocks fall as "le contexte est
      // perdu" is read. Then instance A leaves (aDrop), instance B arrives (bIn) and the steps reset; NOUVELLE
      // INSTANCE pops as B settles (newAt), and the "Repart de zéro" arc draws once it has landed (startOver)
      const crashAt = c[1] + 0.15;
      const fallAt = c[1] + 1.5;
      const aDrop = c[1] + 2.8, bIn = aDrop + 0.5, newAt = bIn + 0.4, startOver = bIn + 0.5;
      const dead = t >= crashAt, bHere = t >= bIn;
      const [sx, sy] = shakeAt(t, crashAt);
      // first run: steps 1 to 3 complete (3 LLM calls, the refund included), then step 4 starts and the app crashes
      // during its LLM call. The rerun goes faster through steps 1 to 3
      const r1 = [[c[0] + 0.3, c[0] + 1.1], [c[0] + 1.2, c[0] + 2.0], [c[0] + 2.1, c[0] + 2.9], [c[0] + 3.0, 1e9]];
      const r2 = [[c[2] + 0.2, c[2] + 0.8], [c[2] + 0.9, c[2] + 1.5], [c[2] + 1.6, c[2] + 2.2], [1e9, 1e9]];
      const states = [0, 1, 2, 3].map(i => {
        let st = 0;
        const [a, b] = bHere ? r2[i] : r1[i];
        if (t >= a) st = t >= b ? 2 : 1;
        if (!bHere && i === 3 && dead) st = 3;
        return st;
      });
      placeStepRow(s.steps, t, 0.1, states, sx, sy);

      // LLM call counter: one call as each step starts; the rerun's calls are billed a second time
      const wastedAt = r2.slice(0, 3).map(([a]) => a);
      const calls = [...r1.slice(0, 3).map(([a]) => a), ...wastedAt].filter(x => t >= x).length;
      setBill(s.bill, calls, Math.max(0, calls - 3));
      // each wasted call hits the bill: the number swells, the tile jolts (two fast swings) and flashes red; after
      // the third one, its border stays red
      const billJolt = wastedAt.reduce((sum, at) => sum + dampedShake(t, at, 8, 0.35, 4), 0);
      place(s.bill, BILL.x + sx + billJolt, BILL.y + sy, P(t, 0.3, 0.45, backOut), P(t, 0.3, 0.4));
      const numberSwell = Math.max(...wastedAt.map(at => swell(t, at + 0.15, 0.3)));
      s.bill.n.style.transform = numberSwell > 1 ? `scale(${numberSwell.toFixed(3)})` : '';
      const billGlow = Math.max(...wastedAt.map(at => P(t, at, 0.08) * (1 - P(t, at + 0.15, 0.5))));
      redHalo(s.bill, billGlow, 36);
      s.bill.style.borderColor = billGlow > 0.1 || t >= wastedAt[2] ? C.red : '';

      // the refunds: each time the Remboursement step completes, a "+89 €" chip flies into the refunds tile (0.55 s,
      // see flyRefundChip), which counts it as it lands
      const refundedAt = [r1[2][1], r2[2][1]];
      const landedAt = refundedAt.map(at => at + 0.55);
      s.chips.forEach((chip, i) => flyRefundChip(chip, t, refundedAt[i]));
      const refunds = landedAt.filter(at => t >= at).length;
      const slamAt = landedAt[1];
      setRefunds(s.refunds, refunds, refunds > 1 ? 'DEUX FOIS\u202f!' : '');
      // the first refund: the amount swells a little. The second one slams: the tile swells to 1.25 within 0.08 s and
      // settles back with a small bounce, the amount swells with it, the tile jolts and glows red, then keeps a red
      // halo, and DEUX FOIS ! pops under the amount
      const slam = 0.25 * P(t, slamAt, 0.08) * (1 - P(t, slamAt + 0.08, 0.5, backOut));
      const refundJolt = dampedShake(t, slamAt, 14, 0.45, 4);
      const refundsPop = backPop(t, 0.4);
      place(s.refunds, REFUNDS.x + sx + refundJolt, REFUNDS.y + sy, refundsPop.s * (1 + slam), refundsPop.o);
      const amountSwell = swell(t, landedAt[0], 0.15) * swell(t, slamAt, 0.2);
      s.refunds.n.style.transform = amountSwell > 1 ? `scale(${amountSwell.toFixed(3)})` : '';
      popScale(s.refunds.note, popIn(t, slamAt + 0.1, 0.3));
      const twice = t >= slamAt;
      redHalo(s.refunds, P(t, slamAt, 0.08) * (1 - 0.6 * P(t, slamAt + 0.2, 0.8)), 48);
      s.refunds.style.borderColor = twice ? C.red : '';
      s.refunds.style.background = twice ? 'var(--red-solid)' : '';
      // the Remboursement tile glows red as it refunds Léa a second time
      redHalo(s.steps.tiles[2], P(t, refundedAt[1], 0.08) * (1 - P(t, refundedAt[1] + 0.2, 0.6)), 30);

      // app instance A runs, crashes, then leaves like a dead machine, and instance B takes its place. The context
      // panel is filled by the first run (an LLM block as each call returns, a tool block as each step completes),
      // emptied by the crash and refilled by the rerun
      const blockAt = runs => runs.slice(0, 3).flatMap(([a, b]) => [a + 0.35, b]);
      const add1 = blockAt(r1);
      const add2 = blockAt(r2).map((at, i) => i % 2 === 0 ? at - 0.05 : at);
      const arrive = placeTakeover(s, t, {
        app: APP, mem: MEM, shake: [sx, sy], aIn: backPop(t, 0.3), runAt: c[0] + 0.3, crashAt,
        emptyAt: fallAt + 0.5, aDrop, bIn, memIn: P(t, 0.5, 0.45),
        blockA: i => [P(t, add1[i], 0.35, backOut), P(t, fallAt + i * 0.08, 0.7, easeIn)],
        blockB: i => P(t, add2[i], 0.35, backOut),
      });
      // instance B's border glows violet while it arrives, gone as the rerun starts. Nothing hands it the context:
      // it starts over from scratch, idle until the rerun
      if (t < r2[0][0]) setAppStatus(s.B, 'REPART DE ZÉRO', 'idle');
      else setAppStatus(s.B, RUNNING_STATUS, 'running');
      setArrivalGlow(s.B, t, bIn, c[2] - 0.3);
      // NOUVELLE INSTANCE pops on B once it is almost in place and is gone at c[2], before the rerun, so a presenter
      // hold there shows the glow and the tag at rest
      placeNewTag(s.newTag, t, newAt, c[2] - 0.3, NEW_TAG.x + arrive.dx, NEW_TAG.y);

      // the crash: a flash, the bolt on the Réponse tile, CRASH, then 429 API SATURÉE as it is read; both tags leave
      // with instance A
      placeFlash(s.flash, t, crashAt);
      const bp = P(t, crashAt, 0.35, backOut);
      place(s.bolt, BOLT.x + sx, BOLT.y + sy, bp, win(t, crashAt, crashAt + 1.0, 0.2));
      place(s.crash, CRASH_TAG.x, TAGS_Y, bp, win(t, crashAt + 0.1, aDrop, 0.25));
      const apiPop = backPop(t, c[1] + 0.8, 0.4);
      place(s.api, API_TAG.x, TAGS_Y, apiPop.s, apiPop.o * (1 - P(t, aDrop, 0.25)));
      placeRestartArc(s.redo, t, startOver, 960, REDO_LABEL_Y, { o: 1 - P(t, c[2] + 2.4, 0.4) });
    }
  });
}
