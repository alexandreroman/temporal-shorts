// ===================== 3. UNE VALIDATION HUMAINE
// The thread of a new ticket (the theme's shared.js, "le fil de l'exécution"): a refund of 1 200 €, above the
// agent's 500 € threshold. The app light runs the thread through its first two nodes, each dropping its LLM call and
// its tool call as beads onto the Event History necklace, then reaches the Validation node, where the LLM's decision
// to refund drops a bead and the thread stops on "attend": the node pauses, breathing violet, EN ATTENTE slams in
// under its label, and the app light dims to a sleeping glow, AUCUN CALCUL PENDANT L'ATTENTE: no bead forms. On
// "validation" a violet pulse rises along a faint link to the manager (a person glyph, no box), who appears on
// "manager".
// The dramatic beat: the days fly on the sky above. A day counter over the paused node races from J, 09:30, to J+3,
// 10:15 while the sun and the moon arc across the sky, which glows faintly each day and darkens a touch each night,
// and the paused node breathes steadily all along. On J+3, once the moon has left the right of the sky, the manager's
// approval screen comes forward out of the manager (Validation demandée, the request, Refuser and Approuver). On
// "validé" the manager's pointer taps Approuver, which turns neon (Approuvé), and a neon pulse, the Signal, leaves the
// button down to the node, SIGNAL : APPROUVÉ naming it: the node turns done, the Signal drops a violet bead, the app
// light wakes and the thread resumes through Rembourser 1 200 € and Répondre, beads stringing on, until TICKET
// RÉSOLU slams in at its end.
// Camera (one direction): it zooms through from chapter 2, pushes in slowly while the days fly, holds that framing
// to the end and zooms through into the outro.
// The block keeps every name declared in this file local to this scene.
{
  // Each subtitle holds `after` seconds on its beat: the last days flying, then the resolved ticket
  const SUBTITLES = [
    { text: 'Au-delà de 500\u00a0€, l\'agent attend la validation d\'un <b>manager</b>, même des jours.', after: 0.9 },
    { text: 'C\'est validé\u00a0: l\'agent reprend là où il attendait.', after: 0.8 },
  ];

  // ---------- layout, in whole pixels on the stage, built as chapter 1's (FIL in the theme's shared.js), round
  // x 960: the thread and the necklace span x 220-1700 and mirror each other, and the sky holds the middle column
  // (the day counter over the Validation node) between two wings, the sleeping app's note on the left and the
  // manager on the right.
  // - the thread winds across the middle of the frame, from its start through five nodes 270 px apart, crests and
  //   troughs of a wave symmetric about x 960 so each node's label sits clear under it, to its end; each end is
  //   200 px beyond its outer node, as in chapter 1
  // - the necklace hangs below it: its clasp under the thread's start, its string symmetric about x 960, its beads
  //   under their nodes, each step's pair (its LLM call, then its tool call, or the Validation's decision, then the
  //   Signal) BEAD_PAIR px either side of the node, Rembourser's single bead, its payment, right under it
  // Vertical rhythm: the sun's highest point (box top 166), the counter (270-374), the thread from 410 (its crest
  // nodes' tops) to 696 (its trough labels), the necklace from 703 (the clasp's top) to 865 (its note): the
  // composition spans y 166-865; at the wait's end, the sun lower and the approval screen up (from 186), it rests on
  // y 186-865, which the camera's push-in frames round y 515.
  const NODE_GAP = 270;
  const BEAD_PAIR = 68;
  const NODE_X = [-2, -1, 0, 1, 2].map(k => 960 + k * NODE_GAP);
  const CREST = 454, TROUGH = 594, MID = 524;
  const LAYOUT = {
    start: [220, MID],
    nodes: NODE_X.map((x, k) => [x, k % 2 === 0 ? CREST : TROUGH]),
    end: [1700, MID],
    // the string from x0 to x1 (the clasp centered on x 220), its ends at y, its middle `sag` px lower, its label
    // labelDy px under it, clear of the beads at its lowest point; the beads' x, in the order of BEADS: the pairs of
    // nodes 0, 1 and 2, the payment under node 3, the pair of node 4
    necklace: {
      x0: 258, x1: 1662, y: 735, sag: 30, labelDy: 64,
      slots: [0, 1, 2].flatMap(k => [NODE_X[k] - BEAD_PAIR, NODE_X[k] + BEAD_PAIR])
        .concat([NODE_X[3], NODE_X[4] - BEAD_PAIR, NODE_X[4] + BEAD_PAIR]),
    },
    // the necklace's note ("Hors de l'app"), centered under its label, 26 px lower, at the string's lowest point
    note: [960, 735 + 30 + 64 + 26],
    // TICKET RÉSOLU, under the thread's end, as in chapter 1, its right edge within x 1800 in the closer framing
    done: { x: 1640, y: 616 },
  };
  // the Validation node, where the thread waits
  const PAUSED = 2;
  // EN ATTENTE, 38 px high, centered 20 px under the Validation node's label (which completes it), short enough to
  // stay well clear of the thread falling to the trough nodes on either side
  const WAIT_TAG = { y: 595, h: 38, font: 18, label: 'EN ATTENTE' };
  // The sky: the sun and the moon arc across it, on half an ellipse whose ends sit on the thread's middle line; at
  // the wait's end (J+3, 10:15) the sun rests up and left, the manager's mirror
  const SKY = { cx: 960, horizon: MID, rx: 860, ry: 310 };
  // The day counter, centered above the Validation node: the day, rolling up `roll` px to the next one, then the
  // time
  const CLOCK = { x: 960, top: 270, w: 260, dayH: 70, dayFont: 64, roll: 36, gap: 4, timeH: 30, timeFont: 26 };
  // The manager, the right wing, beyond the approval screen and under the sun's arc: the glyph's center and size,
  // and the label's top under it
  const MANAGER = { x: 1406, y: 345, glyph: 76, icon: 64, labelTop: 80 };
  // The manager's approval screen, between the day counter and the manager, over the link the request rose along:
  // its left edge, top, size and padding, its text rows' tops and sizes, and its two buttons, side by side along its
  // bottom (Refuser on the left, Approuver on the right)
  const SCREEN = { left: 1046, top: 186, w: 300, h: 192, pad: 18, radius: 16 };
  const SCREEN_ROWS = [
    { top: 14, h: 30, font: 22, color: C.ink, weight: 600 },
    { top: 48, h: 24, font: 18, color: C.slate },
    { top: 74, h: 26, font: 20, color: C.ink },
    { top: 100, h: 24, font: 18, color: C.violet },
  ];
  const BUTTON = { top: 138, h: 38, gap: 10, font: 18 };
  BUTTON.w = (SCREEN.w - 2 * SCREEN.pad - BUTTON.gap) / 2;
  // the Approuver button's center and bottom edge, on the stage
  const APPROVE_AT = [
    SCREEN.left + SCREEN.pad + BUTTON.w + BUTTON.gap + BUTTON.w / 2, SCREEN.top + BUTTON.top + BUTTON.h / 2,
  ];
  const APPROVE_BOTTOM = APPROVE_AT[1] + BUTTON.h / 2;
  // AUCUN CALCUL PENDANT L'ATTENTE, the left wing: under the sun's arc, clear of the first node
  const SLEEP = { x: 580, y: 369, w: 420 };
  // The request's link from the Validation orb's edge (45 degrees up and right) to the manager glyph's left
  const LINK_FROM = [991, CREST - 31];
  const LINK_TO = [MANAGER.x - MANAGER.glyph / 2 - 8, MANAGER.y];
  // The Signal's path, from the Approuver button's bottom edge down under the screen to the Validation orb's edge
  const signalD = `M ${APPROVE_AT[0]} ${APPROVE_BOTTOM} C ${APPROVE_AT[0]} ${APPROVE_BOTTOM + 50} `
    + `${LINK_FROM[0] + 110} ${LINK_FROM[1] - 30} ${LINK_FROM[0]} ${LINK_FROM[1]}`;
  // SIGNAL : APPROUVÉ, under the Signal's path, above the thread leaving the Validation node
  const SIGNAL_TAG = { x: 1180, y: 450 };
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
  // The days fly with an ease in and out, from 0 to 1, and back from its value to its progress
  const flyEase = p => (1 - Math.cos(Math.PI * p)) / 2;
  const flyEaseInverse = v => Math.acos(1 - 2 * v) / Math.PI;
  // The hour of J+3 the approval screen comes forward at: the moon has crossed past it by then, the sun not yet up
  const SCREEN_HOUR = 2.5;

  // ---------- pacing, in seconds
  // The run: the head leaves the thread's start RUN.lead seconds before c[0], takes RUN.travel seconds from one node
  // to the next and stays RUN.stay seconds on each, where the LLM call's bead drops RUN.llm seconds after it arrives,
  // then the tool call's RUN.tool seconds after. Brisk: the audience knows the thread from chapter 1, and the wait
  // that follows reads longer for it.
  const RUN = { lead: 0.4, travel: 0.4, stay: 0.45, llm: 0.05, tool: 0.3 };
  // The camera pushes in to PUSH round (960, PUSH_Y), the middle of the composition at rest, while the days fly
  const PUSH = 1.03;
  const PUSH_Y = 520;
  // The manager's pointer glides onto Approuver in POINTER.glide seconds, from POINTER.from px down and right of it
  const POINTER = { glide: 0.45, from: [70, 110] };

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
  // A wash over the upper sky, fading out before the thread: `top`, the CSS color at the top of the frame (and above
  // it, where the zoom-through shows past the frame's edge), and `middle`, the color 260 px lower; transparent from
  // y 600, the thread's middle. Its opacity stays under one half, so the layout check does not count it as content.
  const makeWash = (root, top, middle) => E(root, '', '', {
    left: '-240px', top: '-160px', width: '2400px', height: '760px',
    background: `linear-gradient(to bottom, ${top} 160px, ${middle} 420px, transparent 760px)`,
  });
  // The washes' strongest opacity: the day a faint UV glow from the top, the night a touch darker than the starry
  // sky, both light enough for the stars to show through
  const DAY_WASH = 0.4, NIGHT_WASH = 0.4;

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

  // The manager: a person glyph on a soft halo, its label under it; place() centers the glyph
  const makeManager = root => {
    const { glyph, icon, labelTop } = MANAGER;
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
    return m;
  };

  // The manager's approval screen, a compact app panel, dark and rounded (a real product screen: the one box of the
  // chapter): its title, the request in three rows, then the Refuser (outline) and Approuver (primary) buttons.
  // place() centers it; its transform origin is its right edge, by the manager, whom it comes out of.
  const makeScreen = root => {
    const { w, h, pad, radius } = SCREEN;
    const texts = [
      'Validation demandée',
      `${ICON('ticket', 18, C.slate, 2)}<span>Ticket #5127</span>`,
      `Remboursement de ${AMOUNT}`,
      'Au-delà du seuil de 500\u00a0€',
    ];
    const screen = E(root, '', '', {
      width: w + 'px', height: h + 'px', boxSizing: 'border-box', borderRadius: radius + 'px',
      background: WEB_UI.panel, border: `${TILE_BORDER}px solid rgba(${RGB.ink},.16)`, transformOrigin: '100% 50%',
    });
    SCREEN_ROWS.forEach((row, i) => E(screen, texts[i], '', {
      left: pad - TILE_BORDER + 'px', top: row.top - TILE_BORDER + 'px', width: w - 2 * pad + 'px',
      height: row.h + 'px', lineHeight: row.h + 'px', fontSize: row.font + 'px', fontWeight: row.weight || 400,
      color: row.color, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '8px', opacity: 1,
    }));
    const button = (left, html, look) => E(screen, html, '', {
      left: left - TILE_BORDER + 'px', top: BUTTON.top - TILE_BORDER + 'px', width: BUTTON.w + 'px',
      height: BUTTON.h + 'px', boxSizing: 'border-box', borderRadius: 'var(--rs)', fontSize: BUTTON.font + 'px',
      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', whiteSpace: 'nowrap',
      overflow: 'hidden', opacity: 1, ...look,
    });
    screen.refuse = button(pad, 'Refuser', { border: `${TILE_BORDER}px solid ${C.lineLight}`, color: C.ink });
    screen.approve = button(pad + BUTTON.w + BUTTON.gap, '', { fontWeight: 600 });
    return screen;
  };
  // The Approuver button at t, tapped at `at`: pressed in, then, as it turns neon (Approuvé and a check), a small
  // bounce; Refuser dims
  const tapApprove = (screen, t, at) => {
    const approved = t >= at + 0.1;
    setHtml(screen.approve, approved ? `${ICON('check', 20, C.bg, 2.6)}<span>Approuvé</span>` : 'Approuver');
    screen.approve.style.background = approved ? C.neon : C.uv;
    screen.approve.style.color = approved ? C.bg : '#FFFFFF';
    screen.approve.style.boxShadow = glowShadow(RGB.neon, approved ? 1 - P(t, at + 0.1, 0.8) : 0, { blur: 24 });
    const press = win(t, at - 0.1, at + 0.1, 0.1), bounce = win(t, at + 0.1, at + 0.35, 0.12);
    const scale = 1 - 0.07 * press + 0.06 * bounce;
    screen.approve.style.transform = Math.abs(scale - 1) > 1e-4 ? `scale(${scale.toFixed(4)})` : '';
    screen.refuse.style.opacity = 1 - 0.6 * P(t, at + 0.1, 0.3);
  };
  // The manager's pointer: an arrow, white with a dark edge; place() centers its 40 px box, whose top left corner is
  // the arrow's tip, so it is placed POINTER_TIP px down and right of the point it taps
  const POINTER_TIP = 20;
  const makePointer = root => E(root,
    '<svg width="40" height="40" viewBox="0 0 40 40" style="display:block;overflow:visible">'
    + `<path d="M 1 1 L 1 29 L 8 22 L 13 33 L 18 31 L 13 20 L 23 20 Z" fill="${C.ink}" stroke="${C.bg}" `
    + 'stroke-width="2" stroke-linejoin="round"/></svg>',
    '', { width: '40px', height: '40px', filter: `drop-shadow(0 2px 6px rgba(0,0,0,.6))` });
  const managerHalo = rgb => `radial-gradient(circle, rgba(${rgb},.45) 0%, rgba(${rgb},.14) 45%, rgba(${rgb},0) 70%)`;

  scene({
    chapter: 3, title: 'Une validation humaine',
    subs: SUBTITLES,
    build(stage, s) {
      const root = s.cam = makeCamera(stage);
      // the sky, under everything: the day and night washes, then the sun and the moon
      s.day = makeWash(root, `rgba(${RGB.uv},.42)`, `rgba(${RGB.violet},.1)`);
      s.night = makeWash(root, 'rgba(0,0,0,.6)', 'rgba(0,0,0,.3)');
      s.sun = makeSun(root);
      s.moon = makeMoon(root);
      s.clock = makeClock(root);
      // the request's faint link to the manager, and the Signal's path from the Approuver button to the node
      s.linkSvg = svgLayer(root);
      s.link = path(s.linkSvg, linkD(LINK_FROM, LINK_TO), `rgba(${RGB.violet},.55)`, 2, false);
      s.signalPath = path(s.linkSvg, signalD, C.neon, 3, false);
      s.manager = makeManager(root);
      s.screen = makeScreen(root);
      // outside the app: the Event History necklace
      s.neckSvg = svgLayer(root);
      s.neck = makeNecklace(root, s.neckSvg, LAYOUT.necklace);
      // the app: the thread, its light and its nodes
      s.svg = svgLayer(root);
      s.thread = makeThread(s.svg, waveD([LAYOUT.start, ...LAYOUT.nodes, LAYOUT.end]));
      s.nodeLen = LAYOUT.nodes.map(([x]) => s.thread.lengthAtX(x));
      s.light = makeAppLight(root);
      s.nodes = STEPS.map(step => makeNode(root, step.icon, step.action));
      s.waitTag = statusTag(root, { font: WAIT_TAG.font, padX: 14, padY: 0, icon: 22, border: false });
      Object.assign(s.waitTag.style, { height: WAIT_TAG.h + 'px', boxSizing: 'border-box', gap: '12px' });
      s.sleep = E(root, "AUCUN CALCUL PENDANT L'ATTENTE", 'mono', {
        width: SLEEP.w + 'px', height: '22px', lineHeight: '22px', textAlign: 'center', fontSize: '16px',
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
      s.pointer = makePointer(root);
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
      // c[1]: the manager taps Approuver on "validé", the Signal runs down to the node and lands on it (landAt), the
      // light wakes and the head leaves on "reprend" (resumeAt), runs through the last two nodes to the thread's end,
      // and TICKET RÉSOLU slams in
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
      const hours = WAIT_HOURS * P(t, ffAt, ffEnd - ffAt, flyEase);
      // the approval screen comes forward on J+3 at SCREEN_HOUR, the right of the sky clear of the sun and the moon
      const screenAt = ffAt + (ffEnd - ffAt) * flyEaseInverse((3 * 24 + SCREEN_HOUR - START) / WAIT_HOURS);
      const { day, roll, hourOfDay } = clockAt(hours);

      // the camera: the zoom-through, then a slow push-in while the days fly, held to the end
      setCamera(s.cam, t, this.dur, shot(t, [960, 515, 1], [[ffAt, 960, PUSH_Y, PUSH, ffEnd - ffAt]]));

      // the sky: the day wash while the sun is up, the night's dark while it is down, the sun and the moon on their arc
      const sunA = sunAngle(hourOfDay), moonA = moonAngle(hourOfDay);
      const daylight = clamp((Math.sin(sunA) + 0.2) / 0.5);
      const skyIn = P(t, 0, 0.6);
      s.day.style.opacity = (DAY_WASH * daylight * skyIn).toFixed(3);
      s.night.style.opacity = (NIGHT_WASH * (1 - daylight) * skyIn).toFixed(3);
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
      place(s.sleep, SLEEP.x, SLEEP.y, 1, P(t, sleepAt + 0.2, 0.4) * (1 - P(t, signalAt, 0.3)));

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

      // the wait: EN ATTENTE slams in under the Validation node, its hourglass turning over each day;
      // the Signal knocks it out as it lands
      const [px, py] = LAYOUT.nodes[PAUSED];
      setStatus(s.waitTag, WAIT_TAG.label, 'waiting');
      const waiting = slam(t, waitAt, 1.5);
      const knocked = P(t, landAt - 0.05, 0.2);
      place(s.waitTag, px, WAIT_TAG.y, waiting.s * (1 - 0.3 * knocked), waiting.o * (1 - knocked));
      s.waitTag.style.boxShadow = glowShadow(RGB.violet, Math.max(waiting.glow, 0.45) * (1 - knocked),
        { blur: 24, alpha: 0.8 });
      const hourglass = s.waitTag.querySelector('svg');
      if (hourglass) hourglass.style.transform = `rotate(${180 * (day + roll)}deg)`;
      placeRipples(s.waitRings, t, waitAt, px, py, 100, 300, { d: 0.7, step: 0.18 });

      // the request: a violet pulse rises along the link and draws it; the manager appears with violet ripples. The
      // link fades out as the approval screen comes forward over it.
      draw(s.link, P(t, askAt, askedAt - askAt, linear), 1 - P(t, screenAt, 0.3));
      sparkOnPath(s.requestSpark, s.link, P(t, askAt, askedAt - askAt, linear));
      const managerIn = backPop(t, askedAt - 0.1);
      place(s.manager, MANAGER.x, MANAGER.y, managerIn.s, managerIn.o);
      placeRipples(s.askRings, t, askedAt, MANAGER.x, MANAGER.y, 80, 260, { d: 0.7, step: 0.15 });

      // the approval screen comes out of the manager once the moon has left that side of the sky, on J+3's last night:
      // it grows from its right edge with no overshoot, which would reach the day counter
      const screenIn = P(t, screenAt, 0.4, easeOut);
      place(s.screen, SCREEN.left + SCREEN.w / 2, SCREEN.top + SCREEN.h / 2, lerp(0.8, 1, screenIn),
        P(t, screenAt, 0.2));
      s.screen.style.boxShadow = glowShadow(RGB.violet, 0.5, { blur: 40, alpha: 0.35 });
      tapApprove(s.screen, t, approveAt);

      // the tap: the manager's pointer glides onto Approuver and presses it on "validé"; it fades out once the
      // Signal is on its way
      const [ax, ay] = APPROVE_AT;
      const glide = P(t, approveAt - POINTER.glide - 0.1, POINTER.glide);
      const press = win(t, approveAt - 0.08, approveAt + 0.08, 0.08);
      place(s.pointer, Math.round(lerp(ax + POINTER.from[0], ax, glide)) + POINTER_TIP,
        Math.round(lerp(ay + POINTER.from[1], ay, glide)) + POINTER_TIP, 1 - 0.12 * press,
        P(t, approveAt - POINTER.glide - 0.2, 0.15) * (1 - P(t, signalAt + 0.4, 0.3)));
      placeRipples(s.approveRings, t, approveAt, ax, ay, 30, 160, { d: 0.5, step: 0.12 });

      // the approval: the manager's glyph and halo turn neon
      const approved = t >= approveAt;
      const haloBg = managerHalo(approved ? RGB.neon : RGB.violet);
      if (s.manager.halo._bg !== haloBg) {
        s.manager.halo.style.background = haloBg;
        s.manager.halo._bg = haloBg;
      }
      s.manager.icon.setAttribute('stroke', approved ? C.neon : C.ink);

      // the Signal: a neon pulse leaves the Approuver button, runs down its path, lighting it, SIGNAL : APPROUVÉ
      // naming it under it, and lands on the Validation node with neon ripples
      const down = P(t, signalAt, landAt - signalAt, easeIn);
      draw(s.signalPath, down, 1 - P(t, landAt + 0.3, 0.5));
      sparkOnPath(s.signalSpark, s.signalPath, down);
      setStatus(s.signalTag, 'SIGNAL\u00a0: APPROUVÉ', 'saved');
      // a label riding the pulse would only read while it is slow: it names the path instead, from the pulse's start
      // until a moment after it lands
      const signalIn = popIn(t, signalAt);
      place(s.signalTag, SIGNAL_TAG.x, SIGNAL_TAG.y, signalIn.s, signalIn.o * (1 - P(t, landAt + 0.5, 0.3)));
      placeRipples(s.landRings, t, landAt, px, py, 100, 420, { d: 0.8, step: 0.12 });

      // the necklace and its beads: each drops from its node, the LLM call's from its lower left, the tool call's
      // from its lower right, as in chapter 1, and freezes on its slot, saved. The Signal's bead drops from where the
      // waiting tag was knocked out, under the node. The necklace's note shows under its label as the label fades in.
      placeNecklace(s.neck, t, 0.25);
      place(s.neck.note, ...LAYOUT.note, 1, Number(s.neck.text.style.opacity));
      s.beads.forEach((bead, i) => {
        const [nx, ny] = LAYOUT.nodes[BEADS[i].node];
        const [x, y] = s.neck.slots[i];
        const side = BEADS[i].kind === 'llm' ? -1 : 1;
        const from = BEADS[i].kind === 'signal' ? [px, WAIT_TAG.y] : [nx + 31 * side, ny + 31];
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
