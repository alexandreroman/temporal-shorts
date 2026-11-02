// ===================== 2. L'EXÉCUTION DURABLE AVEC TEMPORAL
// Chapter 1 with Temporal, after durable-ai-agents chapter 7: instance A runs the ticket's first three steps, and
// each LLM call and tool call flies to the Event History, in the TEMPORAL panel outside the app, where it is saved.
// Then instance A crashes: its context empties, and the dead instance greys, drops and fades with its context
// panel. Instance B slides in, Temporal hands it the agent, and it runs the agent again from the start: every saved
// result comes back from the history, with no LLM call billed again and no second refund, then the last step runs.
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
  // the bolt strikes the Réponse tile's top right corner, as the crash cuts the step off
  const BOLT = { x: tileX(3) + TILE.w / 2 - 20, y: TILE_TOP - 36, size: 130 };
  // NOUVELLE INSTANCE: on the top edge of instance B's panel, between its name and its status; 16 px low, so it
  // keeps 20 px of clear space under the step tiles. Fixed even width and whole-pixel center: it rests on whole
  // pixels (solid: the panel border does not show through).
  const NEW_TAG = { x: 548, y: APP_TOP + 16, w: 320 };
  // the agent chip flies from the first Event History row to instance B's status, 100 px from the panel's right edge
  const STATUS_AT = { x: APP.x + APP.w / 2 - 100, y: APP_TOP + 36 };
  // TICKET RÉSOLU: in the card's header, on the right, its right edge on the tags' column, 36 px high and centered on
  // the EVENT HISTORY header line
  const DONE_TOP = 13;
  // tag of a row handed back on the replay (reusedLabel() in src/shared.js, in French)
  const reusedLabelFr = isModelCall => isModelCall ? 'RÉUTILISÉ, PAS REFACTURÉ' : 'RÉUTILISÉ, PAS REFAIT';

  scene({
    chapter: 2, title: "L'exécution durable avec Temporal",
    // chapter 3 opens on this scene's last frame: no fade-out
    fadeOut: 0,
    subs: [
      { text: "Avec <b>Temporal</b>, chaque étape est sauvegardée dans l'<b>Event History</b>." },
      // TICKET RÉSOLU has landed by c[1] + 5.4: the final composition holds about 1 s before the fade
      {
        text: "Après un crash, l'agent reprend là où il s'était arrêté\u00a0: rien n'est refait ni refacturé.",
        after: 0.15,
      },
    ],
    build(root, s) {
      s.svg = svgLayer(root);
      s.steps = makeStepRow(root, s.svg, TICKET_STEPS, tileX(0), TILE.w + TILE.gap, TILE.y, TILE.w, TILE.h);
      s.restart = makeRestartArc(root, s.svg, ARC, 'Depuis le début', C.violet);
      // app side, mirroring chapter 1: instance panels, the context, the LLM bill and Léa's refunds
      s.A = makeAppPanel(root, INSTANCE_NAMES.a, APP.w, APP.h);
      s.B = makeAppPanel(root, INSTANCE_NAMES.b, APP.w, APP.h);
      s.mem = makeContext(root, MEM.w, MEM.h);
      s.mblocks = makeTicketBlocks(root, 8);
      s.bill = makeBill(root, BILL.w);
      // the refunds tile as in chapter 1, its note under the amount, larger than a counter note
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
        left: 'auto', right: ROW.tagRight + 'px', transformOrigin: 'right center', fontSize: '18px',
        padding: '6px 14px 6px 12px',
      });
      // result cards labeled with the kind of call they come from
      const cardLabels = { modelLabel: 'APPEL LLM', toolLabel: "APPEL D'OUTIL" };
      s.saveCards = TICKET_HISTORY.map((_, i) => makeCallCard(root, isLLMRow(i), cardLabels));
      s.reuseCards = TICKET_HISTORY.slice(0, 6).map((_, i) => makeCallCard(root, isLLMRow(i), cardLabels));
      // the agent itself, handed to instance B
      s.handChip = makeHandOffCard(root, 'AGENT DE SUPPORT');
      s.newTag = makeNewTag(root, NEW_INSTANCE, NEW_TAG.w);
      s.bolt = E(root, ICON('bolt', BOLT.size, C.red, 1.6));
      s.flash = makeFlash(root);
    },
    update(t, c, s) {
      // first run: steps 1-3, each row worked on, then saved, and only then the agent moves on; after the crash,
      // step 4 (rows 7-8)
      const write = [0, 1, 2, 3, 4, 5].map(i => c[0] + 0.8 + i * 0.55).concat([c[1] + 3.8, c[1] + 4.3]);
      const saved = write.map(w => w + 0.45);
      // c[1]: the crash, as step 4 starts; the context empties, instance A leaves (aDrop) and instance B arrives
      // (bIn), and the steps reset; Temporal hands B the agent: the chip leaves the history at handOff, as the
      // "Depuis le début" arc draws, and reaches B's status at takeOver; step 1 runs again at rerun
      const crashAt = c[1] + 0.2, aDrop = crashAt + 0.75, bIn = aDrop + 0.4;
      const handOff = bIn + 0.35, takeOver = handOff + 0.5, rerun = takeOver + 0.1;
      // replay: saved rows 1-6 are handed back one by one, then their tags explain why it matters
      const replay = [0, 1, 2, 3, 4, 5].map(i => c[1] + 2.45 + i * 0.18);
      const reused = replay.map(q => q + 0.03), told = replay.map((_, i) => c[1] + 3.5 + i * 0.08);
      const doneAt = saved[7] + 0.2;
      const [sx, sy] = shakeAt(t, crashAt);
      const dead = t >= crashAt;

      place(s.temporal, TEMPORAL.x, TEMPORAL.y, 1, P(t, c[0] + 0.2, 0.45));
      place(s.history, HIST.x, HIST.y, 1, P(t, c[0] + 0.35, 0.45));

      // step states (stepState): 0 idle, 1 running, 2 done, 3 failed; step 4 starts just before the crash, which cuts
      // it off
      const states = [0, 1, 2, 3].map(i => {
        if (t < bIn) {
          if (i === 3) return dead ? 3 : t >= saved[5] + 0.2 ? 1 : 0;
          return t >= saved[2 * i + 1] + 0.1 ? 2 : t >= write[2 * i] ? 1 : 0;
        }
        if (i === 3) return t >= saved[7] + 0.1 ? 2 : t >= write[6] ? 1 : 0;
        const start = i === 0 ? rerun : replay[2 * i];
        return t >= replay[2 * i + 1] + 0.25 ? 2 : t >= start ? 1 : 0;
      });
      placeStepRow(s.steps, t, c[0] - 0.45, states, sx, sy);
      placeRestartArc(s.restart, t, handOff, ARC_LABEL.x, ARC_LABEL.y, {
        d: 0.6, labelDelay: 0.3, o: 1 - P(t, told[0] + 0.2, 0.4),
      });

      // instance A runs, crashes, then leaves like a dead machine, and instance B takes its place. The context panel
      // is filled as results are saved, emptied by the crash and refilled from the history.
      const arrive = placeTakeover(s, t, {
        app: APP, mem: MEM, shake: [sx, sy], aIn: backPop(t, c[0] - 0.3), runAt: write[0], crashAt,
        emptyAt: crashAt + 0.35, aDrop, bIn, memIn: P(t, c[0] - 0.2, 0.45),
        blockA: i => [i < 6 ? P(t, saved[i], 0.3, backOut) : 0, P(t, crashAt + 0.1 + i * 0.05, 0.5, easeIn)],
        blockB: i => P(t, i < 6 ? replay[i] + 0.25 : saved[i], 0.3, backOut),
      });
      // instance B's border glows violet while it arrives and takes over; idle until the agent chip reaches it
      if (t < takeOver) setAppStatus(s.B, 'EN ATTENTE', 'stopped');
      else if (t < replay[0]) setAppStatus(s.B, 'REPREND', t >= rerun ? 'running' : 'idle');
      else if (t < write[6]) setAppStatus(s.B, 'REJOUE…', 'running');
      else setAppStatus(s.B, RUNNING_STATUS, 'running');
      setArrivalGlow(s.B, t, bIn, told[0]);

      // LLM calls billed: only the 4 real calls; the replay costs nothing
      const calls = [0, 2, 4, 6].filter(i => t >= write[i]).length;
      setBill(s.bill, calls, 0, 'RIEN DE REFACTURÉ');
      const notBilled = P(t, replay[0], 0.3);
      s.bill.note.style.opacity = notBilled;
      s.bill.style.borderColor = notBilled > 0.5 ? C.neon : C.line;
      const billIn = backPop(t, c[0] - 0.15);
      place(s.bill, BILL.x + sx, COUNTER_Y + sy, billIn.s, billIn.o);
      // Léa is refunded once, when the refund row is saved; the replay hands the refund back, it never pays again
      setRefunds(s.refunds, t >= saved[5] ? 1 : 0, 'UNE SEULE FOIS');
      // the amount swells as Léa is refunded, then as the replay hands the refund back with UNE SEULE FOIS
      const amountSwell = swell(t, saved[5], 0.12) * swell(t, reused[5], 0.12);
      s.refunds.n.style.transform = amountSwell > 1 ? `scale(${amountSwell.toFixed(3)})` : '';
      popScale(s.refunds.note, popIn(t, reused[5], 0.3));
      s.refunds.style.borderColor = t >= reused[5] ? C.neon : C.line;
      const refundsIn = backPop(t, c[0] - 0.05);
      place(s.refunds, REFUNDS.x + sx, COUNTER_Y + sy, refundsIn.s, refundsIn.o);

      // APPEL LLM and APPEL D'OUTIL cards: app -> Temporal when saving, Temporal -> app when replaying
      s.saveCards.forEach((e, i) => {
        const w = write[i];
        fly(e, t, w + 0.05, blockX(i), MEM.slotY, w + 0.1, 0.3, HIST.cardX, rowY(i), w + 0.4, HIST.cardX, rowY(i));
      });
      s.reuseCards.forEach((e, i) => {
        const q = replay[i];
        fly(e, t, q, HIST.cardX, rowY(i), q + 0.03, 0.22, blockX(i), MEM.slotY, q + 0.25, blockX(i), MEM.slotY);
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
      const scanning = replay.findIndex(q => t >= q && t < q + 0.18);
      scanRow(s.history, scanning);
      popScale(s.history.done, backPop(t, doneAt));

      // the crash: flash, bolt on the Réponse tile, screen shake
      placeFlash(s.flash, t, crashAt);
      place(s.bolt, BOLT.x + sx, BOLT.y + sy, P(t, crashAt, 0.35, backOut), win(t, crashAt, crashAt + 1.0, 0.2));
      // takeover: NOUVELLE INSTANCE pops on B once it is almost in place and leaves as the replay ends; Temporal
      // hands it the agent, a chip from the first history row to its status, which then reads REPREND
      placeNewTag(s.newTag, t, bIn + 0.35, told[0], NEW_TAG.x + arrive.dx, NEW_TAG.y);
      flyChip(s.handChip, t, handOff, HIST.cardX, rowY(0), STATUS_AT.x, STATUS_AT.y);
    }
  });
}
