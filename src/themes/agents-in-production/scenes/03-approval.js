// ===================== 3. UNE VALIDATION HUMAINE
// The thread of a new ticket (the theme's shared.js, "le fil de l'exécution"): a refund of 1 200 €, above the
// agent's 500 € threshold. The app light runs the thread through its first two nodes, each dropping its LLM call and
// its tool call as beads onto the Event History necklace, then reaches the Validation node, where the LLM's decision
// to refund drops a bead and the thread stops on "attend": the node pauses, breathing violet, EN ATTENTE DE
// VALIDATION slams in under it, and the app light dims to a sleeping glow, AUCUN CALCUL PENDANT L'ATTENTE: no bead
// forms. On "validation" a violet pulse rises along a faint link to the manager (a person glyph, no box), who appears
// on "manager".
// The dramatic beat: the days fly on the sky above. A day counter over the paused node races from J, 09:30, to J+3,
// 10:15 while the sun and the moon arc across the sky, which darkens each night and lightens each morning, and the
// paused node breathes steadily all along. On "validé" the manager approves (APPROUVÉ, neon) and a neon pulse, the
// Signal, runs down the link to the node, SIGNAL : APPROUVÉ riding it: the node turns done, the Signal drops a violet
// bead, the app light wakes and the thread resumes through Rembourser 1 200 € and Répondre, beads stringing on, until
// TICKET RÉSOLU slams in at its end.
// Camera (one direction): it zooms through from chapter 2, pushes in slowly while the days fly, holds that framing
// to the end and zooms through into the outro.
// The block keeps every name declared in this file local to this scene.
{
  // Each subtitle holds `after` seconds on its beat: the last days flying, then the resolved ticket
  const SUBTITLES = [
    { text: 'Au-delà de 500\u00a0€, l\'agent attend la validation d\'un <b>manager</b>, même des jours.', after: 0.9 },
    { text: 'C\'est validé\u00a0: l\'agent reprend là où il attendait.', after: 0.8 },
  ];

  // ---------- layout, in whole pixels on the stage: the sky fills the upper part of the frame, the thread winds
  // across its middle, from its start through five nodes (crests and troughs of a wave, so each node's label sits
  // clear under it) to its end, and the necklace hangs at the bottom
  const LAYOUT = {
    start: [150, 540],
    nodes: [[380, 490], [670, 610], [960, 490], [1250, 610], [1540, 490]],
    end: [1740, 560],
    necklace: {
      x0: 600, x1: 1760, y: 768, sag: 30, slots: [670, 798, 926, 1054, 1182, 1310, 1438, 1566, 1694],
    },
    // TICKET RÉSOLU, under the thread's end
    done: { x: 1630, y: 650 },
  };
  // the Validation node, where the thread waits
  const PAUSED = 2;
  // EN ATTENTE DE VALIDATION, 40 px high, centered under the Validation node's label
  const WAIT_TAG = { y: 626, h: 40 };
  // AUCUN CALCUL PENDANT L'ATTENTE: right-aligned up and left of the Validation node, clear of the link rising right
  const SLEEP = { right: 916, y: 420, w: 420 };
  // The sky: the sun and the moon arc across it, on half an ellipse whose ends sit on the horizon line
  const SKY = { cx: 960, horizon: 490, rx: 800, ry: 310 };
  // The day counter, centered above the Validation node: the day, rolling up `roll` px to the next one, then the
  // time
  const CLOCK = { x: 960, top: 262, w: 260, dayH: 70, dayFont: 64, roll: 36, gap: 4, timeH: 30, timeFont: 26 };
  // The manager, up and right of the Validation node: the glyph's center and size, the label's top under it, and
  // APPROUVÉ, left-aligned approvedGap px right of the glyph
  const MANAGER = { x: 1330, y: 340, glyph: 76, icon: 64, labelTop: 86, approvedGap: 18 };
  // The link from the Validation orb's edge (45 degrees up and right) to the manager glyph's left
  const LINK_FROM = [991, 459];
  const LINK_TO = [MANAGER.x - MANAGER.glyph / 2 - 8, MANAGER.y];
  // SIGNAL : APPROUVÉ, up and right of the day counter, above the link: clear of the counter, the glyph and the link
  const SIGNAL_TAG = { x: 1160, y: 236 };
  const linkD = (from, to) => `M ${from[0]} ${from[1]} C ${from[0] + 90} ${from[1] - 80} `
    + `${to[0] - 180} ${to[1]} ${to[0]} ${to[1]}`;

  // ---------- the story
  const AMOUNT = '1\u00a0200\u00a0€';
  const STEPS = [
    TICKET_STEPS[0],
    TICKET_STEPS[1],
    { icon: 'shield', action: 'Validation' },
    { ...TICKET_STEPS[2], action: `Rembourser ${AMOUNT}` },
    TICKET_STEPS[3],
  ];
  // The beads, in their order on the necklace: the node each drops from, its icon and its kind, an LLM call (UV), a
  // tool call (neon) or the manager's Signal (violet). The Validation node drops the LLM's decision to refund as the
  // thread reaches it, then nothing while it waits, then the Signal.
  const BEADS = [
    { node: 0, icon: 'ticket', kind: 'llm' }, { node: 0, icon: 'ticket', kind: 'tool' },
    { node: 1, icon: 'box', kind: 'llm' }, { node: 1, icon: 'box', kind: 'tool' },
    { node: 2, icon: 'coin', kind: 'llm' },
    { node: 2, icon: 'check', kind: 'signal' },
    { node: 3, icon: 'coin', kind: 'tool' },
    { node: 4, icon: 'mail', kind: 'llm' }, { node: 4, icon: 'mail', kind: 'tool' },
  ];
  // The wait: from 09:30 on day J (hour START) to J+3 at 10:15, WAIT_HOURS later
  const START = 9.5;
  const WAIT_HOURS = 3 * 24 + 10.25 - START;
  // the day number rolls up in the last ROLL of each day, so it turns over by midnight
  const ROLL = 0.1;

  // ---------- pacing, in seconds
  // The run: the head leaves the thread's start RUN.lead seconds before c[0], takes RUN.travel seconds from one node
  // to the next and stays RUN.stay seconds on each, where the LLM call's bead drops RUN.llm seconds after it arrives,
  // then the tool call's RUN.tool seconds after. Brisk: the audience knows the thread from chapter 1, and the wait
  // that follows reads longer for it.
  const RUN = { lead: 0.4, travel: 0.4, stay: 0.45, llm: 0.05, tool: 0.3 };
  // The camera pushes in to PUSH round (960, PUSH_Y) while the days fly
  const PUSH = 1.03;
  const PUSH_Y = 506;

  // ---------- helpers
  // How far along the thread the head is at t: from `start` px, it eases to each stop [at, len, d] in turn
  const along = (t, start, stops) => stops.reduce((len, [at, to, d]) => lerp(len, to, P(t, at, d)), start);
  // The clock after `hours` of waiting: its day, the time as hh:mm, the roll of the day number (0 to 1), the hour of
  // the day
  const clockAt = hours => {
    const days = (START + hours) / 24;
    const day = Math.floor(days);
    const hourOfDay = (days - day) * 24;
    const roll = clamp((days - day - (1 - ROLL)) / ROLL);
    // whole minutes, the epsilon keeping 09:30 from reading 09:29 through rounding
    const minutes = Math.floor(hourOfDay * 60 + 1e-6);
    const time = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
    return { day, time, roll, hourOfDay };
  };
  const dayLabel = day => day === 0 ? 'J' : `J+${day}`;
  // Where a body of the sky is at `angle` radians along its arc: 0 rising on the left, π setting on the right
  const skyAt = angle => [SKY.cx - SKY.rx * Math.cos(angle), SKY.horizon - SKY.ry * Math.sin(angle)];
  // The sun rises at 06:00 and sets at 18:00, the moon the other way round; outside [0, π] a body is below the
  // horizon
  const sunAngle = hourOfDay => ((hourOfDay + 18) % 24) / 12 * Math.PI;
  const moonAngle = hourOfDay => ((hourOfDay + 6) % 24) / 12 * Math.PI;
  // A body fades in as it rises and out as it sets
  const bodyOpacity = angle => angle < Math.PI ? clamp(Math.sin(angle) * 4) : 0;

  // ---------- components
  // The sun: a white disc with short rays, glowing
  const makeSun = root => {
    const rays = Array.from({ length: 8 }, (_, i) => {
      const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
      return `M ${(31 * c).toFixed(1)} ${(31 * s).toFixed(1)} L ${(41 * c).toFixed(1)} ${(41 * s).toFixed(1)}`;
    }).join(' ');
    const sun = E(root,
      `<svg width="96" height="96" viewBox="-48 -48 96 96" style="display:block;overflow:visible">`
      + `<circle r="22" fill="${C.ink}"/>`
      + `<path d="${rays}" stroke="${C.ink}" stroke-width="4" stroke-linecap="round" fill="none"/></svg>`,
      '', { width: '96px', height: '96px', filter: `drop-shadow(0 0 16px rgba(${RGB.ink},.75))` });
    // the rays turn inside the SVG: a turning SVG element would measure as its rotated square, wider than the sun
    sun.rays = sun.querySelector('path');
    return sun;
  };
  // The moon: a crescent lit on its left, glowing violet
  const makeMoon = root => E(root,
    '<svg width="60" height="60" viewBox="0 0 60 60" style="display:block">'
    + `<path d="M 30 6 A 24 24 0 1 0 30 54 A 13 24 0 0 1 30 6 Z" fill="${C.ink}"/></svg>`,
    '', { width: '60px', height: '60px', filter: `drop-shadow(0 0 14px rgba(${RGB.violet},.8))` });
  // A wash over the upper sky, fading out toward the thread: background, a CSS color at the top. Its opacity stays
  // under one half, so the layout check does not count it as content.
  const makeWash = (root, color) => E(root, '', '', {
    left: '-240px', top: '-160px', width: '2400px', height: '720px',
    background: `linear-gradient(to bottom, ${color} 0%, ${color} 30%, transparent 100%)`,
  });

  // The day counter: the day number and the next one, stacked, then the time. No clipping window for the roll, which
  // would cut the glow off at its edges: the day slides up and fades out as the next one slides in and fades in.
  const makeClock = root => {
    const { w, dayH, dayFont, gap, timeH, timeFont } = CLOCK;
    const dayLine = `<div style="position:absolute;left:0;top:0;width:100%;height:${dayH}px;line-height:${dayH}px;`
      + `font-size:${dayFont}px"></div>`;
    const clock = E(root,
      dayLine + dayLine
      + `<div class="time" style="position:absolute;left:0;top:${dayH + gap}px;width:100%;height:${timeH}px;`
      + `line-height:${timeH}px;font-size:${timeFont}px;color:${C.slate}"></div>`,
      'mono', {
        width: w + 'px', height: dayH + gap + timeH + 'px', textAlign: 'center', whiteSpace: 'nowrap',
        color: C.ink, textShadow: glowShadow(RGB.violet, 1, { blur: 24, alpha: 0.8 }),
      });
    [clock.today, clock.tomorrow] = clock.children;
    clock.time = clock.querySelector('.time');
    return clock;
  };
  const setClock = (clock, hours) => {
    const { day, time, roll } = clockAt(hours);
    setText(clock.today, dayLabel(day));
    setText(clock.tomorrow, dayLabel(day + 1));
    const r = easeOut(roll);
    clock.today.style.transform = r > 0 ? `translateY(${-Math.round(CLOCK.roll * r)}px)` : '';
    clock.today.style.opacity = 1 - r;
    clock.tomorrow.style.transform = `translateY(${Math.round(CLOCK.roll * (1 - r))}px)`;
    clock.tomorrow.style.opacity = r;
    setText(clock.time, time);
  };

  // The manager: a person glyph on a soft halo, its label under it, and APPROUVÉ right of the glyph once approved;
  // place() centers the glyph
  const makeManager = root => {
    const { glyph, icon, labelTop, approvedGap } = MANAGER;
    const halo = glyph + 90;
    const m = E(root, '', '', { width: glyph + 'px', height: glyph + 'px' });
    m.halo = E(m, '', '', {
      left: (glyph - halo) / 2 + 'px', top: (glyph - halo) / 2 + 'px', width: halo + 'px', height: halo + 'px',
      borderRadius: '50%', opacity: 1,
    });
    m.glyph = E(m, ICON('user', icon, C.ink, 1.6), '', {
      width: glyph + 'px', height: glyph + 'px', display: 'flex', alignItems: 'center', justifyContent: 'center',
      opacity: 1,
    });
    m.icon = m.glyph.querySelector('svg');
    m.label = E(m, 'Manager', '', {
      left: (glyph - 200) / 2 + 'px', top: labelTop + 'px', width: '200px', height: '28px', lineHeight: '28px',
      textAlign: 'center', fontSize: '22px', color: C.ink, whiteSpace: 'nowrap', opacity: 1,
    });
    m.approved = E(m, `${ICON('check', 22, C.neon, 2.6)}<span>APPROUVÉ</span>`, 'mono', {
      left: glyph + approvedGap + 'px', top: (glyph - 28) / 2 + 'px', height: '28px',
      display: 'flex', alignItems: 'center', gap: '8px', fontSize: '22px',
      letterSpacing: '.12em', color: C.neon, whiteSpace: 'nowrap', transformOrigin: '0 50%',
    });
    return m;
  };
  const managerHalo = rgb => `radial-gradient(circle, rgba(${rgb},.45) 0%, rgba(${rgb},.14) 45%, rgba(${rgb},0) 70%)`;

  scene({
    chapter: 3, title: 'Une validation humaine',
    subs: SUBTITLES,
    build(stage, s) {
      const root = s.cam = makeCamera(stage);
      // the sky, under everything: the day and night washes, then the sun and the moon
      s.day = makeWash(root, `rgba(${RGB.uv},.8)`);
      s.night = makeWash(root, 'rgba(0,0,0,.95)');
      s.sun = makeSun(root);
      s.moon = makeMoon(root);
      s.clock = makeClock(root);
      // the link to the manager: its faint track, drawn by the request, and its lit part, drawn down by the Signal
      s.linkSvg = svgLayer(root);
      s.link = path(s.linkSvg, linkD(LINK_FROM, LINK_TO), `rgba(${RGB.violet},.55)`, 2, false);
      const reversed = `M ${LINK_TO[0]} ${LINK_TO[1]} C ${LINK_TO[0] - 180} ${LINK_TO[1]} `
        + `${LINK_FROM[0] + 90} ${LINK_FROM[1] - 80} ${LINK_FROM[0]} ${LINK_FROM[1]}`;
      s.linkLit = path(s.linkSvg, reversed, C.neon, 3, false);
      s.manager = makeManager(root);
      // outside the app: the Event History necklace
      s.neckSvg = svgLayer(root);
      s.neck = makeNecklace(root, s.neckSvg, LAYOUT.necklace);
      // the app: the thread, its light and its nodes
      s.svg = svgLayer(root);
      s.thread = makeThread(s.svg, waveD([LAYOUT.start, ...LAYOUT.nodes, LAYOUT.end]));
      s.nodeLen = LAYOUT.nodes.map(([x]) => s.thread.lengthAtX(x));
      s.light = makeAppLight(root);
      s.nodes = STEPS.map(step => makeNode(root, step.icon, step.action));
      s.waitTag = statusTag(root, { font: 20, padX: 16, padY: 0, icon: 24, border: false });
      Object.assign(s.waitTag.style, { height: WAIT_TAG.h + 'px', boxSizing: 'border-box', gap: '12px' });
      s.sleep = E(root, "AUCUN CALCUL PENDANT L'ATTENTE", 'mono', {
        width: SLEEP.w + 'px', height: '22px', lineHeight: '22px', textAlign: 'right', fontSize: '16px',
        letterSpacing: '.14em', color: C.slate, whiteSpace: 'nowrap',
      });
      // the beads, above the thread and its labels as they drop
      s.beads = BEADS.map(({ icon, kind }) => {
        const bead = makeBead(root, icon, kind !== 'tool');
        if (kind === 'signal') {
          bead.style.background = C.violet;
          bead.rgb = RGB.violet;
        }
        return bead;
      });
      // the request and the Signal on the link, the pill riding the Signal
      s.requestSpark = makeSpark(root, 16, RGB.violet);
      s.signalSpark = makeSpark(root, 18, RGB.neon);
      s.signalTag = statusTag(root, { font: 16, padX: 12, padY: 5, icon: 18, border: false });
      s.signalTag.style.border = `1px solid ${C.neon}`;
      s.done = E(root, `${ICON('check', 24, C.neon, 2.6)}<span>TICKET RÉSOLU</span>`, 'mono', {
        width: '262px', height: '46px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
        fontSize: '20px', letterSpacing: '.12em', color: C.neon, background: C.bg, border: `2px solid ${C.neon}`,
        borderRadius: 'var(--rs)', whiteSpace: 'nowrap',
      });
      s.waitRings = makeRipples(root, 2, RGB.violet);
      s.askRings = makeRipples(root, 2, RGB.violet);
      s.approveRings = makeRipples(root, 2, RGB.neon);
      s.landRings = makeRipples(root, 3, RGB.neon);
      s.doneRings = makeRipples(root, 2, RGB.neon);
    },
    update(t, c, s) {
      const { thread, nodeLen } = s;
      // c[0]: the run reaches the Validation node by "attend" (16 characters per second), the thread stops there
      // (waitAt), the request rises on "validation" and reaches the manager by "manager" (askedAt); the days fly from
      // just after the wait, slow at first, fast by "même des jours", and stop on J+3 a moment before c[1]
      const arrive = [0, 1, 2].map(k => c[0] - RUN.lead + RUN.travel + k * (RUN.stay + RUN.travel));
      const waitAt = arrive[PAUSED] + 0.3;
      const sleepAt = waitAt + 0.4;
      const askAt = c[0] + 2.4, askedAt = c[0] + 3.15;
      const ffAt = waitAt + 0.4, ffEnd = c[1] - 0.35;
      // c[1]: the manager approves on "validé", the Signal runs down the link and lands on the node (landAt), the light
      // wakes and the head leaves on "reprend" (resumeAt), runs through the last two nodes to the thread's end, and
      // TICKET RÉSOLU slams in
      const approveAt = c[1] + 0.35;
      const signalAt = approveAt + 0.25, landAt = signalAt + 0.5;
      const resumeAt = landAt + 0.3;
      arrive[3] = resumeAt + RUN.travel;
      arrive[4] = arrive[3] + RUN.stay + RUN.travel;
      const endAt = arrive[4] + RUN.stay + RUN.travel, doneAt = endAt + 0.1;
      // when each bead drops: on its node's LLM or tool beat; the Signal's as it lands
      const dropAt = BEADS.map(({ node, kind }) => {
        if (kind === 'signal') return landAt + 0.05;
        return arrive[node] + (kind === 'llm' ? RUN.llm : RUN.tool);
      });
      const hours = WAIT_HOURS * P(t, ffAt, ffEnd - ffAt, p => (1 - Math.cos(Math.PI * p)) / 2);
      const { day, roll, hourOfDay } = clockAt(hours);

      // the camera: the zoom-through, then a slow push-in while the days fly, held to the end
      setCamera(s.cam, t, this.dur, shot(t, [960, 515, 1], [[ffAt, 960, PUSH_Y, PUSH, ffEnd - ffAt]]));

      // the sky: the day wash while the sun is up, the night's dark while it is down, the sun and the moon on their arc
      const sunA = sunAngle(hourOfDay), moonA = moonAngle(hourOfDay);
      const daylight = clamp((Math.sin(sunA) + 0.2) / 0.5);
      const skyIn = P(t, 0, 0.6);
      s.day.style.opacity = (0.45 * daylight * skyIn).toFixed(3);
      s.night.style.opacity = (0.45 * (1 - daylight) * skyIn).toFixed(3);
      const [sunX, sunY] = skyAt(sunA);
      place(s.sun, Math.round(sunX), Math.round(sunY), 1, bodyOpacity(sunA) * skyIn);
      s.sun.rays.setAttribute('transform', `rotate(${Math.round((G * 12) % 360)})`);
      const [moonX, moonY] = skyAt(moonA);
      place(s.moon, Math.round(moonX), Math.round(moonY), 1, bodyOpacity(moonA) * skyIn);

      // the day counter: it pops in with the wait, rolls through the days, and swells as it stops on J+3
      const clockIn = popIn(t, waitAt + 0.2);
      setClock(s.clock, hours);
      const clockH = CLOCK.dayH + CLOCK.gap + CLOCK.timeH;
      place(s.clock, CLOCK.x, CLOCK.top + clockH / 2, clockIn.s * swell(t, ffEnd, 0.08), clockIn.o);

      // the head: the run to the Validation node, the wait there, then the run from it to the thread's end
      const headLen = along(t, 0, [
        ...arrive.slice(0, 3).map((at, k) => [at - RUN.travel, nodeLen[k], RUN.travel]),
        [resumeAt, nodeLen[3], RUN.travel], [arrive[3] + RUN.stay, nodeLen[4], RUN.travel],
        [arrive[4] + RUN.stay, thread.L, RUN.travel],
      ]);
      const [hx, hy] = thread.at(headLen);
      setThread(thread, { track: P(t, 0.05, 0.6, easeOut), lit: headLen });

      // the app light: born at the thread's start, it runs, sleeps through the wait (dim, breathing slowly) and wakes
      // as the Signal lands
      const born = backPop(t, 0.1, 0.5);
      const sleep = P(t, sleepAt, 0.6) * (1 - P(t, landAt, 0.3));
      const breath = 0.05 * Math.sin(G * 1.3);
      placeAppLight(s.light, hx, hy, {
        s: born.s * lerp(1, 0.8, sleep), o: born.o * lerp(1, 0.28 + breath, sleep), labelO: 0,
      });
      place(s.sleep, SLEEP.right - SLEEP.w / 2, SLEEP.y, 1, P(t, sleepAt + 0.2, 0.4) * (1 - P(t, signalAt, 0.3)));

      // the nodes: each runs while the head stays on it, then is done; the Validation node pauses, breathing, until
      // the Signal lands
      const stateOf = k => {
        if (k === PAUSED) {
          if (t >= landAt) return 'done';
          return t >= waitAt ? 'paused' : t >= arrive[k] ? 'running' : 'idle';
        }
        return t >= arrive[k] + RUN.stay ? 'done' : t >= arrive[k] ? 'running' : 'idle';
      };
      s.nodes.forEach((node, k) => {
        const [nx, ny] = LAYOUT.nodes[k];
        const pop = backPop(t, 0.15 + 0.08 * k);
        const state = stateOf(k);
        const doneSwell = swell(t, k === PAUSED ? landAt : arrive[k] + RUN.stay, 0.12);
        const waitSwell = k === PAUSED ? swell(t, waitAt, 0.1) : 1;
        const breathing = state === 'paused' ? 1 + 0.025 * Math.sin(G * 2.4) : 1;
        setNodeState(node, state);
        place(node, nx, ny, pop.s * doneSwell * waitSwell * breathing, pop.o);
      });

      // the wait: EN ATTENTE DE VALIDATION slams in under the Validation node, its hourglass turning over each day;
      // the Signal knocks it out as it lands
      const [px, py] = LAYOUT.nodes[PAUSED];
      setStatus(s.waitTag, 'EN ATTENTE DE VALIDATION', 'waiting');
      const waiting = slam(t, waitAt, 1.5);
      const knocked = P(t, landAt - 0.05, 0.2);
      place(s.waitTag, px, WAIT_TAG.y, waiting.s * (1 - 0.3 * knocked), waiting.o * (1 - knocked));
      s.waitTag.style.boxShadow = glowShadow(RGB.violet, Math.max(waiting.glow, 0.45) * (1 - knocked),
        { blur: 24, alpha: 0.8 });
      const hourglass = s.waitTag.querySelector('svg');
      if (hourglass) hourglass.style.transform = `rotate(${180 * (day + roll)}deg)`;
      placeRipples(s.waitRings, t, waitAt, px, py, 100, 300, { d: 0.7, step: 0.18 });

      // the request: a violet pulse rises along the link and draws it; the manager appears with violet ripples
      draw(s.link, P(t, askAt, askedAt - askAt, linear));
      sparkOnPath(s.requestSpark, s.link, P(t, askAt, askedAt - askAt, linear));
      const managerIn = backPop(t, askedAt - 0.1);
      place(s.manager, MANAGER.x, MANAGER.y, managerIn.s, managerIn.o);
      placeRipples(s.askRings, t, askedAt, MANAGER.x, MANAGER.y, 80, 260, { d: 0.7, step: 0.15 });

      // the approval: the manager's halo turns neon and APPROUVÉ slams in under the label
      const approved = t >= approveAt;
      const haloBg = managerHalo(approved ? RGB.neon : RGB.violet);
      if (s.manager.halo._bg !== haloBg) {
        s.manager.halo.style.background = haloBg;
        s.manager.halo._bg = haloBg;
      }
      s.manager.icon.setAttribute('stroke', approved ? C.neon : C.ink);
      const approval = slam(t, approveAt, 1.6);
      popScale(s.manager.approved, approval);
      s.manager.approved.style.textShadow = glowShadow(RGB.neon, approval.glow, { blur: 18 });
      placeRipples(s.approveRings, t, approveAt, MANAGER.x, MANAGER.y, 80, 280, { d: 0.6, step: 0.15 });

      // the Signal: a neon pulse runs down the link, lighting it, SIGNAL : APPROUVÉ naming it above, and lands on the
      // Validation node with neon ripples
      const down = P(t, signalAt, landAt - signalAt, easeIn);
      draw(s.linkLit, down, 1 - P(t, landAt + 0.3, 0.5));
      sparkOnPath(s.signalSpark, s.linkLit, down);
      setStatus(s.signalTag, 'SIGNAL\u00a0: APPROUVÉ', 'saved');
      // a label riding the pulse would only read while it is slow, by the manager's glyph: it names the link instead,
      // from the pulse's start until a moment after it lands
      const signalIn = popIn(t, signalAt);
      place(s.signalTag, SIGNAL_TAG.x, SIGNAL_TAG.y, signalIn.s, signalIn.o * (1 - P(t, landAt + 0.5, 0.3)));
      placeRipples(s.landRings, t, landAt, px, py, 100, 420, { d: 0.8, step: 0.12 });

      // the necklace and its beads: each drops from its node and freezes on its slot, saved. The Signal's bead drops
      // from where the waiting tag was knocked out, under the node: from the node itself, it would cross the next one.
      placeNecklace(s.neck, t, 0.25);
      s.beads.forEach((bead, i) => {
        const [nx, ny] = LAYOUT.nodes[BEADS[i].node];
        const [x, y] = s.neck.slots[i];
        const from = BEADS[i].kind === 'signal' ? [px, WAIT_TAG.y] : [nx + 31, ny + 31];
        placeBead(bead, t, { x, y, from, dropAt: dropAt[i] });
      });

      // TICKET RÉSOLU slams in under the thread's end, neon rings bursting from it
      const done = slam(t, doneAt, 2.2);
      place(s.done, LAYOUT.done.x, LAYOUT.done.y, done.s, done.o);
      s.done.style.boxShadow = glowShadow(RGB.neon, done.glow, { blur: 30, alpha: 0.7 });
      placeRipples(s.doneRings, t, doneAt + 0.2, LAYOUT.done.x, LAYOUT.done.y, 120, 480, { d: 0.8, step: 0.15 });
    }
  });
}
