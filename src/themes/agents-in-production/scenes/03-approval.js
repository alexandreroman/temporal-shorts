// ===================== 3. HUMAN APPROVAL
// Human in the loop and the durable timer, on the thread of a new ticket (the theme's shared.js, the thread of
// execution): a refund of €1,200, above the agent's €500 threshold (shown on the approval screen only). The app light
// runs the thread through its first two nodes, each dropping its LLM call and its tool call as beads onto the Event
// History necklace, then reaches the Approval node, the middle of the flat wave, where the LLM's decision to refund
// drops a bead and the thread stops as the first subtitle says the approval can take days: the node pauses,
// breathing violet, AWAITING APPROVAL slams in under its label, and the app light dims to a sleeping glow; a day
// counter pops in on the left wing of the sky, at Day 1, 09:30, and THE AGENT DOESN'T NEED TO BE ACTIVE shows on the
// right wing, its mirror, as the subtitle says nothing is blocked, all through the wait. As the thread stops, the
// request rises from the paused node to the middle of the sky as a violet pulse, where it blooms; the days start to
// fly: the counter races on while the sun and the moon arc across the dome, the sky glowing faintly each day and
// darkening a touch each night.
// As the second subtitle names the durable timer, it shows as a dial round the paused node, which fills over each day
// and keeps counting. The dramatic beat, as it says "restarted", days into the wait: the sleeping light flares red and
// dies and the lit thread goes dark, while the paused node, its tag and the timer carry on; a new light is born at the
// thread's start and races back along it to the paused node as a light reads the necklace back, bead by bead (as in
// chapter 1); CONTEXT PRESERVED slams in over the beads, and the new light falls asleep in turn. Then, at dawn on
// the last day, the approval screen opens where the request bloomed, in the middle of the sky (Approval requested, the
// request, Reject and Approve); the pointer taps Approve, which turns neon (Approved), and a neon pulse, the Signal,
// runs from the button down to the node: the node turns done, the timer and the counter stop, SIGNAL: APPROVED slams
// in under it, the Signal drops a violet bead, the app light wakes and the thread resumes through Refund €1,200 and
// Reply, beads stringing on, until it reaches its end and TICKET RESOLVED slams in under the Approval node. Then the
// head runs on into the outro (FINALE).
// Camera (one direction): it zooms through from chapter 2, pushes in slowly while the days fly, holds that framing,
// then pans right after the head into the outro.
// The block keeps every name declared in this file local to this scene.
{
  // The second subtitle holds `after` seconds, with no subtitle, on the end of the approval, the resumed thread, the
  // resolved ticket and the head's exit into the outro
  const SUBTITLES = [
    { text: 'A <b>human approval</b> can take days: with Temporal, the agent waits for it without blocking anything.' },
    { text: 'Thanks to a <b>durable timer</b>, even restarted days later, the agent keeps its context.', after: 2.9 },
  ];
  // The beats keyed to the subtitles, as fractions of their time on screen (beatAt(), shared.js): in the first, the
  // days start to fly as it says "days" and THE AGENT DOESN'T NEED TO BE ACTIVE shows as it says nothing is blocked;
  // in the second, the timer shows as it names the durable timer and the agent restarts as it says "restarted"
  const BEATS = [
    { days: 0.36, notBlocking: 0.83 },
    { timer: 0.134, restarted: 0.4 },
  ];
  // Seconds after its start when subtitle i reaches the beat `name` (a key of BEATS[i])
  const beatOf = (i, name) => beatAt(SUBTITLES[i], BEATS[i][name]);

  // ---------- layout, in whole pixels on the stage, round x 960, in three interlocking bands, 64 px clear between
  // them where they meet: the sky's counter, screen and label 64 px over the trough nodes, the Approval node's
  // status tag 64 px over the beads under it
  // - the sky, y 160-405: a dome over the middle column, where the sun and the moon arc during the wait, then the
  //   approval screen opens; its two wings, outside the dome, over the thread's outer nodes, mirror each other: the
  //   day counter on the left, THE AGENT DOESN'T NEED TO BE ACTIVE on the right, both as narrow as they can be so
  //   the screen has about the same margin to each, their last lines' baselines on the band's bottom, the screen's
  //   bottom edge
  // - the thread, y 399-675: a flat wave through five nodes 300 px apart, Approval the middle trough, its label and
  //   its status tag hanging in the clear column under it, the crest nodes rising between the sky's items; each end
  //   200 px beyond its outer node, as in chapter 1
  // - the necklace, y 712-870: its clasp under the thread's start, its string symmetric about x 960, its beads under
  //   their nodes, each step's pair (its LLM call, then its tool call, or the Approval's decision, then the Signal)
  //   BEAD_PAIR px either side of the node, the refund's single bead, its payment, right under it; its label and note
  //   under its lowest beads
  // The composition spans y 158-870 (the sun at the top of the dome) and the camera's slow push-in keeps it inside
  // the content frame.
  const NODE_GAP = 300;
  const BEAD_PAIR = 70;
  const NODE_X = [-2, -1, 0, 1, 2].map(k => 960 + k * NODE_GAP);
  // The wave: the crest nodes (Check the order, Refund €1,200) 70 px above the trough nodes, each label 24 px or
  // more clear of the thread
  const CREST = 443, TROUGH = 513, MID = 478;
  const LAYOUT = {
    start: [160, MID],
    nodes: NODE_X.map((x, k) => [x, k % 2 === 0 ? TROUGH : CREST]),
    end: [1760, MID],
    // the string from x0 to x1 (the clasp centered on x 160), its ends at y, its middle `sag` px lower, its label
    // labelDy px under it, 24 px clear of the beads at its lowest point; the beads' x, in the order of BEADS: the
    // pairs of nodes 0, 1 and 2, the payment under node 3, the pair of node 4
    necklace: {
      x0: 198, x1: 1722, y: 744, sag: 24, labelDy: 66,
      slots: [0, 1, 2].flatMap(k => [NODE_X[k] - BEAD_PAIR, NODE_X[k] + BEAD_PAIR])
        .concat([NODE_X[3], NODE_X[4] - BEAD_PAIR, NODE_X[4] + BEAD_PAIR]),
    },
    // the necklace's note (OUTSIDE THE APP), centered under its label, at the bottom of the content frame
    note: [960, 860],
    // TICKET RESOLVED, 46 px high, in the middle column where the Approval node's status tags were, 24 px under its
    // label
    done: { x: 960, y: 662 },
  };
  // the Approval node, where the thread waits
  const PAUSED = 2;
  // The sky band's bottom, 64 px over the Approval node: the counter, the screen and both wings rest on it
  const SKY_BOTTOM = TROUGH - NODE.size / 2 - 64;
  // How far a mono caps line's baseline sits above its line box's bottom, at the wings' sizes, measured in the
  // frames: the time, 26 px in a 30 px line, and the label, 16 px in a 24 px line. Each wing's line box hangs this far
  // under SKY_BOTTOM, so its letters, not its box, rest on the band's bottom, level with the screen's edge.
  const BASELINE_DROP = { time: 7, label: 8 };
  // The Approval node's status tags, 36 px high, centered 24 px under its label: AWAITING APPROVAL, then
  // SIGNAL: APPROVED as the Signal lands, then TICKET RESOLVED
  const WAIT_TAG = { y: 657, h: 36, font: 16, label: 'AWAITING APPROVAL' };
  // The sky: the sun and the moon arc across the dome, half an ellipse whose ends sit on its horizon, inside the two
  // wings; its top 41 px (a sun's rays) under y 165. At the wait's end (Day 4, 09:30) the sun rests up and left in the
  // dome, clear of the screen and of the counter.
  const SKY = { cx: 960, horizon: 396, rx: 420, ry: 190 };
  // The day counter: the day, rolling up `roll` px to the next one, then the time; on the left wing, over the
  // thread's first node, the time's baseline on the sky band's bottom, the mirror of the right wing's label (SLEEP);
  // `w` px wide, as the English "Day 4" at `dayFont` px.
  // The day rolls inside a soft vertical mask reaching `mask` px past the day line on every side, so the glow is never
  // cut by a box: the mask fades out over its top `fade` px and its bottom `fade` px, the bottom fade ending a few px
  // into the time line, which the incoming day rises from under.
  const CLOCK = { w: 200, dayH: 70, dayFont: 64, roll: 36, gap: 4, timeH: 30, timeFont: 26, mask: 36, fade: 24 };
  CLOCK.h = CLOCK.dayH + CLOCK.gap + CLOCK.timeH;
  CLOCK.at = [NODE_X[0], SKY_BOTTOM + BASELINE_DROP.time - CLOCK.h / 2];
  // THE AGENT DOESN'T NEED TO BE ACTIVE (nothing of the agent runs while it waits), the right wing over the thread's
  // last node, on three short lines, about as narrow as the counter, its box padded on the left by the letter
  // spacing each line ends with, so its letters center on the node
  const SLEEP = { x: NODE_X[4], w: 160, lines: 3, lineH: 24 };
  SLEEP.y = SKY_BOTTOM + BASELINE_DROP.label - SLEEP.lines * SLEEP.lineH / 2;
  // The approval screen, centered above the Approval node, resting on the sky band's bottom: its size, padding and
  // corner, its text rows' tops and sizes, and its two buttons, side by side along its bottom (Reject on the left,
  // Approve on the right). Its letters and buttons keep `pad` px from each of its edges: the title's letters start
  // 3 px under the top of their line box, which is `pad` - 3 px under the screen's top.
  const SCREEN = { w: 300, h: 180, pad: 18, radius: 16 };
  SCREEN.left = 960 - SCREEN.w / 2;
  SCREEN.top = SKY_BOTTOM - SCREEN.h;
  const SCREEN_ROWS = [
    { top: 15, h: 28, font: 22, color: C.ink, weight: 600 },
    { top: 45, h: 22, font: 17, color: C.slate },
    { top: 69, h: 24, font: 19, color: C.ink },
    { top: 93, h: 22, font: 17, color: C.violet },
  ];
  const BUTTON = { top: 126, h: 36, gap: 10, font: 18 };
  BUTTON.w = (SCREEN.w - 2 * SCREEN.pad - BUTTON.gap) / 2;
  // the Approve button's center and bottom edge, on the stage
  const APPROVE_AT = [
    SCREEN.left + SCREEN.pad + BUTTON.w + BUTTON.gap + BUTTON.w / 2, SCREEN.top + BUTTON.top + BUTTON.h / 2,
  ];
  const APPROVE_BOTTOM = APPROVE_AT[1] + BUTTON.h / 2;
  // The screen's center, where the request blooms; the request's link, from the top of the Approval orb straight up
  // to it
  const SCREEN_AT = [SCREEN.left + SCREEN.w / 2, SCREEN.top + SCREEN.h / 2];
  const requestD = `M 960 ${TROUGH - NODE.size / 2 - 6} L ${SCREEN_AT[0]} ${SCREEN_AT[1]}`;
  const ORB_EDGE = Math.round(NODE.size / 2 * Math.SQRT1_2);
  // The Signal's path, from the Approve button's bottom edge straight down to the Approval orb's edge (45
  // degrees up and right)
  const SIGNAL_TO = [960 + ORB_EDGE, TROUGH - ORB_EDGE];
  const signalD = `M ${APPROVE_AT[0]} ${APPROVE_BOTTOM} C ${APPROVE_AT[0]} ${APPROVE_BOTTOM + 40} `
    + `${SIGNAL_TO[0] + 14} ${SIGNAL_TO[1] - 30} ${SIGNAL_TO[0]} ${SIGNAL_TO[1]}`;

  // ---------- the story
  // The refund awaiting approval (a tr() key: each language writes amounts its own way)
  const AMOUNT = '€1,200';
  // Each step: its icon and the label of its node, translated (labelOf), the refund's with its amount
  const STEPS = [
    TICKET_STEPS[0],
    TICKET_STEPS[1],
    { icon: 'shield', action: 'Approval' },
    { ...TICKET_STEPS[2], action: 'Refund {amount}' },
    TICKET_STEPS[3],
  ];
  const labelOf = step => tr(step.action, { amount: tr(AMOUNT) });
  // The beads, in their order on the necklace: the node each drops from, its icon and its kind, an LLM call (UV), a
  // tool call (neon) or the approval's Signal (violet). The Approval node drops the LLM's decision to refund as the
  // thread reaches it, then nothing while it waits, then the Signal.
  const BEADS = [
    { node: 0, icon: 'ticket', kind: 'llm' }, { node: 0, icon: 'ticket', kind: 'tool' },
    { node: 1, icon: 'box', kind: 'llm' }, { node: 1, icon: 'box', kind: 'tool' },
    { node: 2, icon: 'coin', kind: 'llm' },
    { node: 2, icon: 'check', kind: 'signal' },
    { node: 3, icon: 'coin', kind: 'tool' },
    { node: 4, icon: 'mail', kind: 'llm' }, { node: 4, icon: 'mail', kind: 'tool' },
  ];
  // The wait: from 09:30 on Day 1 (hour START) to 09:30 on Day 4, WAIT_HOURS later; the approval screen comes forward
  // at dawn on Day 4, as the sun rises on the left of the dome, clear of the screen
  const START = 9.5;
  const WAIT_HOURS = 3 * 24;
  // the day number rolls up in the last ROLL of each day, so it turns over by midnight
  const ROLL = 0.12;
  // Within a roll (0 to 1), the old day leaves over its first ROLL_OUT and the new one arrives over its last ROLL_IN:
  // one after the other, so two days never show at once
  const ROLL_OUT = 0.5, ROLL_IN = 0.5;
  // The days fly with an ease in and out, from 0 to 1
  const flyEase = p => (1 - Math.cos(Math.PI * p)) / 2;

  // ---------- pacing, in seconds
  // The run: the head leaves the thread's start RUN.lead seconds before c[0], takes RUN.travel seconds from one node
  // to the next and stays RUN.stay seconds on each, where the LLM call's bead drops RUN.llm seconds after it arrives,
  // then the tool call's RUN.tool seconds after. Brisk: the audience knows the thread from chapter 1, and the wait
  // that follows reads longer for it. It leaves as the scene starts, so the thread stops early in the first subtitle.
  const RUN = { lead: 0.5, travel: 0.35, stay: 0.4, llm: 0.05, tool: 0.25 };
  // The resumed run through the last two nodes, after the Signal
  const RESUME = { travel: 0.3, stay: 0.3 };
  // The restart, at the beat `restarted`: the sleeping light dies (RESTART.die seconds before it, over RESTART.dieD
  // seconds), a new light is born RESTART.born seconds after the death starts, its head leaves the thread's start
  // RESTART.lead seconds later and races back to the paused node in RESTART.race seconds, reading the necklace back;
  // CONTEXT PRESERVED slams in as it arrives, over the saved beads, centered on y RESTART.keptY: the line of the
  // waiting tag beside it
  const RESTART = { die: 0.5, dieD: 0.6, born: 0.5, lead: 0.2, race: 0.85, keptY: WAIT_TAG.y };
  // The approval: the screen comes forward APPROVAL.screen seconds after CONTEXT PRESERVED, the pointer taps
  // Approve APPROVAL.tap seconds later, the Signal leaves the button APPROVAL.signal seconds after the tap and
  // lands on the node APPROVAL.land seconds later; the light wakes APPROVAL.wake seconds after (TICKET RESOLVED then
  // holds until the head's exit: the second subtitle's `after` sets how long, about 1.1 s in English)
  const APPROVAL = { screen: 0.4, tap: 0.6, signal: 0.25, land: 0.45, wake: 0.25 };
  // The durable timer: a dial round the paused node, `r` px in radius, its arc `width` px wide
  const TIMER = { r: 52, width: 5 };
  // The camera pushes in to PUSH round (960, 515), the middle of the content frame, while the days fly: the
  // composition, y 158-870, stays inside it
  const PUSH = 1.02;
  // The pointer glides onto Approve in POINTER.glide seconds, from POINTER.from px right of it and down, clear of
  // the Approval node
  const POINTER = { glide: 0.45, from: [110, 40] };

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
  // The label of a day of the wait, from 'Day 1': one key per day, as the French counts from day zero (J, J+1...)
  const dayLabel = day => tr(`Day ${day + 1}`);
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
  // y 600, under the thread. Its opacity stays under one half, so the layout check does not count it as content.
  // It reaches 880 px past the frame's right edge, fading out over the last 640 px: the camera's pan into the outro
  // slides a soft edge, not a hard one, across the frame.
  const makeWash = (root, top, middle) => E(root, '', '', {
    left: '-240px', top: '-160px', width: '3040px', height: '760px',
    background: `linear-gradient(to bottom, ${top} 160px, ${middle} 420px, transparent 760px)`,
    maskImage: 'linear-gradient(to right, #000 2400px, transparent 3040px)',
  });
  // The washes' strongest opacity: the day a faint UV glow from the top, the night a touch darker than the starry
  // sky, both light enough for the stars to show through
  const DAY_WASH = 0.4, NIGHT_WASH = 0.4;

  // The day counter: the day number and the next one, stacked inside a soft vertical mask, then the time. The mask
  // box reaches CLOCK.mask px past the day line on every side, so the glow stays whole at rest; its gradient fades
  // the rolling days out at its top and bottom instead of a hard clipping window.
  const makeClock = root => {
    const { w, dayH, dayFont, gap, timeH, timeFont, mask, fade } = CLOCK;
    const dayLine = `<div style="position:absolute;left:${mask}px;top:${mask}px;width:${w}px;height:${dayH}px;`
      + `line-height:${dayH}px;font-size:${dayFont}px"></div>`;
    // the mask's bottom edge: a few px into the time line, so the incoming day is hidden where it crosses the time
    const maskH = mask + dayH + gap + 6;
    const clock = E(root,
      `<div class="days" style="position:absolute;left:${-mask}px;top:${-mask}px;width:${w + 2 * mask}px;`
      + `height:${maskH}px;mask-image:linear-gradient(to bottom, transparent 0, #000 ${fade}px, `
      + `#000 ${maskH - fade}px, transparent ${maskH}px)">${dayLine}${dayLine}</div>`
      + `<div class="time" style="position:absolute;left:0;top:${dayH + gap}px;width:100%;height:${timeH}px;`
      + `line-height:${timeH}px;font-size:${timeFont}px;color:${C.slate}"></div>`,
      'mono', {
        width: w + 'px', height: dayH + gap + timeH + 'px', textAlign: 'center', whiteSpace: 'nowrap',
        color: C.ink, textShadow: glowShadow(RGB.violet, 1, { blur: 24, alpha: 0.8 }),
      });
    [clock.today, clock.tomorrow] = clock.querySelector('.days').children;
    clock.time = clock.querySelector('.time');
    return clock;
  };
  // The roll: the old day slides up and fades out, then the new one rises from below and fades in
  const setClock = (clock, hours) => {
    const { day, time, roll } = clockAt(hours);
    setText(clock.today, dayLabel(day));
    setText(clock.tomorrow, dayLabel(day + 1));
    const out = clamp(roll / ROLL_OUT);
    const into = clamp((roll - (1 - ROLL_IN)) / ROLL_IN);
    const outY = -Math.round(CLOCK.roll * easeOut(out));
    const inY = Math.round(CLOCK.roll * (1 - easeOut(into)));
    clock.today.style.transform = outY ? `translateY(${outY}px)` : '';
    clock.today.style.opacity = 1 - out;
    clock.tomorrow.style.transform = `translateY(${inY}px)`;
    clock.tomorrow.style.opacity = into;
    setText(clock.time, time);
  };

  // The durable timer: a dial round the paused node, a faint track and an arc that fills clockwise from the top, in
  // its own SVG layer over the node
  const makeTimerDial = root => {
    const svg = svgLayer(root);
    const [x, y] = LAYOUT.nodes[PAUSED];
    const { r, width } = TIMER;
    svg.insertAdjacentHTML('beforeend',
      `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="rgba(${RGB.ink},.22)" stroke-width="${width}"/>`
      + `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke-width="${width}" stroke-linecap="round"`
      + ` transform="rotate(-90 ${x} ${y})"/>`);
    svg.style.opacity = 0;
    const [track, arc] = svg.querySelectorAll('circle');
    return { svg, track, arc, length: 2 * Math.PI * r };
  };
  // The timer's arc filled to `fill` (0 to 1), at opacity o, violet, or neon once the Signal has landed
  const setTimerDial = (dial, fill, o, signaled) => {
    const shown = fill * dial.length;
    dial.arc.setAttribute('stroke-dasharray', `${shown.toFixed(2)} ${dial.length.toFixed(2)}`);
    dial.arc.style.opacity = shown > 0.5 ? 1 : 0;
    const rgb = signaled ? RGB.neon : RGB.violet;
    dial.arc.setAttribute('stroke', `rgb(${rgb})`);
    dial.svg.style.opacity = o;
    dial.svg.style.filter = o > 0 ? `drop-shadow(0 0 8px rgba(${rgb},.9))` : '';
  };

  // The approval screen, a compact app panel, dark and rounded, as a real product screen: its title, the request in
  // three rows, then the Reject (outline) and Approve (primary) buttons. place() centers it.
  const makeScreen = root => {
    const { w, h, pad, radius } = SCREEN;
    const texts = [
      tr('Approval requested'),
      `${ICON('ticket', 18, C.slate, 2)}<span>${tr('Ticket #{id}', { id: 5127 })}</span>`,
      tr('Refund of {amount}', { amount: tr(AMOUNT) }),
      tr('Over the €500 threshold'),
    ];
    const screen = E(root, '', '', {
      width: w + 'px', height: h + 'px', boxSizing: 'border-box', borderRadius: radius + 'px',
      background: WEB_UI.panel, border: `${TILE_BORDER}px solid rgba(${RGB.ink},.16)`,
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
    screen.refuse = button(pad, tr('Reject'), { border: `${TILE_BORDER}px solid ${C.lineLight}`, color: C.ink });
    screen.approve = button(pad + BUTTON.w + BUTTON.gap, '', { fontWeight: 600 });
    return screen;
  };
  // The Approve button at t, tapped at `at`: pressed in, then, as it turns neon (Approved and a check), a small
  // bounce; Reject dims
  const tapApprove = (screen, t, at) => {
    const approved = t >= at + 0.1;
    setHtml(screen.approve, approved ? `${ICON('check', 20, C.bg, 2.6)}<span>${tr('Approved')}</span>` : tr('Approve'));
    screen.approve.style.background = approved ? C.neon : C.uv;
    screen.approve.style.color = approved ? C.bg : '#FFFFFF';
    screen.approve.style.boxShadow = glowShadow(RGB.neon, approved ? 1 - P(t, at + 0.1, 0.8) : 0, { blur: 24 });
    const press = win(t, at - 0.1, at + 0.1, 0.1), bounce = win(t, at + 0.1, at + 0.35, 0.12);
    const scale = 1 - 0.07 * press + 0.06 * bounce;
    screen.approve.style.transform = Math.abs(scale - 1) > 1e-4 ? `scale(${scale.toFixed(4)})` : '';
    screen.refuse.style.opacity = 1 - 0.6 * P(t, at + 0.1, 0.3);
  };
  // The pointer: an arrow, white with a dark edge; place() centers its 40 px box, whose top left corner is the arrow's
  // tip, so it is placed POINTER_TIP px down and right of the point it taps
  const POINTER_TIP = 20;
  const makePointer = root => E(root,
    '<svg width="40" height="40" viewBox="0 0 40 40" style="display:block;overflow:visible">'
    + `<path d="M 1 1 L 1 29 L 8 22 L 13 33 L 18 31 L 13 20 L 23 20 Z" fill="${C.ink}" stroke="${C.bg}" `
    + 'stroke-width="2" stroke-linejoin="round"/></svg>',
    '', { width: '40px', height: '40px', filter: `drop-shadow(0 2px 6px rgba(0,0,0,.6))` });

  scene({
    chapter: 3, title: 'Human approval',
    // a shorter lead-in than the default 0.6 s: the zoom-through lands straight on the run
    pre: 0.5,
    // the outro opens on this scene's last frame: the head running on along the thread's continuation (FINALE),
    // with no header and no progress segments
    fadeOut: 0, segsOut: true,
    subs: SUBTITLES,
    build(stage, s) {
      const root = s.cam = makeCamera(stage);
      // the sky, under everything: the day and night washes, then the sun and the moon
      s.day = makeWash(root, `rgba(${RGB.uv},.42)`, `rgba(${RGB.violet},.1)`);
      s.night = makeWash(root, 'rgba(0,0,0,.6)', 'rgba(0,0,0,.3)');
      s.sun = makeSun(root);
      s.moon = makeMoon(root);
      s.clock = makeClock(root);
      // the request's faint link up to the screen's place, and the Signal's path from the Approve button to the node
      s.linkSvg = svgLayer(root);
      s.link = path(s.linkSvg, requestD, `rgba(${RGB.violet},.55)`, 2, false);
      s.signalPath = path(s.linkSvg, signalD, C.neon, 3, false);
      s.screen = makeScreen(root);
      // outside the app: the Event History necklace
      s.neckSvg = svgLayer(root);
      s.neck = makeNecklace(root, s.neckSvg, LAYOUT.necklace);
      // the app: the thread, its light and its nodes
      s.svg = svgLayer(root);
      s.thread = makeThread(s.svg, waveD([LAYOUT.start, ...LAYOUT.nodes, LAYOUT.end]));
      s.nodeLen = LAYOUT.nodes.map(([x]) => s.thread.lengthAtX(x));
      s.light = makeAppLight(root);
      s.nodes = STEPS.map(step => makeNode(root, step.icon, labelOf(step)));
      s.waitTag = statusTag(root, { font: WAIT_TAG.font, padX: 14, padY: 0, icon: 20, border: false });
      Object.assign(s.waitTag.style, { height: WAIT_TAG.h + 'px', boxSizing: 'border-box', gap: '10px' });
      s.timer = makeTimerDial(root);
      s.timerRings = makeRipples(root, 2, RGB.violet);
      s.sleep = E(root, tr("THE AGENT<br>DOESN'T NEED<br>TO BE ACTIVE"), 'mono', {
        width: SLEEP.w + 'px', height: SLEEP.lines * SLEEP.lineH + 'px', lineHeight: SLEEP.lineH + 'px',
        textAlign: 'center', fontSize: '16px', letterSpacing: '.14em', paddingLeft: '.14em', color: C.slate,
        whiteSpace: 'nowrap',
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
      // the request on its link, the Signal on its path, and SIGNAL: APPROVED, neon on black with a neon border
      s.requestSpark = makeSpark(root, 16, RGB.violet);
      s.signalSpark = makeSpark(root, 18, RGB.neon);
      s.signalTag = statusTag(root, { font: WAIT_TAG.font, padX: 14, padY: 0, icon: 20 });
      Object.assign(s.signalTag.style, { height: WAIT_TAG.h + 'px', boxSizing: 'border-box', gap: '10px' });
      // the restart: the old light's death, the new light's birth, the replay's light along the necklace, CONTEXT
      // PRESERVED over the beads
      s.deathRings = makeRipples(root, 2, RGB.red);
      s.birthRings = makeRipples(root, 2, RGB.violet);
      s.runner = makeSpark(root, 18, RGB.violet);
      s.kept = E(root, tr('CONTEXT PRESERVED'), 'mono', {
        width: '320px', height: '26px', lineHeight: '26px', textAlign: 'center', fontSize: '22px',
        letterSpacing: '.12em', color: C.neon, whiteSpace: 'nowrap',
      });
      s.done = E(root, `${ICON('check', 24, C.neon, 2.6)}<span>${tr('TICKET RESOLVED')}</span>`, 'mono', {
        width: '262px', height: '46px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
        fontSize: '20px', letterSpacing: '.12em', color: C.neon, background: C.bg, border: `2px solid ${C.neon}`,
        borderRadius: 'var(--rs)', whiteSpace: 'nowrap',
      });
      s.waitRings = makeRipples(root, 2, RGB.violet);
      s.askRings = makeRipples(root, 2, RGB.violet);
      s.screenRings = makeRipples(root, 2, RGB.violet);
      s.approveRings = makeRipples(root, 2, RGB.neon);
      s.landRings = makeRipples(root, 3, RGB.neon);
      s.doneRings = makeRipples(root, 2, RGB.neon);
      s.pointer = makePointer(root);
      // the thread's continuation, out of the camera, on top: the head leaves the thread's end along it
      s.finaleLayer = E(stage, '', '', { width: '1920px', height: '1080px', opacity: 1 });
      s.finale = makeFinale(s.finaleLayer);
    },
    update(t, c, s) {
      const { thread, nodeLen } = s;
      // c[0]: the run reaches the Approval node, the thread stops there (waitAt), the request rises from it at once
      // (askAt) and blooms where the screen will open (askedAt); the days start to fly at the beat `days` (ffAt), slow
      // at first; THE AGENT DOESN'T NEED TO BE ACTIVE shows at the beat `notBlocking` (sleepLabelAt)
      const arrive = [0, 1, 2].map(k => c[0] - RUN.lead + RUN.travel + k * (RUN.stay + RUN.travel));
      const waitAt = arrive[PAUSED] + 0.3;
      const sleepAt = waitAt + 0.4;
      const askAt = waitAt + 0.2, askedAt = askAt + 0.9;
      const ffAt = Math.max(waitAt + 0.1, c[0] + beatOf(0, 'days'));
      const sleepLabelAt = Math.max(sleepAt + 0.2, c[0] + beatOf(0, 'notBlocking'));
      // c[1]: the timer shows at the beat `timer` (timerAt); the restart at the beat `restarted`: the light dies
      // (dieAt), a new one is born (bornAt) and races back to the paused node (raceAt to raceEnd), CONTEXT PRESERVED
      // slams in (keptAt); then the approval screen comes forward (screenAt) and the pointer taps Approve (approveAt)
      const timerAt = c[1] + beatOf(1, 'timer') - 0.1;
      const dieAt = c[1] + beatOf(1, 'restarted') - RESTART.die;
      const bornAt = dieAt + RESTART.born, raceAt = bornAt + RESTART.lead, raceEnd = raceAt + RESTART.race;
      const keptAt = raceEnd + 0.05;
      const screenAt = keptAt + APPROVAL.screen;
      const approveAt = screenAt + APPROVAL.tap;
      // the Signal runs down to the node and lands on it (landAt), where the days stop flying (ffEnd); the light
      // wakes and the head leaves (resumeAt), runs through the last two nodes to the thread's end, and TICKET RESOLVED
      // slams in under the Approval node; the scene lasts until the head's exit, after its hold
      const signalAt = approveAt + APPROVAL.signal, landAt = signalAt + APPROVAL.land;
      const ffEnd = landAt;
      const resumeAt = landAt + APPROVAL.wake;
      // how long the head stays on each node, which runs meanwhile: the first run's, then the resumed run's (the
      // Approval node's own stay is the wait, until the Signal lands)
      const stay = [RUN.stay, RUN.stay, RUN.stay, RESUME.stay, RESUME.stay];
      arrive[3] = resumeAt + RESUME.travel;
      arrive[4] = arrive[3] + stay[3] + RESUME.travel;
      const endAt = arrive[4] + stay[4] + RESUME.travel, doneAt = endAt + 0.1;
      // when each bead drops: on its node's LLM or tool beat; the Signal's as it lands
      const dropAt = BEADS.map(({ node, kind }) => {
        if (kind === 'signal') return landAt + 0.05;
        return arrive[node] + (kind === 'llm' ? RUN.llm : RUN.tool);
      });
      const hours = WAIT_HOURS * P(t, ffAt, ffEnd - ffAt, flyEase);
      const { day, roll, hourOfDay } = clockAt(hours);

      // the camera: the zoom-through, then a slow push-in while the days fly, held, then the pan right that follows
      // the head's exit into the outro (FINALE), with no zoom-through
      const exitAt = this.dur - FINALE.exit;
      const pan = finalePan(t, exitAt);
      const framing = shot(t, [960, 515, 1], [[ffAt, 960, 515, PUSH, ffEnd - ffAt]]);
      setCamera(s.cam, t, this.dur, { ...framing, dx: framing.dx - pan, exit: 1 });

      // the sky: the day wash while the sun is up, the night's dark while it is down, the sun and the moon on their arc
      const sunA = sunAngle(hourOfDay), moonA = moonAngle(hourOfDay);
      const daylight = clamp((Math.sin(sunA) + 0.2) / 0.5);
      // the washes fade out over the second half of the pan into the outro, as the sky leaves the frame
      const skyIn = P(t, 0, 0.6) * (1 - P(t, exitAt + FINALE.exit / 2, FINALE.exit / 2));
      s.day.style.opacity = (DAY_WASH * daylight * skyIn).toFixed(3);
      s.night.style.opacity = (NIGHT_WASH * (1 - daylight) * skyIn).toFixed(3);
      const [sunX, sunY] = skyAt(sunA);
      place(s.sun, Math.round(sunX), Math.round(sunY), 1, bodyOpacity(sunA) * skyIn);
      s.sun.rays.setAttribute('transform', `rotate(${Math.round((G * 12) % 360)})`);
      const [moonX, moonY] = skyAt(moonA);
      place(s.moon, Math.round(moonX), Math.round(moonY), 1, bodyOpacity(moonA) * skyIn);

      // the day counter: it pops in on the left wing with the wait, rolls through the days and swells as it stops
      setClock(s.clock, hours);
      const clockIn = popIn(t, waitAt + 0.2);
      place(s.clock, ...CLOCK.at, clockIn.s * swell(t, ffEnd, 0.08), clockIn.o);

      // the head: the run to the Approval node and the wait there; once the new light is born, its race back to
      // the node (linear, as it reads the necklace), then the run from the node to the thread's end
      const reborn = t >= bornAt;
      const headLen = reborn
        ? along(t, 0, [
          [raceAt, nodeLen[PAUSED], RESTART.race, linear],
          [resumeAt, nodeLen[3], RESUME.travel], [arrive[3] + stay[3], nodeLen[4], RESUME.travel],
          [arrive[4] + stay[4], thread.L, RESUME.travel],
        ])
        : along(t, 0, arrive.slice(0, 3).map((at, k) => [at - RUN.travel, nodeLen[k], RUN.travel]));
      const [hx, hy] = thread.at(headLen);
      // the lit thread goes dark as the light dies, and lights up again behind the new one
      setThread(thread, { track: P(t, 0.05, 0.6, easeOut), lit: headLen, dark: reborn ? 0 : P(t, dieAt + 0.1, 0.4) });

      // the app light: born at the thread's start, it runs and sleeps through the wait (dim, breathing slowly); on the
      // restart it flares red and dies, a new light is born at the thread's start with violet rings, races back to
      // the node and falls asleep in turn; it wakes as the Signal lands
      const breath = 0.05 * Math.sin(G * 1.3);
      const exiting = t >= exitAt;
      const born = reborn ? backPop(t, bornAt, 0.5) : backPop(t, 0.1, 0.5);
      const sleep = reborn ? P(t, raceEnd + 0.1, 0.5) * (1 - P(t, landAt, 0.3)) : P(t, sleepAt, 0.6);
      const flare = reborn ? 0 : P(t, dieAt, 0.08, linear);
      const dying = reborn ? 0 : P(t, dieAt + 0.1, RESTART.dieD);
      placeAppLight(s.light, hx, hy, {
        s: born.s * lerp(1, 0.8, sleep) * lerp(1, 1.5, dying),
        o: exiting ? 0 : born.o * lerp(lerp(1, 0.28 + breath, sleep), 1, flare) * (1 - dying),
        rgb: flare > 0 ? RGB.red : RGB.violet, labelO: 0,
      });
      placeRipples(s.deathRings, t, dieAt, hx, hy, 60, 280, { d: 0.6, step: 0.15 });
      const [startX, startY] = LAYOUT.start;
      placeRipples(s.birthRings, t, bornAt, startX, startY, 40, 300, { d: 0.8, step: 0.2 });
      place(s.sleep, SLEEP.x, SLEEP.y, 1, P(t, sleepLabelAt, 0.4) * (1 - P(t, signalAt, 0.3)));

      // the nodes: each runs while the head stays on it, then is done; the Approval node pauses, breathing, until
      // the Signal lands
      const stateOf = k => {
        if (k === PAUSED) {
          if (t >= landAt) return 'done';
          return t >= waitAt ? 'paused' : t >= arrive[k] ? 'running' : 'idle';
        }
        return t >= arrive[k] + stay[k] ? 'done' : t >= arrive[k] ? 'running' : 'idle';
      };
      s.nodes.forEach((node, k) => {
        const [nx, ny] = LAYOUT.nodes[k];
        const pop = backPop(t, 0.15 + 0.08 * k);
        const state = stateOf(k);
        const doneSwell = swell(t, k === PAUSED ? landAt : arrive[k] + stay[k], 0.12);
        const waitSwell = k === PAUSED ? swell(t, waitAt, 0.1) : 1;
        const breathing = state === 'paused' ? 1 + 0.025 * Math.sin(G * 2.4) : 1;
        setNodeState(node, state);
        place(node, nx, ny, pop.s * doneSwell * waitSwell * breathing, pop.o);
      });

      // the wait: AWAITING APPROVAL slams in under the Approval node as the decision's bead, falling past it, lands;
      // its hourglass turns over each day; the Signal knocks it out as it lands
      const [px, py] = LAYOUT.nodes[PAUSED];
      setStatus(s.waitTag, tr(WAIT_TAG.label), 'waiting');
      const waiting = slam(t, dropAt[4] + BEAD_DROP, 1.5);
      const knocked = P(t, landAt - 0.05, 0.2);
      place(s.waitTag, px, WAIT_TAG.y, waiting.s * (1 - 0.3 * knocked), waiting.o * (1 - knocked));
      s.waitTag.style.boxShadow = glowShadow(RGB.violet, Math.max(waiting.glow, 0.45) * (1 - knocked),
        { blur: 24, alpha: 0.8 });
      const hourglass = s.waitTag.querySelector('svg');
      if (hourglass) hourglass.style.transform = `rotate(${180 * (day + roll)}deg)`;
      placeRipples(s.waitRings, t, waitAt, px, py, 100, 300, { d: 0.7, step: 0.18 });

      // the durable timer: it shows round the paused node at the beat `timer`, its arc filling over each day as the
      // clock runs, through the restart; it turns neon as the Signal lands and fades out
      const timerIn = popIn(t, timerAt);
      setTimerDial(s.timer, (START + hours) / 24 % 1, timerIn.o * (1 - P(t, landAt + 0.3, 0.4)), t >= landAt);
      placeRipples(s.timerRings, t, timerAt, px, py, 2 * TIMER.r, 2 * TIMER.r + 160, { d: 0.7, step: 0.18 });

      // the request: a violet pulse rises along the link, drawing it, and blooms with violet ripples where the screen
      // will open; the link fades out soon after
      draw(s.link, P(t, askAt, askedAt - askAt, linear), 1 - P(t, askedAt + 0.4, 0.5));
      sparkOnPath(s.requestSpark, s.link, P(t, askAt, askedAt - askAt, linear));
      const [screenX, screenY] = SCREEN_AT;
      placeRipples(s.askRings, t, askedAt, screenX, screenY, 40, 260, { d: 0.7, step: 0.15 });

      // the approval screen opens where the request bloomed at dawn on the last day: it grows there from a third of its
      // size, with violet ripples, and no overshoot
      const screenIn = P(t, screenAt, 0.5, easeOut);
      place(s.screen, screenX, Math.round(screenY + 16 * (1 - screenIn)), lerp(0.35, 1, screenIn), P(t, screenAt, 0.2));
      placeRipples(s.screenRings, t, screenAt, screenX, screenY, 120, 520, { d: 0.8, step: 0.15 });
      s.screen.style.boxShadow = glowShadow(RGB.violet, 0.5, { blur: 40, alpha: 0.35 });
      tapApprove(s.screen, t, approveAt);

      // the tap: the pointer glides onto Approve and presses it APPROVAL.tap seconds after the screen opens; it
      // fades out once the Signal is on its way
      const [ax, ay] = APPROVE_AT;
      const glide = P(t, approveAt - POINTER.glide - 0.1, POINTER.glide);
      const press = win(t, approveAt - 0.08, approveAt + 0.08, 0.08);
      place(s.pointer, Math.round(lerp(ax + POINTER.from[0], ax, glide)) + POINTER_TIP,
        Math.round(lerp(ay + POINTER.from[1], ay, glide)) + POINTER_TIP, 1 - 0.12 * press,
        P(t, approveAt - POINTER.glide - 0.2, 0.15) * (1 - P(t, signalAt + 0.4, 0.3)));
      placeRipples(s.approveRings, t, approveAt, ax, ay, 30, 160, { d: 0.5, step: 0.12 });

      // the Signal: a neon pulse leaves the Approve button, runs down its path, lighting it, and lands on the
      // Approval node with neon ripples; SIGNAL: APPROVED slams in under the node in the waiting tag's place, and
      // fades out as the thread leaves the next node
      const down = P(t, signalAt, landAt - signalAt, easeIn);
      draw(s.signalPath, down, 1 - P(t, landAt + 0.3, 0.5));
      sparkOnPath(s.signalSpark, s.signalPath, down);
      // the 'saved' look, opaque over the waiting tag it knocks out, whose border setStatus() makes transparent
      setStatus(s.signalTag, tr('SIGNAL: APPROVED'), 'saved');
      s.signalTag.style.borderColor = C.neon;
      const signalIn = slam(t, landAt, 1.2);
      place(s.signalTag, px, WAIT_TAG.y, signalIn.s, signalIn.o * (1 - P(t, arrive[3] + stay[3], 0.3)));
      s.signalTag.style.boxShadow = glowShadow(RGB.neon, signalIn.glow, { blur: 24, alpha: 0.7 });
      placeRipples(s.landRings, t, landAt, px, py, 100, 420, { d: 0.8, step: 0.12 });

      // the necklace and its beads: each drops from its node, the LLM call's from its lower left, the tool call's
      // from its lower right, as in chapter 1, and freezes on its slot, saved. The Signal's bead drops from where the
      // waiting tag was knocked out, under the node. The necklace's note shows under its label as the label fades in.
      placeNecklace(s.neck, t, 0.25);
      place(s.neck.note, ...LAYOUT.note, 1, Number(s.neck.text.style.opacity));
      // On the restart, a light runs along the necklace as the new head races back, reading the saved beads: bead 2k
      // as the head passes node k, bead 2k + 1 halfway to the next node, the decision's as it reaches the Approval
      // node; each flares as it is read.
      const pass = [0, 1, 2].map(k => raceAt + RESTART.race * nodeLen[k] / nodeLen[PAUSED]);
      const replayAt = [0, 1, 2, 3, 4].map(i => (i % 2 ? (pass[(i - 1) / 2] + pass[(i + 1) / 2]) / 2 : pass[i / 2]));
      s.beads.forEach((bead, i) => {
        const [nx, ny] = LAYOUT.nodes[BEADS[i].node];
        const [x, y] = s.neck.slots[i];
        const side = BEADS[i].kind === 'llm' ? -1 : 1;
        const from = BEADS[i].kind === 'signal' ? [px, WAIT_TAG.y] : [nx + 31 * side, ny + 31];
        placeBead(bead, t, { x, y, from, dropAt: dropAt[i], replayAt: i < replayAt.length ? replayAt[i] : null });
      });
      placeNecklaceRunner(s.runner, s.neck, t, replayAt);
      // CONTEXT PRESERVED over the saved beads, from the new light's arrival at the node to the Signal
      const kept = slam(t, keptAt, 1.4);
      const keptX = Math.round((s.neck.slots[0][0] + s.neck.slots[4][0]) / 2);
      place(s.kept, keptX, RESTART.keptY, kept.s, kept.o * (1 - P(t, landAt, 0.4)));
      s.kept.style.textShadow = glowShadow(RGB.neon, kept.glow, { blur: 18, alpha: 0.9 });

      // TICKET RESOLVED slams in under the Approval node, the middle of the thread, neon rings bursting from it
      const done = slam(t, doneAt, 2.2);
      place(s.done, LAYOUT.done.x, LAYOUT.done.y, done.s, done.o);
      s.done.style.boxShadow = glowShadow(RGB.neon, done.glow, { blur: 30, alpha: 0.7 });
      placeRipples(s.doneRings, t, doneAt + 0.2, LAYOUT.done.x, LAYOUT.done.y, 120, 480, { d: 0.8, step: 0.15 });

      // the exit (FINALE): once TICKET RESOLVED has held, the head leaves the thread's end and runs on to the right
      // along the thread's continuation, gathering speed, a comet growing out of the thread behind it, while the
      // camera pans right and the chapter slides out to the left, out of the frame by the cut; the sky's washes fade
      // as they leave it. The cut falls as the pan comes to rest, the head at the handoff point; the outro's head runs
      // on from it.
      const exit = P(t, exitAt, FINALE.exit, linear);
      const onward = s.finale.handoff * exit * exit;
      const [shiftX, shiftY] = FINALE.shift;
      s.finaleLayer.style.transform = `translate(${shiftX + FINALE.pan - pan}px,${shiftY}px)`;
      showComet(s.finale.thread, Math.max(0, onward - FINALE.comet), onward);
      const [fx, fy] = s.finale.thread.at(onward);
      placeAppLight(s.finale.light, fx, fy, { o: exiting ? 1 : 0, labelO: 0 });
    }
  });
}
