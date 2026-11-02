// ===================== 1. L'EXÉCUTION DURABLE AVEC TEMPORAL
// The agent's execution as a thread of light (the theme's shared.js, "le fil de l'exécution"), told in three beats over
// four subtitles, keyed to the words of the voice (spokenAt()). Every step is an event: instance A's light runs the
// thread node to node, and at each step the LLM call, then the tool call drop a bead (an event) each onto the Event
// History necklace, outside the app, where it freezes, saved; each LLM call drops a coin into the bill, and the payment
// lights the refund, 89 €. Then the crash, as step 4's LLM call runs: the thread snaps before its node in shards, with
// a red flash; the light dies, the context it carried scatters and the lit thread goes dark, but the beads stay, and
// CONTEXTE CONSERVÉ lights over them while a light runs along the necklace from its clasp and lights it, bead by bead:
// the context lives in the events, and the necklace stays lit under the dead thread until instance B is born. Last,
// instance B's light is born at the thread's start and races along it while a light runs along the saved beads,
// catching up event by event to the break (the replay: nothing redone, no coin falls): AUCUN TOKEN GASPILLÉ, UNE SEULE
// FOIS. The thread mends at the break, B runs the last step to the thread's end, and TICKET RÉSOLU slams in under
// the last node.
// Camera (one direction): it opens a little close on the thread's start and drifts along the thread to the wide
// framing while the first run unfolds; the crash punches it toward the break for a moment and shakes the app side
// (the thread, its nodes, the light) while the necklace, outside the app, stays still. The scene ends on the wide
// framing at rest, the frame chapter 2 opens on.
// The block keeps every name declared in this file local to this scene.
{
  // ---------- camera: [x, y, scale] as for shot(); the opening framing holds the thread's start and its first nodes,
  // and drifts from DRIFT.at to the wide one, which it reaches DRIFT.before seconds before the crash, so the punch
  // starts from the wide framing whatever the voice's timings. The crash's punch: the camera kicks PUNCH.k closer
  // round the break, which stays in place, within PUNCH.rise seconds, then settles back over PUNCH.settle seconds.
  // The opening framing centers the composition's height (y 220-836, the necklace's note at the bottom) on the
  // frame's middle, y 185-844 on screen.
  const OPEN_SHOT = [860, 528, 1.07];
  const WIDE_SHOT = [960, 515, 1];
  const DRIFT = { at: 0.3, before: 0.2 };
  const PUNCH = { k: 0.06, rise: 0.08, settle: 0.8 };
  // camera offsets of the wide framing scaled round the stage point (x, y), which stays where it is on screen
  // (setCamera() scales round (960, 540))
  const zoomAround = (x, y, scale) => ({
    scale, dx: Math.round((x - 960) * (1 - scale)), dy: Math.round((y - 540) * (1 - scale)),
  });

  // ---------- pacing, in seconds, unhurried so that every state reads in a room
  // The first run: instance A's light is born at LIGHT_AT and its head leaves the thread's start RUN.leave seconds
  // after c[0]; it takes RUN.travel seconds from one node to the next and stays RUN.stay seconds on each, where the
  // bead of the LLM call drops RUN.llm seconds after it arrives, then the bead of the tool call RUN.tool seconds after
  const LIGHT_AT = 0.4;
  const RUN = { leave: 0.35, travel: 0.4, stay: 0.8, llm: 0.15, tool: 0.6 };
  // The crash as the voice says "tombe" (CRASH.word, spokenAt() in shared.js: seconds into the clip of c[1], and the
  // clip's duration then), while step 4's LLM call runs: the thread snaps CRASH.gap px along it before the node, a
  // gap CRASH.width px wide, far enough for the motes round B's head, which waits there, to keep clear of the node
  const CRASH = { word: { at: 0.6, dur: 3.744 }, gap: 140, width: 44 };
  // CONTEXTE CONSERVÉ, KEPT.w px wide, slams in as the voice says "contexte" (KEPT.word, as CRASH.word), centered
  // over the six saved beads (on the axis of the second node) at y KEPT.y, halfway between the trough nodes' labels
  // (bottom y 486) and the rings of the beads under it (top y 584), and fades out as instance B is born
  const KEPT = { word: { at: 2.16, dur: 3.744 }, y: 535, w: 320 };
  // The necklace lit as CONTEXTE CONSERVÉ slams in: a light runs along its string from the clasp to its free end in
  // LIT.sweep seconds, lighting the string and each saved bead as it passes (a flare that settles to LIT.hold), and
  // the necklace stays lit until instance B is born
  const LIT = { sweep: 1.0, hold: 0.55 };
  // The replay: instance B's light is born REPLAY.born seconds after c[2]; REPLAY.after seconds later its head races
  // to the break in REPLAY.race seconds, as the voice says "rejoue", and waits there; AUCUN TOKEN GASPILLÉ slams in
  // as the next subtitle says "aucun token" (REPLAY.word, as CRASH.word), UNE SEULE FOIS REPLAY.once seconds later,
  // then the thread mends REPLAY.mend seconds after that and the head runs on into the last node, where it stays
  // REPLAY.lastStay seconds
  const REPLAY = {
    born: 0.1, after: 0.4, race: 3.2, word: { at: 1.8, dur: 3.551 }, once: 0.4, mend: 0.25, lastStay: 0.7,
  };
  // How long a mote of context takes to fly back from its bead to the head on the replay
  const MOTE_RETURN = 0.4;
  // The status of an app light while its instance runs the agent
  const RUNNING_STATUS = "EXÉCUTE L'AGENT";

  // ---------- effects
  // How far along the thread the head is at t: from `start` px, it eases to each stop [at, len, d, f = ease] in turn
  const along = (t, start, stops) => stops.reduce((len, [at, to, d, f = ease]) => lerp(len, to, P(t, at, d, f)), start);
  // The scatter of mote i at the crash, u from 0 to 1, from its angle round the head: it bursts out, falls and fades.
  // Returns [dx, dy] from the head.
  const scatter = (i, angle, u) => {
    const dist = LIGHT.moteR + 150 * (0.5 + 0.5 * hash(i + 41)) * easeOut(u);
    return [Math.cos(angle) * dist, Math.sin(angle) * dist + 360 * u * u];
  };
  // The necklace's lit string, over its own: a violet glow under a UV to violet line, fading out at its free end as the
  // string does; draw() runs them from the clasp. Ids carry a count: chapter 2 builds this scene again on its page.
  let litCount = 0;
  const makeLitString = (svg, neck) => {
    litCount += 1;
    const gradientId = `fil-lit-${litCount}`, blurId = `fil-lit-blur-${litCount}`;
    svg.querySelector('defs').insertAdjacentHTML('beforeend',
      `<linearGradient id="${gradientId}" gradientUnits="userSpaceOnUse" x1="${neck.x0}" y1="0" x2="${neck.x1}" y2="0">`
      + `<stop offset="0" stop-color="${C.violet}"/><stop offset=".5" stop-color="${C.uv}"/>`
      + `<stop offset=".9" stop-color="${C.violet}"/><stop offset="1" stop-color="${C.violet}" stop-opacity="0"/>`
      + `</linearGradient><filter id="${blurId}" filterUnits="userSpaceOnUse" x="0" y="0" width="1920" `
      + 'height="1080"><feGaussianBlur stdDeviation="6"/></filter>');
    const d = neck.string.getAttribute('d');
    const glow = path(svg, d, `url(#${gradientId})`, 12, false);
    glow.setAttribute('filter', `url(#${blurId})`);
    const line = path(svg, d, `url(#${gradientId})`, 3, false);
    return { glow, line };
  };
  // the angle of mote i of n round the head at ambient time g, as in moteOrbit()
  const moteAngle = (i, n, g) => g * 1.5 + i * 2 * Math.PI / n;
  // Right-aligns a light counter's label, value and note in its box: the refund mirrors the bill. Each sits `ink` px
  // past the box's right edge, so that its last letter's ink, not its trailing letter spacing and side bearing, ends
  // on the edge (measured on REMBOURSEMENT, "€" and UNE SEULE FOIS)
  const alignRight = counter => {
    [[counter.firstElementChild, 4], [counter.value, 3], [counter.note, 5]].forEach(([e, ink]) => {
      e.style.left = 'auto';
      e.style.right = -ink + 'px';
      e.style.textAlign = 'right';
      e.style.transformOrigin = '100% 50%';
    });
  };

  // The context kept in the events: from keptAt, as CONTEXTE CONSERVÉ slams in, the clasp flares and a light runs
  // along the necklace's string, which lights up behind it; each of the six saved beads flares violet as the light
  // passes it, the EVENT HISTORY label brightens as it reaches the middle, and the necklace stays lit, while the dead
  // thread above stays dark, until it fades back as instance B is born (bornAt). Everything at rest outside that
  // window, so chapter 2's first frame draws as this scene's last one.
  const placeContextKept = (s, t, keptAt, bornAt) => {
    const { neck, lit } = s;
    const fade = 1 - P(t, bornAt - 0.1, 0.4);
    // a flare as the light passes, which settles to LIT.hold
    const flareAt = at => P(t, at, 0.1, linear) * lerp(1, LIT.hold, P(t, at + 0.1, 0.6)) * fade;
    // when the light reaches the string's point at x
    const passAt = x => keptAt + LIT.sweep * (x - neck.x0) / (neck.x1 - neck.x0);
    const sweep = P(t, keptAt, LIT.sweep, linear);
    draw(lit.glow, sweep, 0.8 * fade);
    draw(lit.line, sweep, fade);
    const [sx, sy] = neck.atX(lerp(neck.x0, neck.x1, sweep));
    place(s.litSpark, sx, sy, 1, P(t, keptAt - 0.05, 0.1, linear) * (1 - P(t, passAt(1500), 0.2, linear)));

    const clasp = flareAt(keptAt - 0.1);
    neck.clasp.style.filter = clasp > 0
      ? `drop-shadow(0 0 ${Math.round(14 + 16 * clasp)}px rgba(${RGB.violet},${(0.55 + 0.4 * clasp).toFixed(3)}))`
      : s.claspFilter;
    // the label: from slate to ink, with a violet glow
    const label = flareAt(passAt(960));
    const ink = [148, 163, 184].map((from, i) => Math.round(lerp(from, [248, 250, 252][i], label)));
    neck.text.style.fill = label > 0 ? `rgb(${ink})` : '';
    neck.text.style.filter = label > 0
      ? `drop-shadow(0 0 ${Math.round(10 * label)}px rgba(${RGB.violet},${(0.9 * label).toFixed(3)}))` : '';

    s.beads.slice(0, 6).forEach((bead, i) => {
      const light = flareAt(passAt(neck.slots[i][0]));
      if (light <= 0) return;
      bead.style.boxShadow = [bead.style.boxShadow, glowShadow(RGB.violet, light, { blur: 30, spread: 6, alpha: 0.85 })]
        .filter(Boolean).join(',');
      bead.ring.style.opacity = Math.max(Number(bead.ring.style.opacity), light);
      bead.ring.style.borderColor = C.violet;
    });
  };

  scene({
    chapter: 1, title: "L'exécution durable avec Temporal",
    // chapter 2 opens on this scene's last frame: no fade-out
    fadeOut: 0,
    subs: [
      // the first run: each step strings its two events onto the necklace; step 4 starts running in the `after`
      // hold, and runs as the crash cuts it off
      {
        text: "Temporal enregistre chaque étape de l'agent comme un <b>événement</b> dans l'<b>Event History</b>.",
        say: "[confident] Temporal enregistre chaque étape de l'agent comme un événement dans l'Event History.",
        after: 0.1,
      },
      // the crash, then the context kept in the events, lit, which holds in the `after` hold
      {
        text: "Si l'agent tombe en pleine exécution, son contexte reste dans ces événements.",
        say: "[serious] Si l'agent tombe en pleine exécution, son contexte reste dans ces événements.",
        after: 0.2,
      },
      // instance B's replay: its head races to the break and waits there
      {
        text: "Une autre instance les rejoue pour se remettre à niveau, puis poursuit le traitement.",
        say: "[confident] Une autre instance les rejoue pour se remettre à niveau, puis poursuit le traitement.",
      },
      // AUCUN TOKEN GASPILLÉ on "aucun token", UNE SEULE FOIS, the mend and the last step; TICKET RÉSOLU slams in
      // as the voice ends, and the final composition holds before chapter 2 cuts in
      {
        text: "Le contexte étant sauvegardé, aucun <b>token</b> n'est gaspillé à la reprise.",
        say: "[confident] Le contexte étant sauvegardé, aucun token n'est gaspillé à la reprise.",
        after: 0.9,
      },
    ],
    build(stage, s) {
      const root = s.cam = makeCamera(stage);
      // outside the app: the Event History necklace and its beads
      s.neckSvg = svgLayer(root);
      s.neck = makeNecklace(root, s.neckSvg, FIL.necklace);
      // its label and note centered on their letters, not on their trailing letter spacing (5.4 px, .14em)
      s.neck.text.setAttribute('transform', 'translate(2.7 0)');
      s.neck.note.style.textIndent = '.14em';
      // the context kept: the lit string, the light that runs along it, and the clasp's glow at rest
      s.lit = makeLitString(s.neckSvg, s.neck);
      s.litSpark = makeSpark(root, 16, RGB.violet);
      s.claspFilter = s.neck.clasp.style.filter;
      // the app side, shaken as one at the crash: the thread, the light, the nodes and the context motes
      s.app = E(root, '', '', { opacity: 1 });
      s.svg = svgLayer(s.app);
      s.thread = makeThread(s.svg, waveD(FIL.points));
      s.nodeLen = FIL.nodes.map(([x]) => s.thread.lengthAtX(x));
      s.breakLen = s.nodeLen[3] - CRASH.gap;
      s.light = makeAppLight(s.app);
      s.nodes = TICKET_STEPS.map(step => makeNode(s.app, step.icon, step.action));
      const rgbs = Array.from({ length: TICKET_EVENTS }, (_, i) => isLLMRow(i) ? RGB.uv : RGB.neon);
      s.motes = makeMotes(s.app, rgbs);
      // the beads, above the thread and its labels as they drop
      s.beads = Array.from({ length: TICKET_EVENTS },
        (_, i) => makeBead(root, TICKET_STEPS[Math.floor(i / 2)].icon, isLLMRow(i)));
      s.runner = makeSpark(root, 18, RGB.violet);
      // the snapped ends of the thread, glowing red while instance A lies dead
      s.embers = [makeSpark(root, 10, RGB.red), makeSpark(root, 10, RGB.red)];
      // the counters under the necklace's ends: the LLM calls billed at the lower left, the customer's refund
      // mirroring it at the lower right
      s.bill = makeLightCounter(root, 'APPELS LLM FACTURÉS', { coins: 4 });
      s.refund = makeLightCounter(root, 'REMBOURSEMENT');
      alignRight(s.refund);
      s.kept = E(root, 'CONTEXTE CONSERVÉ', 'mono', {
        width: KEPT.w + 'px', height: '26px', lineHeight: '26px', textAlign: 'center', fontSize: '22px',
        letterSpacing: '.12em', textIndent: '.12em', color: C.neon, whiteSpace: 'nowrap',
      });
      s.done = E(root, `${ICON('check', 24, C.neon, 2.6)}<span>TICKET RÉSOLU</span>`, 'mono', {
        width: '262px', height: '46px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
        // the left padding balances the trailing letter spacing, so the check and the words center in the frame
        paddingLeft: '2px', fontSize: '20px', letterSpacing: '.12em', color: C.neon, background: C.bg,
        border: `2px solid ${C.neon}`, borderRadius: 'var(--rs)', whiteSpace: 'nowrap',
      });
      // the crash's shards, the birth of instance B, the mended break and the resolved ticket
      s.shards = [...makeShards(root, 10, RGB.violet), ...makeShards(root, 6, RGB.red)];
      s.birthRings = makeRipples(root, 2, RGB.violet);
      s.weldRings = makeRipples(root, 2, RGB.violet);
      s.doneRings = makeRipples(root, 2, RGB.neon);
      // the crash flash covers the whole stage, outside the camera
      s.flash = makeFlash(stage);
    },
    update(t, c, s) {
      const { thread, nodeLen, breakLen } = s;
      // the first run, node k reached at arrive[k]
      const arrive = [0, 1, 2, 3].map(k => c[0] + RUN.leave + RUN.travel + k * (RUN.stay + RUN.travel));
      // the crash and the context kept, then instance B: born at bornAt, its head races from raceAt to the break
      // (raceEnd), passing node k at passB[k]; the notes slam in, the thread mends at mendAt, and the head reaches the
      // last node at lastAt, then the thread's end at endAt
      const crashSub = this.subs[1];
      const crashAt = c[1] + spokenAt(crashSub, CRASH.word.at, CRASH.word.dur);
      const keptAt = c[1] + spokenAt(crashSub, KEPT.word.at, KEPT.word.dur);
      const bornAt = c[2] + REPLAY.born;
      const raceAt = bornAt + REPLAY.after, raceEnd = raceAt + REPLAY.race;
      const passB = nodeLen.slice(0, 3).map(len => raceAt + len / breakLen * REPLAY.race);
      // the light on the necklace reaches bead 2k with the head on node k, bead 2k + 1 halfway to the next node
      const replayAt = [0, 1, 2, 3, 4, 5].map(i => {
        const k = Math.floor(i / 2);
        return i % 2 ? (passB[k] + (passB[k + 1] ?? raceEnd)) / 2 : passB[k];
      });
      const notBilledAt = Math.max(raceEnd + 0.15, c[3] + spokenAt(this.subs[3], REPLAY.word.at, REPLAY.word.dur));
      const onceAt = notBilledAt + REPLAY.once;
      const mendAt = onceAt + REPLAY.mend, lastAt = mendAt + 0.3;
      const lastDone = lastAt + REPLAY.lastStay;
      const endAt = lastDone + RUN.travel, doneAt = endAt + 0.1;
      // when each bead drops: steps 1 to 3 in the first run, step 4 once the thread is mended
      const dropAt = Array.from({ length: TICKET_EVENTS }, (_, i) => {
        const k = Math.floor(i / 2);
        return (k < 3 ? arrive[k] : lastAt) + (isLLMRow(i) ? RUN.llm : RUN.tool);
      });
      const refundAt = dropAt[5] + BEAD_DROP;
      const dead = t >= crashAt, reborn = t >= bornAt;

      // the camera drifts along the thread to the wide framing; the crash punches it toward the break
      const [bx, by] = thread.at(breakLen);
      const punch = P(t, crashAt, PUNCH.rise, linear) * (1 - P(t, crashAt + PUNCH.rise, PUNCH.settle));
      const camera = punch > 0
        ? zoomAround(bx, by, 1 + PUNCH.k * punch)
        : shot(t, OPEN_SHOT, [[DRIFT.at, ...WIDE_SHOT, crashAt - DRIFT.before - DRIFT.at]]);
      setCamera(s.cam, t, this.dur, { ...camera, exit: 1 });
      // the app side shakes hard at the crash; the necklace, outside the app, stays still
      const [ax, ay] = shake(t, crashAt, 20, 0.8);
      s.app.style.transform = ax || ay ? `translate(${ax}px,${ay}px)` : '';
      const glitch = crashGlitch(t, crashAt);

      // the head: instance A's run, frozen on the last node as it dies; then B's race, its wait at the break, and its
      // run through the last node to the thread's end
      const headLen = !reborn
        ? along(t, 0, arrive.map((at, k) => [at - RUN.travel, nodeLen[k], RUN.travel]))
        : along(t, 0, [[raceAt, breakLen, REPLAY.race, linear], [mendAt, nodeLen[3], lastAt - mendAt],
          [lastDone, thread.L, RUN.travel]]);
      const [hx, hy] = thread.at(headLen);
      const gap = CRASH.width * P(t, crashAt, 0.12) * (1 - P(t, mendAt, 0.3));
      setThread(thread, {
        track: P(t, 0.15, 0.9, easeOut), lit: headLen, gapAt: breakLen, gap,
        dark: reborn ? 0 : P(t, crashAt + 0.15, 0.9), red: !reborn && (glitch.red || dead),
      });

      // the app light: A is born at the start, runs, flares red and dies at the crash; B is born at the start
      const statusB = t < raceAt ? 'NOUVELLE INSTANCE' : t < mendAt ? 'REJOUE…' : RUNNING_STATUS;
      if (!reborn) {
        const born = backPop(t, LIGHT_AT, 0.5);
        const dying = P(t, crashAt, 1.0);
        placeAppLight(s.light, hx + glitch.dx, hy, {
          s: born.s * lerp(1, 1.5, dying), o: born.o * (1 - dying), rgb: glitch.red || dead ? RGB.red : RGB.violet,
          name: 'INSTANCE A', status: dead ? 'CRASH' : RUNNING_STATUS,
          statusColor: glitch.red || dead ? C.red : C.slate,
          labelO: P(t, LIGHT_AT + 0.1, 0.3) * (1 - P(t, crashAt + 1.3, 0.4)),
        });
      } else {
        const born = backPop(t, bornAt, 0.5);
        placeAppLight(s.light, hx, hy, {
          s: born.s, o: born.o, name: 'INSTANCE B', status: statusB, statusColor: t < mendAt ? C.violet : C.slate,
          labelO: P(t, bornAt + 0.1, 0.3) * (1 - P(t, doneAt + 0.3, 0.4)),
        });
      }
      const [sx, sy] = FIL.start;
      placeRipples(s.birthRings, t, bornAt, sx, sy, 40, 300, { d: 0.8, step: 0.2 });

      // the nodes: each runs while the head stays on it, then is done; the crash cuts step 4 off (red) and the app's
      // progress goes dark with its light; the replay ticks steps 1 to 3 done again as B's head passes them
      const stateOf = k => {
        if (!reborn) {
          if (k === 3) return dead || glitch.red ? 'crashed' : t >= arrive[3] ? 'running' : 'idle';
          if (t >= crashAt + 0.6) return 'idle';
          return t >= arrive[k] + RUN.stay ? 'done' : t >= arrive[k] ? 'running' : 'idle';
        }
        if (k === 3) return t >= lastDone ? 'done' : t >= lastAt ? 'running' : 'idle';
        return t >= passB[k] ? 'done' : 'idle';
      };
      s.nodes.forEach((node, k) => {
        const [nx, ny] = FIL.nodes[k];
        const pop = backPop(t, 0.2 + 0.1 * k);
        const doneSwell = swell(t, arrive[k] + RUN.stay, 0.12) * swell(t, k < 3 ? passB[k] : lastDone, 0.12);
        const jolt = k === 3 ? swell(t, crashAt, 0.14) : 1;
        setNodeState(node, stateOf(k));
        place(node, nx + (k === 3 ? glitch.dx : 0), ny, pop.s * doneSwell * jolt, pop.o);
      });

      // the context the light carries: a mote per result, joining the head as its bead drops (instance A) or flying
      // back from its bead as the replay reads it (instance B); scattered by the crash, merged into the light once the
      // ticket is resolved
      const n = s.motes.length;
      const crashG = G - t + crashAt;
      const merge = P(t, doneAt, 0.4);
      s.motes.forEach((mote, i) => {
        const [ox, oy] = moteOrbit(hx, hy, i, n, G, LIGHT.moteR * (1 - merge));
        if (!reborn && dead) {
          const u = P(t, crashAt, 1.2, linear);
          const [dx, dy] = scatter(i, moteAngle(i, n, crashG), u);
          place(mote, hx + dx, hy + dy, 1, i < 6 && u < 1 ? (1 - u) ** 1.5 : 0);
        } else if (!reborn) {
          place(mote, ox + glitch.dx, oy, 1, i < 6 ? P(t, dropAt[i], 0.2) : 0);
        } else if (i < 6) {
          // back from its bead, as the replay reads it
          const [fx, fy] = s.neck.slots[i];
          const f = P(t, replayAt[i], MOTE_RETURN);
          place(mote, lerp(fx, ox, f), lerp(fy, oy, f), 1, t >= replayAt[i] ? 1 - merge : 0);
        } else {
          place(mote, ox, oy, 1, P(t, dropAt[i], 0.2) * (1 - merge));
        }
      });

      // the shards of the snap, from the break, and its two ends glowing red until instance B is born
      placeShards(s.shards, t, crashAt, bx, by, { seed: 5 });
      const embers = P(t, crashAt + 0.1, 0.2) * (1 - P(t, bornAt - 0.2, 0.4));
      [-1, 1].forEach((side, i) => {
        const [ex, ey] = thread.at(breakLen + side * CRASH.width / 2);
        place(s.embers[i], ex + ax, ey + ay, 1, embers);
      });
      placeFlash(s.flash, t, crashAt, 0.55);
      // the mend: violet rings close the break, then the head runs on
      placeRipples(s.weldRings, t, mendAt, bx, by, 30, 200, { d: 0.6, step: 0.15 });

      // the necklace and its beads: each drops from its node, the LLM call's from its lower left, the tool call's
      // from its lower right, and freezes on its slot, saved; the replay's light runs along the saved beads, each
      // flaring as it is read. The necklace's note shows under its label, the middle of the composition, as the label
      // fades in.
      placeNecklace(s.neck, t, 0.35);
      place(s.neck.note, ...FIL.note, 1, Number(s.neck.text.style.opacity));
      s.beads.forEach((bead, i) => {
        const [nx, ny] = FIL.nodes[Math.floor(i / 2)];
        const [x, y] = s.neck.slots[i];
        const side = isLLMRow(i) ? -1 : 1;
        placeBead(bead, t, {
          x, y, from: [nx + 31 * side, ny + 31], dropAt: dropAt[i], replayAt: i < 6 ? replayAt[i] : null,
        });
      });
      placeNecklaceRunner(s.runner, s.neck, t, replayAt);
      placeContextKept(s, t, keptAt, bornAt);
      // CONTEXTE CONSERVÉ over the six saved beads, from the crash's aftermath to instance B's birth
      const kept = slam(t, keptAt, 1.4);
      const keptX = (s.neck.slots[0][0] + s.neck.slots[5][0]) / 2;
      place(s.kept, keptX, KEPT.y, kept.s, kept.o * (1 - P(t, bornAt - 0.1, 0.4)));
      s.kept.style.textShadow = glowShadow(RGB.neon, kept.glow, { blur: 18, alpha: 0.9 });

      // the bill: a coin of light per LLM call billed; none falls on the replay, and AUCUN TOKEN GASPILLÉ slams in
      const coinAt = [0, 2, 4, 6].map(i => dropAt[i] + 0.1);
      placeCoins(s.bill, t, coinAt);
      setCounterValue(s.bill, String(coinAt.filter(at => t >= at).length));
      if (t >= notBilledAt) slamNote(s.bill, t, 'AUCUN TOKEN GASPILLÉ', notBilledAt);
      else s.bill.note.style.opacity = 0;
      placeLightCounter(s.bill, FIL.bill.left, FIL.bill.top, P(t, 0.8, 0.4));
      // the refund: 89 € lights up once the payment is saved, and UNE SEULE FOIS slams in after the replay
      const refunded = t >= refundAt;
      setCounterValue(s.refund, `${refunded ? REFUND : 0}\u00a0€`, {
        color: refunded ? C.ink : C.slate, glow: refunded ? 1 - 0.6 * P(t, refundAt, 0.8) : 0,
      });
      s.refund.value.style.transform = `scale(${(swell(t, refundAt, 0.12) * swell(t, onceAt, 0.1)).toFixed(3)})`;
      if (t >= onceAt) slamNote(s.refund, t, 'UNE SEULE FOIS', onceAt);
      else s.refund.note.style.opacity = 0;
      placeLightCounter(s.refund, FIL.refund.right - COUNTER.w, FIL.refund.top, P(t, 0.9, 0.4));

      // TICKET RÉSOLU slams in under the last node, neon rings bursting from it
      const done = slam(t, doneAt, 2.2);
      place(s.done, FIL.done.x, FIL.done.y, done.s, done.o);
      s.done.style.boxShadow = glowShadow(RGB.neon, done.glow, { blur: 30, alpha: 0.7 });
      placeRipples(s.doneRings, t, doneAt + 0.2, FIL.done.x, FIL.done.y, 120, 480, { d: 0.8, step: 0.15 });
    }
  });
}
