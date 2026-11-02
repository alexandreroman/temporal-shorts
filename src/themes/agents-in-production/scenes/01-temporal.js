// ===================== 1. L'EXÉCUTION DURABLE AVEC TEMPORAL
// After durable-ai-agents chapter 7: instance A runs the ticket's first three steps, and each LLM call and tool call
// flies to the Event History, in the TEMPORAL panel outside the app, where it is saved. Then instance A crashes: its
// context empties, and the dead instance greys, drops and fades with its context panel. Instance B slides in,
// Temporal hands it the agent, and it runs the agent again from the start: every saved result comes back from the
// history, with no LLM call billed again and no second refund, then the last step runs.
// Camera (one pull-back, then an impact): the scene opens close on instance A and the step row, and pulls back to the
// whole composition as the TEMPORAL panel comes in to receive the first saved call; the crash kicks the camera
// briefly toward instance A (a punch that dies out, like a shake), and the scene ends on the wide framing at rest,
// the frame chapter 2 opens on.
// The block keeps every name declared in this file local to this scene.
{
  // Layout grid, in whole pixels, on the stage itself (no shift): the composition spans x 120-1800 and y 152-872
  // (the "Depuis le début" arc to the bottom of the panels), centered on y 512, near the content frame's middle.
  // Columns: the instance panel (x 120-925) and the TEMPORAL panel (x 965-1800), 40 px apart. The TEMPORAL panel is
  // the wider one: its Event History card (x 985-1780) needs 795 px for "Appel LLM : vérifier la commande" and
  // "RÉUTILISÉ, PAS REFACTURÉ" to keep 20 px between them. The 4 step tiles, 260 wide and 40 apart, put the gap
  // between the Commande and Remboursement tiles over the gap between the panels. Under the instance panel, 20 px
  // down, the bill (x 120-510) and the refunds (x 535-925), 390 wide and 25 px apart.
  // Rows: the arc and its label (y 152-200), the step tiles (208-312), the panels (342-872): the instance panel
  // (342-652) above the counters (672-872), and the TEMPORAL panel, holding the card (412-852). Half-pixel centers
  // put the odd widths on whole pixels.
  const TILE = { w: 260, h: 104, gap: 40, y: 260 };
  const tileX = i => 495 + i * (TILE.w + TILE.gap); // 495, 795, 1095, 1395
  const TILE_TOP = TILE.y - TILE.h / 2;
  const APP = { x: 522.5, y: 497, w: 805, h: 310 };
  const APP_TOP = APP.y - APP.h / 2;
  // context panel, 24 px inside the instance panel (x 144-901), and the line of its 8 blocks
  const MEM = { x: APP.x, y: APP.y + 24, w: APP.w - 48, h: 210, slotY: APP.y + 39 };
  const TEMPORAL = { x: 1382.5, y: 607, w: 835, h: 530 };
  // the Event History card (x 985-1780) and where the call cards land on it, 100 px inside its left edge
  const HIST = { ...historyInset(TEMPORAL), cardX: 1085 };
  // Event History rows, 35 px high: the first one 70 px below the card's top, then one every 44 px; each row's tag
  // 4 px below the row's top, 28 px from the card's right edge (36 by default) for the 20 px of clear space
  const ROW = { top: 70, gap: 44, tagDy: 4, tagRight: 28 };
  const rowTop = i => ROW.top + i * ROW.gap; // inside the card
  // stage y where the call cards land on row i and leave it: 17 px below its top
  const rowY = i => HIST.y - HIST.h / 2 + rowTop(i) + 17;
  // x of context block i, where the APPEL LLM and APPEL D'OUTIL cards leave and land
  const blockX = i => memSlotX(MEM.x - MEM.w / 2, i, MEM_BLOCK);
  // the counters, 200 high: the bill's left edge and the refunds' right edge on the instance panel's
  const COUNTER_Y = APP.y + APP.h / 2 + 20 + 100;
  const BILL = { x: 315, w: 390 };
  const REFUNDS = { x: 730, w: 390 };
  // "Depuis le début": from the Réponse tile back to the Ticket tile, 15 px inside their centers and 8 px above
  // them, peaking at y 152; its label under the peak, 20 px above the tiles
  const ARC = `M ${tileX(3) - 15} ${TILE_TOP - 8} Q ${(tileX(0) + tileX(3)) / 2} 104 ${tileX(0) + 15} ${TILE_TOP - 8}`;
  const ARC_LABEL = { x: (tileX(0) + tileX(3)) / 2, y: 177 };
  // the bolt strikes beside the Réponse tile, as the crash cuts the step off: level with the tile, its glyph (x 4-20
  // and y 2-22 of the icon's 24 grid, 87 x 108 px at this size) 20 px right of the tile, clear of its icon, label and
  // status mark, and 28 px above the panels
  const BOLT = { x: tileX(3) + TILE.w / 2 + 20 + 43, y: TILE.y, size: 130 };
  // NOUVELLE INSTANCE: on the top edge of instance B's panel, between its name and its status; 16 px low, so it
  // keeps 20 px of clear space under the step tiles. Fixed even width and whole-pixel center: it rests on whole
  // pixels (solid: the panel border does not show through).
  const NEW_TAG = { x: 548, y: APP_TOP + 16, w: 320 };
  // the agent chip flies from the first Event History row to instance B's status, 100 px from the panel's right edge
  const STATUS_AT = { x: APP.x + APP.w / 2 - 100, y: APP_TOP + 36 };
  // TICKET RÉSOLU: in the card's header, on the right, its right edge on the tags' column, 36 px high and centered on
  // the EVENT HISTORY header line
  const DONE_TOP = 13;
  const DONE_H = 36;
  // tag of a row handed back on the replay (reusedLabel() in src/shared.js, in French)
  const reusedLabelFr = isModelCall => isModelCall ? 'RÉUTILISÉ, PAS REFACTURÉ' : 'RÉUTILISÉ, PAS REFAIT';

  // ---------- camera
  // The opening shot, [x, y, scale] as for shot(): instance A and the first three step tiles fill the frame (stage x
  // 120-1225 and y 208-652 land on screen x 310-1746 and y 226-804); the TEMPORAL panel and the counters, out of
  // shot, enter with the pull-back to the whole composition. The fourth tile is off screen.
  const OPENING_SHOT = [620, 430, 1.3];
  const WIDE_SHOT = [960, 515, 1];
  // The crash's punch toward instance A: the camera kicks PUNCH.k closer to (x, y) within `rise` seconds, then
  // settles back to the wide shot over `settle` seconds
  const PUNCH = { x: 522, y: 500, k: 0.07, rise: 0.08, settle: 0.6 };
  // camera offsets of a framing, as in shot(): the stage point (x, y) on screen (960, 515) at that scale
  const framing = (x, y, scale) => ({
    scale, dx: Math.round((960 - x) * scale), dy: Math.round((540 - y) * scale - 25),
  });

  // ---------- pacing, in seconds, unhurried so that every state reads in a room
  // The opening close shot holds PULL_BACK.at seconds after c[0], then pulls back over PULL_BACK.d seconds, at rest
  // by the time `make layout` measures the first subtitle (30 % into it). The first run saves a call every SAVE.step
  // seconds from c[0] + SAVE.first: each card flies for SAVE.flight seconds and its row is saved SAVE.landed seconds
  // after it leaves.
  const PULL_BACK = { at: 0.6, d: 1.0 };
  const SAVE = { first: 1.3, step: 0.8, flight: 0.4, landed: 0.6 };
  // The replay: a saved row handed back every REPLAY.step seconds, each card flying for REPLAY.flight seconds
  const REPLAY = { step: 0.3, flight: 0.26 };
  // The agent chip: it pops on the first history row and leaves it CHIP.wait seconds later, a brief pass over the
  // row's text, then flies to instance B's status in CHIP.flight seconds, slow enough for its label to read
  const CHIP = { wait: 0.1, flight: 0.65 };

  // ---------- effects
  // neon text glow of a slammed note, k from 0 to 1
  const neonTextGlow = k => k > 0 ? `0 0 ${Math.round(18 * k)}px rgba(${RGB.neon},${(0.9 * k).toFixed(3)})` : '';
  // RGB split of the crashing instance: a red and a UV ghost, offset px to either side
  const rgbSplit = offset => `drop-shadow(${-offset}px 0 rgba(${RGB.red},.85)) `
    + `drop-shadow(${offset}px 0 rgba(${RGB.uv},.85))`;
  // Scatter of context block i at the crash, u from 0 to 1: it bursts up and out (a hashed direction), falls back
  // under gravity, spins and fades. Returns [dx, dy, rotation].
  const scatter = (i, u) => {
    const vx = (hash(i + 11) * 2 - 1) * 340;
    const vy = -(200 + 180 * hash(i + 23));
    return [vx * u, vy * u + 760 * u * u, (hash(i + 37) * 2 - 1) * 260 * u];
  };
  // A card or chip flies as fly() (src/shared.js) does: it pops in at (x0, y0) at a, travels to (x1, y1) during
  // [b, b + d], and is absorbed where it lands, but within ABSORB_D seconds rather than fly()'s 0.4, so it never
  // rests over the row, block or status it reaches
  const ABSORB_D = 0.2;
  const flyIn = (e, t, a, x0, y0, b, d, x1, y1) => {
    const pop = backPop(t, a), f = P(t, b, d), absorbed = P(t, b + d, ABSORB_D, easeIn);
    place(e, lerp(x0, x1, f), lerp(y0, y1, f), pop.s * (1 - 0.65 * absorbed), pop.o * (1 - absorbed));
  };
  // where a flying card is at progress f along its flight from (x0, y0) to (x1, y1)
  const along = (f, x0, y0, x1, y1) => [lerp(x0, x1, f), lerp(y0, y1, f)];
  // the spark trailing a card that flies from (x0, y0) at b for d seconds: lag seconds behind it, shown in flight
  const placeTrail = (spark, t, b, d, x0, y0, x1, y1, lag = 0.05) => {
    const f = P(t - lag, b, d);
    const [x, y] = along(f, x0, y0, x1, y1);
    place(spark, x, y, 1, f > 0 && f < 1 ? Math.min(1, (1 - f) * 4) : 0);
  };

  scene({
    chapter: 1, title: "L'exécution durable avec Temporal",
    // chapter 2 opens on this scene's last frame: no fade-out
    fadeOut: 0,
    subs: [
      // the saves of the first run play on after the subtitle, until step 4 runs and crashes at c[1]
      {
        text: "Avec <b>Temporal</b>, chaque étape de l'agent est sauvegardée dans l'<b>Event History</b>.",
        after: 1.25,
      },
      // TICKET RÉSOLU slams in at c[1] + 8.85: the final composition holds before chapter 2 cuts in
      {
        text: "Après un crash, l'agent reprend là où il s'était arrêté\u00a0: "
          + "rien n'est refait, rien n'est refacturé.",
        after: 3.6,
      },
    ],
    build(stage, s) {
      const root = s.cam = makeCamera(stage);
      s.svg = svgLayer(root);
      s.steps = makeStepRow(root, s.svg, TICKET_STEPS, tileX(0), TILE.w + TILE.gap, TILE.y, TILE.w, TILE.h);
      s.restart = makeRestartArc(root, s.svg, ARC, 'Depuis le début', C.violet);
      // app side: instance panels, the context, the LLM bill and the customer's refund
      s.A = makeAppPanel(root, INSTANCE_NAMES.a, APP.w, APP.h);
      s.B = makeAppPanel(root, INSTANCE_NAMES.b, APP.w, APP.h);
      s.mem = makeContext(root, MEM.w, MEM.h);
      s.mblocks = makeTicketBlocks(root, 8);
      s.bill = makeBill(root, BILL.w);
      s.bill.note.style.transformOrigin = '0 60%';
      // the refunds tile, its note under the amount, larger than a counter note
      s.refunds = makeCounter(root, 'Remboursements', REFUNDS.w, { h: 200, noteBelow: true });
      s.refunds.n.style.transformOrigin = '0 60%';
      Object.assign(s.refunds.note.style, { fontSize: '24px', transformOrigin: '0 50%' });
      // Temporal side: the Event History lives in Temporal, outside the app
      s.temporal = makeTemporalPanel(root, TEMPORAL.w, TEMPORAL.h, {
        ...TEMPORAL_HEADER_LARGE, note: "Hors de l'app",
      });
      // rows 1-6 survive the crash: tinted block + crash line under them
      s.history = makeHistoryCard(root, TICKET_HISTORY, {
        uvRow: isLLMRow, w: HIST.w, h: HIST.h, rowTop, font: 21, tagTop: i => rowTop(i) + ROW.tagDy,
        tagRight: ROW.tagRight, tag: { border: false },
        crash: { keptTop: 64, keptH: 262, cutTop: 330, label: 'CRASH ICI', labelX: '66%', labelFont: 13 },
        scanH: 42, scanDy: -2,
      });
      addHistoryDone(s.history, 'TICKET RÉSOLU', DONE_TOP, {
        left: 'auto', right: ROW.tagRight + 'px', transformOrigin: 'center', fontSize: '18px',
        padding: '6px 14px 6px 12px', height: DONE_H + 'px', boxSizing: 'border-box',
      });
      // result cards labeled with the kind of call they come from, each trailed by a spark of its color, and a ring
      // where it lands on its row
      const cardLabels = { modelLabel: 'APPEL LLM', toolLabel: "APPEL D'OUTIL" };
      const rowRgb = i => isLLMRow(i) ? RGB.uv : RGB.neon;
      s.saveCards = TICKET_HISTORY.map((_, i) => makeCallCard(root, isLLMRow(i), cardLabels));
      s.saveSparks = TICKET_HISTORY.map((_, i) => makeSpark(root, 14, rowRgb(i)));
      s.landRings = TICKET_HISTORY.map((_, i) => makeRipples(root, 1, rowRgb(i)));
      s.reuseCards = TICKET_HISTORY.slice(0, 6).map((_, i) => makeCallCard(root, isLLMRow(i), cardLabels));
      s.reuseSparks = TICKET_HISTORY.slice(0, 6).map(() => makeSpark(root, 14, RGB.violet));
      // the agent itself, handed to instance B: rings leave the Event History, and others meet it on B's status
      s.handChip = makeHandOffCard(root, 'AGENT DE SUPPORT');
      s.handRings = makeRipples(root, 2, RGB.violet);
      s.takeRings = makeRipples(root, 2, RGB.violet);
      s.newTag = makeNewTag(root, NEW_INSTANCE, NEW_TAG.w);
      s.bolt = E(root, ICON('bolt', BOLT.size, C.red, 1.6));
      s.doneRings = makeRipples(root, 2, RGB.neon);
      // the crash flash covers the whole stage, outside the camera
      s.flash = makeFlash(stage);
    },
    update(t, c, s) {
      // first run: steps 1-3, each row worked on, then saved, and only then the agent moves on; the first call
      // leaves as the camera pulls back
      const write = [0, 1, 2, 3, 4, 5].map(i => c[0] + SAVE.first + i * SAVE.step);
      // c[1]: the crash, as step 4 runs. The camera kicks, A glitches, flashes and shakes, its context blocks
      // scatter; A then holds dead, its context VIDE, for a beat of silence, leaves (aDrop) and instance B arrives
      // (bIn), and the steps reset; Temporal hands B the agent: the chip leaves the history at handOff, as the
      // "Depuis le début" arc draws, and reaches B's status at takeOver; B reads REPREND, and step 1 runs again at
      // rerun
      const crashAt = c[1] + 0.1, aDrop = crashAt + 1.45, bIn = aDrop + 0.5;
      const handOff = bIn + 0.55, takeOver = handOff + CHIP.wait + CHIP.flight, rerun = takeOver + 0.3;
      // replay: a cascade, saved rows 1-6 handed back one after the other, each tag turning RÉUTILISÉ; then their
      // tags explain why it matters, and RIEN DE REFACTURÉ and UNE SEULE FOIS slam in
      const replay = [0, 1, 2, 3, 4, 5].map(i => rerun + 0.2 + i * REPLAY.step);
      const reused = replay.map(q => q + 0.05);
      const told = replay.map((_, i) => replay[5] + 0.5 + i * 0.08);
      const notBilledAt = told[0] + 0.15, onceAt = told[0] + 0.8;
      // step 4 (rows 7-8) runs once the replay is told, then TICKET RÉSOLU slams in
      write.push(onceAt + 0.6, onceAt + 0.6 + SAVE.step);
      const saved = write.map(w => w + SAVE.landed);
      const doneAt = saved[7] + 0.2;
      // the app side shakes hard at the crash; the Temporal side, outside the app, stays still
      const [sx, sy] = shake(t, crashAt, 22, 0.6);
      const glitch = crashGlitch(t, crashAt);
      const dead = t >= crashAt;

      // the camera: the opening shot pulls back to the wide one; the crash punches it toward A for a moment
      const pullBack = shot(t, OPENING_SHOT, [[c[0] + PULL_BACK.at, ...WIDE_SHOT, PULL_BACK.d]]);
      const punch = P(t, crashAt, PUNCH.rise, linear) * (1 - P(t, crashAt + PUNCH.rise, PUNCH.settle));
      const camera = punch > 0
        ? framing(lerp(WIDE_SHOT[0], PUNCH.x, punch), lerp(WIDE_SHOT[1], PUNCH.y, punch), 1 + PUNCH.k * punch)
        : pullBack;
      setCamera(s.cam, t, this.dur, { ...camera, exit: 1 });

      place(s.temporal, TEMPORAL.x, TEMPORAL.y, 1, P(t, c[0] + PULL_BACK.at, 0.5));
      place(s.history, HIST.x, HIST.y, 1, P(t, c[0] + PULL_BACK.at + 0.1, 0.45));

      // step states (stepState): 0 idle, 1 running, 2 done, 3 failed; step 4 starts just before the crash, which cuts
      // it off. Each tile swells as it turns done.
      const doneAtStep = [0, 1, 2, 3].map(i => {
        if (i === 3) return saved[7] + 0.1;
        return t < bIn ? saved[2 * i + 1] + 0.05 : replay[2 * i + 1] + 0.04 + REPLAY.flight;
      });
      const states = [0, 1, 2, 3].map(i => {
        if (t < bIn) {
          if (i === 3) return dead ? 3 : t >= saved[5] + 0.2 ? 1 : 0;
          // step 1 runs from the opening shot on, each next step once the one before is done
          return t >= doneAtStep[i] ? 2 : t >= (i === 0 ? c[0] : doneAtStep[i - 1]) ? 1 : 0;
        }
        if (i === 3) return t >= doneAtStep[3] ? 2 : t >= write[6] ? 1 : 0;
        const start = i === 0 ? rerun : replay[2 * i];
        return t >= doneAtStep[i] ? 2 : t >= start ? 1 : 0;
      });
      placeStepRow(s.steps, t, c[0] - 0.45, states, sx, sy);
      s.steps.tiles.forEach((tile, i) => {
        const bump = swell(t, doneAtStep[i], 0.1) * (i === 3 ? swell(t, crashAt, 0.12) : 1);
        if (bump > 1) tile.style.transform += ` scale(${bump.toFixed(3)})`;
        // the running Réponse tile jitters with A in the glitch before the crash
        if (i === 3 && glitch.dx) tile.style.transform += ` translateX(${glitch.dx}px)`;
      });
      placeRestartArc(s.restart, t, handOff, ARC_LABEL.x, ARC_LABEL.y, {
        d: 0.8, labelDelay: 0.4, o: 1 - P(t, told[0] + 0.2, 0.4),
      });

      // instance A runs, glitches, crashes, then leaves like a dead machine, and instance B takes its place. The
      // context panel is filled as results are saved, emptied by the crash and refilled from the history.
      const arrive = placeTakeover(s, t, {
        app: APP, mem: MEM, shake: [sx + glitch.dx, sy], aIn: backPop(t, c[0] - 0.35), runAt: c[0] - 0.1, crashAt,
        emptyAt: crashAt + 0.35, aDrop, bIn, memIn: P(t, c[0] - 0.25, 0.4),
        blockA: i => [i < 6 ? P(t, saved[i], 0.3, backOut) : 0, 0],
        blockB: i => P(t, i < 6 ? replay[i] + 0.04 + REPLAY.flight : saved[i], 0.3, backOut),
      });
      glitchPanel(s.A, glitch);
      // the RGB split: in the glitch steps, and dying out just after the hit
      const split = glitch.red ? 6 : dead && t < crashAt + 0.25 ? Math.round(8 * (1 - (t - crashAt) / 0.25)) : 0;
      if (split > 0) s.A.style.filter = rgbSplit(split);
      // at the crash, A's context blocks burst out of the panel and fall away
      if (dead && t < bIn) {
        s.mblocks.slice(0, 6).forEach((b, i) => {
          const u = P(t, crashAt + 0.03 * i, 0.8, linear);
          const [dx, dy, rotation] = scatter(i, u);
          place(b, blockX(i) + sx + dx, MEM.slotY + sy + dy, 1, (1 - u) * (1 - u), rotation);
        });
      }
      // instance B's border glows violet while it arrives and takes over; idle until the agent chip reaches it
      if (t < takeOver) setAppStatus(s.B, 'EN ATTENTE', 'stopped');
      else if (t < replay[0]) setAppStatus(s.B, 'REPREND', t >= rerun ? 'running' : 'idle');
      else if (t < write[6]) setAppStatus(s.B, 'REJOUE…', 'running');
      else setAppStatus(s.B, RUNNING_STATUS, 'running');
      setArrivalGlow(s.B, t, bIn, told[0]);

      // LLM calls billed: only the 4 real calls; the replay costs nothing, and RIEN DE REFACTURÉ slams in neon
      const calls = [0, 2, 4, 6].filter(i => t >= write[i]).length;
      setBill(s.bill, calls, 'RIEN DE REFACTURÉ');
      const notBilled = slam(t, notBilledAt, 1.3);
      popScale(s.bill.note, notBilled);
      s.bill.note.style.textShadow = neonTextGlow(notBilled.glow);
      s.bill.style.borderColor = t >= notBilledAt ? C.neon : C.line;
      s.bill.style.boxShadow = glowShadow(RGB.neon, notBilled.glow, { blur: 30, alpha: 0.5 });
      const billIn = backPop(t, c[0] + PULL_BACK.at + 0.1);
      place(s.bill, BILL.x + sx, COUNTER_Y + sy, billIn.s, billIn.o);
      // the customer is refunded once, when the refund row is saved; the replay hands the refund back, it never pays
      // again: UNE SEULE FOIS slams in neon
      setRefunds(s.refunds, t >= saved[5], 'UNE SEULE FOIS');
      const amountSwell = swell(t, saved[5], 0.12) * swell(t, onceAt, 0.12);
      s.refunds.n.style.transform = amountSwell > 1 ? `scale(${amountSwell.toFixed(3)})` : '';
      const once = slam(t, onceAt, 1.3);
      popScale(s.refunds.note, once);
      s.refunds.note.style.textShadow = neonTextGlow(once.glow);
      s.refunds.style.borderColor = t >= onceAt ? C.neon : C.line;
      s.refunds.style.boxShadow = glowShadow(RGB.neon, once.glow, { blur: 30, alpha: 0.5 });
      const refundsIn = backPop(t, c[0] + PULL_BACK.at + 0.2);
      place(s.refunds, REFUNDS.x + sx, COUNTER_Y + sy, refundsIn.s, refundsIn.o);

      // APPEL LLM and APPEL D'OUTIL cards: app -> Temporal when saving, a spark in their wake and a ring where they
      // land; Temporal -> app when replaying, trailed by violet sparks
      s.saveCards.forEach((e, i) => {
        const w = write[i];
        const leave = w + 0.15, land = leave + SAVE.flight;
        flyIn(e, t, w + 0.05, blockX(i), MEM.slotY, leave, SAVE.flight, HIST.cardX, rowY(i));
        placeTrail(s.saveSparks[i], t, leave, SAVE.flight, blockX(i), MEM.slotY, HIST.cardX, rowY(i));
        placeRipples(s.landRings[i], t, land, HIST.cardX, rowY(i), 30, 130, { d: 0.5 });
      });
      s.reuseCards.forEach((e, i) => {
        const q = replay[i];
        const leave = q + 0.04;
        flyIn(e, t, q, HIST.cardX, rowY(i), leave, REPLAY.flight, blockX(i), MEM.slotY);
        placeTrail(s.reuseSparks[i], t, leave, REPLAY.flight, HIST.cardX, rowY(i), blockX(i), MEM.slotY, 0.04);
      });

      // Event History rows and their status tags
      markCrash(s.history, t, crashAt);
      s.history.rows.forEach((r, i) => showRow(r, P(t, saved[i] - 0.1, 0.3)));
      s.history.tags.forEach((e, i) => {
        const isReused = i < 6 && t >= reused[i], isTold = i < 6 && t >= told[i];
        const label = isTold ? reusedLabelFr(isLLMRow(i)) : isReused ? 'RÉUTILISÉ' : 'SAUVEGARDÉ';
        const switchedAt = isTold ? told[i] : isReused ? reused[i] : saved[i];
        placeStatusTag(e, t, label, isTold || isReused ? 'reused' : 'saved', P(t, saved[i], 0.25), switchedAt);
      });
      const scanning = replay.findIndex(q => t >= q && t < q + REPLAY.step);
      scanRow(s.history, scanning);
      // TICKET RÉSOLU slams into the card's header, neon rings burst from it and the card glows neon for a moment
      const done = slam(t, doneAt, 2.2);
      popScale(s.history.done, done);
      s.history.done.style.boxShadow = glowShadow(RGB.neon, done.glow, { blur: 26, alpha: 0.8 });
      s.history.style.boxShadow = glowShadow(RGB.neon, done.glow, { blur: 40, alpha: 0.45 });
      const doneX = HIST.x + HIST.w / 2 - ROW.tagRight - s.history.done.offsetWidth / 2;
      const doneY = HIST.y - HIST.h / 2 + DONE_TOP + DONE_H / 2;
      placeRipples(s.doneRings, t, doneAt + 0.2, doneX, doneY, 120, 520, { d: 0.8, step: 0.15 });

      // the crash: flash, bolt on the Réponse tile
      placeFlash(s.flash, t, crashAt, 0.55);
      place(s.bolt, BOLT.x + sx, BOLT.y + sy, P(t, crashAt, 0.3, backOut), win(t, crashAt, aDrop, 0.2));
      // takeover: NOUVELLE INSTANCE pops on B once it is almost in place and leaves as the replay ends; Temporal
      // hands it the agent, a chip from the first history row to its status, which then reads REPREND; rings leave
      // the history with it and meet it at B
      placeNewTag(s.newTag, t, bIn + 0.35, told[0], NEW_TAG.x + arrive.dx, NEW_TAG.y);
      // as flyChip(), with a slower flight so the chip's label reads
      flyIn(s.handChip, t, handOff, HIST.cardX, rowY(0), handOff + CHIP.wait, CHIP.flight, STATUS_AT.x, STATUS_AT.y);
      placeRipples(s.handRings, t, handOff, HIST.cardX, rowY(0), 40, 320, { d: 0.7, step: 0.15 });
      placeRipples(s.takeRings, t, takeOver, STATUS_AT.x, STATUS_AT.y, 40, 260, { d: 0.7, step: 0.15 });
    }
  });
}
