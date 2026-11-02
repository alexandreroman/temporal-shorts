// ===================== 3. UNE VALIDATION HUMAINE
// Another ticket asks for a refund of 1 200 €, above the agent's 500 € threshold. The Event History saves the
// ticket, the order check and the LLM's decision to refund, then the Workflow pauses: a violet EN ATTENTE DE
// VALIDATION row takes the next slot, a violet spark carries the request to the manager, whose approval card pops
// in, and the WORKER goes idle, its CALCUL meter flat at 0 % under AUCUN CALCUL PENDANT L'ATTENTE.
// The dramatic beat: days fly by. The calendar in the WORKER panel races from J to J+3, its hours spinning, each
// night dimming the stage around it, while the Workflow and the Worker stay untouched. Then the manager taps
// APPROUVER: a neon Signal flies into the history and lands in the waiting slot, "Signal : approuvé par le
// manager", and everything restarts at once: neon ripples, a camera kick, the Worker's gear and meter, then the
// payment and the reply are saved right after the wait, and TICKET RÉSOLU slams into the card's header.
// Camera (one push-in, one pull-back): it zooms through from chapter 2, pushes in slowly while the days fly, kicks
// as the Signal lands and pulls back to the wide framing, where the scene rests and zooms through into the outro.
// The block keeps every name declared in this file local to this scene.
{
  // Each subtitle holds `after` seconds on its beat: the last days flying, then the resolved ticket
  const SUBTITLES = [
    { text: 'Au-delà de 500\u00a0€, l\'agent attend la validation d\'un <b>manager</b>, même des jours.', after: 0.9 },
    { text: 'C\'est validé\u00a0: l\'agent reprend là où il attendait.', after: 0.5 },
  ];

  // ---------- layout grid, in whole pixels on the stage (no shift): the composition spans x 120-1800 and y 190-840,
  // centered on y 515. Two columns 40 px apart, as in chapter 1. On the left (x 120-925): the manager and the
  // approval card (y 190-480), then, 40 px lower, the WORKER panel (y 520-840). On the right (x 965-1800): the
  // TEMPORAL panel (y 190-840), holding the Event History card (x 985-1780, y 260-820). Half-pixel centers put the
  // odd widths on whole pixels.
  // The approval card, against the left column's right edge and level with the TEMPORAL panel's top
  const CARD = { x: 705, y: 335, w: 440, h: 290 };
  // The manager: a 150 px avatar centered in the space left of the card (x 120-485), the avatar and its label
  // (14 px under it, 26 px high) centered on the card's middle line
  const AVATAR = { x: 302, y: 315, size: 150, labelGap: 14 };
  // The WORKER panel; under its 72 px header, 24 px inside its other edges, the calendar (x 144-344) and, 29 px to
  // its right, the CALCUL meter (x 373-901), both 224 px high (y 592-816)
  const WORKER = { x: 522.5, y: 680, w: 805, h: 320 };
  const CALENDAR = { x: 244, y: 704, w: 200, h: 224 };
  const METER = { left: 253, top: 72, w: 528, h: 224 }; // inside the panel
  // the meter's plot, inside the meter: PLOT.w x PLOT.h px from (PLOT.left, PLOT.top), its baseline 4 px above its
  // bottom, a full load PLOT.span px above the baseline
  const PLOT = { left: 20, top: 64, w: 488, h: 136, span: 120 };
  // AUCUN CALCUL PENDANT L'ATTENTE, centered on the plot (32 px high, an even width: on whole pixels)
  const IDLE_TAG = { x: 120 + METER.left + METER.w / 2, y: 520 + METER.top + PLOT.top + PLOT.h / 2, h: 32 };
  // where the Worker's calls leave from: the right end of the meter's plot
  const CALLS_FROM = { x: 860, y: 724 };
  const TEMPORAL = { x: 1382.5, y: 515, w: 835, h: 650 };
  // the Event History card, and where flying cards land on it, 100 px inside its left edge
  const HIST = { ...historyInset(TEMPORAL), cardX: 1085 };
  // Event History rows, 40 px high, every 70 px from 84 px below the card's top; each row's tag centered on it, 28 px
  // from the card's right edge (the 20 px of clear space of chapter 1)
  const ROW = { top: 84, gap: 70, h: 40, tagDy: 7, tagRight: 28 };
  const rowTop = i => ROW.top + i * ROW.gap; // inside the card
  const rowY = i => HIST.y - HIST.h / 2 + rowTop(i) + ROW.h / 2; // stage y of a row's middle
  // the row of the wait, filled by the Signal; the Signal lands on its left part
  const WAIT_ROW = 3;
  const SIGNAL_TO = { x: 1185, y: rowY(WAIT_ROW) };
  // the waiting tag fills the slot of that row, where the row text starts (number column included)
  const WAIT_TAG = { left: 26, h: ROW.h };
  // TICKET RÉSOLU: in the card's header, on the right, as in chapter 1
  const DONE_TOP = 13;
  const DONE_H = 36;
  // the approval button, at the bottom of the card: its center on the stage, where the Signal leaves from
  const BUTTON = { h: 56, x: CARD.x + 3, y: CARD.y + CARD.h / 2 - 24 - 28 };

  // ---------- the story
  const AMOUNT = '1\u00a0200\u00a0€';
  // The rows of this ticket: the ticket, the order check, the LLM's decision, the manager's Signal (in the slot of
  // the wait), then the payment and the reply; LLM and Signal rows in UV
  const ROWS = [
    `Ticket\u00a0: remboursement de ${AMOUNT}`,
    'Commande\u00a0: livrée, éligible',
    `Appel LLM\u00a0: rembourser ${AMOUNT}`,
    'Signal\u00a0: approuvé par le manager',
    `Paiement\u00a0: ${AMOUNT} remboursés`,
    'E-mail\u00a0: réponse envoyée',
  ];
  const UV_ROWS = [2, 3];
  // The wait: from Thursday 14:32 (hour START of day J) to J+3 at 10:15, WAIT_HOURS later
  const START = 14 + 32 / 60;
  const WAIT_HOURS = 3 * 24 + 10.25 - START;
  // the day number rolls up in the last ROLL of each day (from 21:36), so it turns over by midnight
  const ROLL = 0.1;
  const NIGHT_DARK = 0.45; // opacity of the night over the stage at midnight
  // the CALCUL meter scrolls METER_WINDOW seconds of activity across its plot, one sample every 0.1 s
  const METER_WINDOW = 1.6;
  // the camera: it pushes in to PUSH while the days fly, kicks KICK further as the Signal lands, recoiling over
  // KICK_D, and pulls back to 1 over PULL_D
  const PUSH = 1.03;
  const KICK = 0.015;
  const KICK_D = 0.35;
  const PULL_D = 0.7;

  // ---------- helpers
  // A card or pill flies as fly() (src/shared.js) does: it pops in at (x0, y0) at a, travels to (x1, y1) during
  // [b, b + d], and is absorbed where it lands, but within ABSORB_D seconds rather than fly()'s 0.4, so it never
  // rests over the row or the tag it reaches (as in chapter 1)
  const ABSORB_D = 0.2;
  const flyIn = (e, t, a, x0, y0, b, d, x1, y1) => {
    const pop = backPop(t, a), f = P(t, b, d), absorbed = P(t, b + d, ABSORB_D, easeIn);
    place(e, lerp(x0, x1, f), lerp(y0, y1, f), pop.s * (1 - 0.65 * absorbed), pop.o * (1 - absorbed));
  };
  // where a flying element is at progress f along its flight from (x0, y0) to (x1, y1)
  const along = (f, x0, y0, x1, y1) => [lerp(x0, x1, f), lerp(y0, y1, f)];
  // the spark trailing (or carrying) a flight from (x0, y0) at b for d seconds, lag seconds behind it, shown in flight
  const placeTrail = (spark, t, b, d, x0, y0, x1, y1, lag = 0.05) => {
    const f = P(t - lag, b, d);
    const [x, y] = along(f, x0, y0, x1, y1);
    place(spark, x, y, 1, f > 0 && f < 1 ? Math.min(1, (1 - f) * 4) : 0);
  };
  // The Worker's load at scene time tau, 0 to 1: a sample every 0.1 s, linear in between, and 0 while it is idle
  const load = (tau, idle) => {
    if (idle(tau)) return 0;
    const k = Math.floor(tau * 10);
    const sample = n => 0.3 + 0.55 * hash(n + 200);
    return lerp(sample(k), sample(k + 1), tau * 10 - k);
  };
  // The calendar's clock after `hours` of waiting: its day label, the hour, and the roll of the day number (0 to 1)
  const calendarAt = hours => {
    const days = (START + hours) / 24;
    const day = Math.floor(days);
    const hourOfDay = (days - day) * 24;
    const roll = clamp((days - day - (1 - ROLL)) / ROLL);
    // whole minutes, the epsilon keeping 14:32 from reading 14:31 through rounding
    const minutes = Math.floor(hourOfDay * 60 + 1e-6);
    const time = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
    return { day, time, roll, hourOfDay };
  };
  const dayLabel = day => day === 0 ? 'J' : `J+${day}`;

  // ---------- components
  // The manager: a round avatar (person icon, violet ring) and its MANAGER label under it; place() centers the circle
  const makeManager = root => E(root,
    `<div style="width:${AVATAR.size}px;height:${AVATAR.size}px;border-radius:50%;border:2px solid ${C.violet};`
    + 'box-sizing:border-box;background:var(--surface);display:flex;align-items:center;justify-content:center">'
    + `${ICON('user', AVATAR.size / 2, C.ink, 1.6)}</div>`
    + `<div class="lbl" style="position:absolute;left:0;top:${AVATAR.size + AVATAR.labelGap}px;width:100%;`
    + 'line-height:26px;text-align:center;color:var(--ink)">Manager</div>',
    '', { width: AVATAR.size + 'px', height: AVATAR.size + 'px' });

  // The approval card: white, a violet left edge, the request and its amount, then the APPROUVER button, with the
  // ripple of the tap (card.ring) and its label (card.label)
  const makeApprovalCard = root => {
    const card = E(root,
      `<div class="mono" style="font-size:16px;letter-spacing:.12em;color:${C.slateDark}">VALIDATION DEMANDÉE</div>`
      + '<div style="font-size:28px;margin-top:12px;line-height:34px">Remboursement</div>'
      // plain spaces, widened: the font's spaces read too narrow at this size
      + '<div style="font-size:60px;line-height:66px;font-weight:700;letter-spacing:-1px;word-spacing:.12em;'
      + 'white-space:nowrap">'
      + `${AMOUNT.replace(/\u00a0/g, ' ')}</div>`
      + `<div style="font-size:20px;line-height:26px;margin-top:4px;color:${C.slateDark}">`
      + 'Seuil de l\'agent\u00a0: 500\u00a0€</div>'
      + `<div class="btn mono" style="position:absolute;left:28px;right:28px;bottom:24px;height:${BUTTON.h}px;`
      + 'overflow:hidden;border-radius:var(--rs);display:flex;align-items:center;justify-content:center;'
      + `font-size:22px;letter-spacing:.1em">`
      + '<div class="ring" style="position:absolute;left:50%;top:50%;width:120px;height:120px;margin:-60px 0 0 -60px;'
      + `border-radius:50%;background:rgba(${RGB.ink},.55);opacity:0"></div>`
      + '<span class="label" style="position:relative;display:inline-flex;align-items:center;gap:10px"></span>'
      + '</div>',
      'paper', {
        width: CARD.w + 'px', height: CARD.h + 'px', boxSizing: 'border-box', padding: '22px 28px 24px 28px',
        borderLeft: `6px solid ${C.violet}`,
      });
    card.button = card.querySelector('.btn');
    card.ring = card.querySelector('.ring');
    card.label = card.querySelector('.label');
    return card;
  };
  // The tap on APPROUVER at `at`: pressed in, a ripple, then the button turns neon, APPROUVÉ with a check, with a
  // small bounce
  const tapApprove = (card, t, at) => {
    const ripple = P(t, at, 0.5, linear);
    card.ring.style.opacity = t >= at ? 1 - ripple : 0;
    card.ring.style.transform = `scale(${0.2 + 1.6 * ripple})`;
    const approved = t >= at + 0.15;
    setHtml(card.label, approved ? `${ICON('check', 26, C.bg, 2.6)}APPROUVÉ` : 'APPROUVER');
    card.button.style.background = approved ? C.neon : C.uv;
    card.button.style.color = approved ? C.bg : '#FFFFFF';
    const press = win(t, at - 0.1, at + 0.1, 0.1);
    const bounce = win(t, at + 0.15, at + 0.4, 0.15);
    card.button.style.transform = `scale(${1 - 0.06 * press + 0.06 * bounce})`;
  };

  // The calendar: a tile with a violet binding band (two rings), the day number rolling up in its window, and the
  // hour under it
  const DAY_LINE = 92;
  const makeCalendar = root => {
    const ringHole = left => `<i style="position:absolute;left:${left}px;top:16px;width:14px;height:14px;`
      + `border-radius:50%;background:${C.bg}"></i>`;
    const dayLine = `<div class="mono" style="height:${DAY_LINE}px;line-height:${DAY_LINE}px;font-size:76px;`
      + 'letter-spacing:.02em"></div>';
    const cal = E(root,
      `<div class="band" style="position:absolute;left:0;top:0;right:0;height:46px;background:${C.violet}">`
      + ringHole(53) + ringHole(133) + '</div>'
      + `<div style="position:absolute;left:0;right:0;top:62px;height:${DAY_LINE}px;overflow:hidden">`
      + `<div class="days">${dayLine}${dayLine}</div></div>`
      + '<div class="time mono" style="position:absolute;left:0;right:0;top:166px;font-size:26px;line-height:32px;'
      + 'color:var(--slate)"></div>',
      'tile', { width: CALENDAR.w + 'px', height: CALENDAR.h + 'px', overflow: 'hidden' });
    cal.band = cal.querySelector('.band');
    cal.days = cal.querySelector('.days');
    [cal.today, cal.tomorrow] = cal.days.children;
    cal.time = cal.querySelector('.time');
    return cal;
  };
  const setCalendar = (cal, hours) => {
    const { day, time, roll } = calendarAt(hours);
    setText(cal.today, dayLabel(day));
    setText(cal.tomorrow, dayLabel(day + 1));
    cal.days.style.transform = roll > 0 ? `translateY(${-Math.round(DAY_LINE * easeOut(roll))}px)` : '';
    setText(cal.time, time);
  };

  // The WORKER panel, with its CALCUL meter: a card with its label, its readout (meter.readout) and its plot, an
  // SVG of the load as a line over a filled area (meter.line, meter.area)
  const makeWorker = root => {
    const panel = makeAppPanel(root, 'WORKER', WORKER.w, WORKER.h, APP_TEXT_LARGE);
    panel.insertAdjacentHTML('beforeend',
      `<div style="position:absolute;left:${METER.left}px;top:${METER.top}px;width:${METER.w}px;`
      + `height:${METER.h}px;box-sizing:border-box;background:rgba(${RGB.ink},.03);border:1px solid ${C.line};`
      + 'border-radius:var(--r)">'
      + '<div class="lbl" style="position:absolute;left:20px;top:18px;font-size:16px;padding-left:0">Calcul</div>'
      + '<div class="readout mono" style="position:absolute;right:20px;top:12px;font-size:24px;line-height:30px">'
      + '</div>'
      + `<svg width="${PLOT.w}" height="${PLOT.h}" style="position:absolute;left:${PLOT.left}px;top:${PLOT.top}px;`
      + 'display:block;overflow:visible">'
      + `<path class="area" fill="rgba(${RGB.violet},.16)" stroke="none"/>`
      + `<path class="line" fill="none" stroke="${C.violet}" stroke-width="3" stroke-linejoin="round"/></svg></div>`);
    panel.readout = panel.querySelector('.readout');
    panel.line = panel.querySelector('.line');
    panel.area = panel.querySelector('.area');
    return panel;
  };
  // The meter at scene time t: METER_WINDOW seconds of load, the newest on the right, one point every 8 px
  const setMeter = (panel, t, idle) => {
    const baseline = PLOT.h - 4;
    const points = [];
    for (let x = 0; x <= PLOT.w; x += 8) {
      const tau = t - (PLOT.w - x) / PLOT.w * METER_WINDOW;
      points.push(`${x} ${(baseline - PLOT.span * load(tau, idle)).toFixed(1)}`);
    }
    const line = 'M ' + points.join(' L ');
    setD(panel.line, line);
    setD(panel.area, `${line} L ${PLOT.w} ${baseline} L 0 ${baseline} Z`);
    setText(panel.readout, `${Math.round(100 * load(t, idle))}\u00a0%`);
  };

  scene({
    chapter: 3, title: 'Une validation humaine',
    subs: SUBTITLES,
    build(stage, s) {
      const root = s.cam = makeCamera(stage);
      s.temporal = makeTemporalPanel(root, TEMPORAL.w, TEMPORAL.h, {
        ...TEMPORAL_HEADER_LARGE, note: "Hors de l'app",
      });
      s.history = makeHistoryCard(root, ROWS, {
        uvRow: i => UV_ROWS.includes(i), w: HIST.w, h: HIST.h, rowTop, font: 22, rowH: ROW.h,
        tagTop: i => rowTop(i) + ROW.tagDy, tagRight: ROW.tagRight, tag: { border: false },
      });
      addHistoryDone(s.history, 'TICKET RÉSOLU', DONE_TOP, {
        left: 'auto', right: ROW.tagRight + 'px', transformOrigin: 'center', fontSize: '18px',
        padding: '6px 14px 6px 12px', height: DONE_H + 'px', boxSizing: 'border-box',
      });
      // the wait: a violet tag in the slot of the Signal row, its hourglass turning over each day
      s.waitTag = statusTag(s.history, { font: 20, padX: 16, padY: 0, icon: 24, border: false });
      Object.assign(s.waitTag.style, {
        left: WAIT_TAG.left + 'px', top: rowTop(WAIT_ROW) + 'px', height: WAIT_TAG.h + 'px', boxSizing: 'border-box',
        transformOrigin: 'left center', gap: '12px',
      });
      s.worker = makeWorker(root);
      s.idleTag = statusTag(root, { font: 18, padX: 14, padY: 0 });
      Object.assign(s.idleTag.style, { height: IDLE_TAG.h + 'px', boxSizing: 'border-box' });
      s.manager = makeManager(root);
      s.card = makeApprovalCard(root);
      // the flights: the LLM's decision and the two tool calls from the Worker, the request to the manager, the
      // Signal back to the history
      s.llmCard = makeCallCard(root, true, { modelLabel: 'APPEL LLM' });
      s.toolCards = [4, 5].map(() => makeCallCard(root, false, { toolLabel: "APPEL D'OUTIL" }));
      s.toolSparks = s.toolCards.map(() => makeSpark(root, 14, RGB.neon));
      s.requestSpark = makeSpark(root, 18, RGB.violet);
      s.requestRings = makeRipples(root, 2, RGB.violet);
      s.waitRings = makeRipples(root, 2, RGB.violet);
      // solid: the pill leaves the white card and must stay readable over it
      s.signal = tag(root, 'Signal\u00a0: approuvé', 'neon solid');
      s.signalRings = makeRipples(root, 3, RGB.neon);
      s.doneRings = makeRipples(root, 2, RGB.neon);
      // the nights dim everything but the calendar, which sits above them
      s.night = E(root, '', '', { width: '2400px', height: '1400px', background: C.bg });
      s.calendar = makeCalendar(root);
    },
    update(t, c, s) {
      // c[0], each beat on the words that name it (16 characters per second): the LLM decides the refund, the
      // Workflow waits on "attend" (waitAt), the request reaches the manager by "manager" (askedAt), and the days fly
      // from "même des jours" (ffAt) through the subtitle's hold, stopping at J+3 a moment before the approval
      const decidedAt = c[0] + 0.35;
      const waitAt = c[0] + 1.5;
      const askAt = c[0] + 2.5, askedAt = askAt + 0.5;
      const ffAt = c[0] + 3.8, ffEnd = c[1] - 0.35;
      // c[1]: the manager taps APPROUVER on "validé", the approved button holds a moment, the Signal flies and lands
      // (landAt), the Worker resumes on "reprend", the payment and the reply are saved, then TICKET RÉSOLU slams in
      // and holds through the subtitle's hold
      const tapAt = c[1] + 0.35;
      const signalAt = tapAt + 0.4, landAt = signalAt + 0.55;
      const resumeAt = landAt + 0.15;
      const callAt = [landAt + 0.6, landAt + 1.1];
      const saved = [0.15, 0.3, decidedAt, landAt, callAt[0] + 0.4, callAt[1] + 0.4];
      const doneAt = saved[5] + 0.25;
      const idle = tau => tau >= waitAt + 0.1 && tau < resumeAt;
      const hours = WAIT_HOURS * P(t, ffAt, ffEnd - ffAt);

      // the camera: the zoom-through, a slow push-in while the days fly, the kick of the Signal and the pull-back
      const framing = shot(t, [960, 515, 1], [[waitAt + 0.6, 960, 515, PUSH, c[1] - waitAt - 0.6],
        [landAt, 960, 515, 1, PULL_D]]);
      setCamera(s.cam, t, this.dur, { ...framing, scale: framing.scale * (1 + KICK * recoil(t, landAt, KICK_D)) });

      // Temporal and its Event History, outside the app, in place as the scene zooms in
      place(s.temporal, TEMPORAL.x, TEMPORAL.y, 1, P(t, 0, 0.3));
      place(s.history, HIST.x, HIST.y, 1, P(t, 0.05, 0.3));
      s.history.rows.forEach((row, i) => showRow(row, P(t, saved[i] - 0.1, 0.3)));
      s.history.tags.forEach((e, i) => placeStatusTag(e, t, 'SAUVEGARDÉ', 'saved', P(t, saved[i], 0.25), saved[i]));
      // the wait slams into the slot of the Signal row and pulses, its hourglass turning over each day; the Signal
      // knocks it out as it lands
      setStatus(s.waitTag, 'EN ATTENTE DE VALIDATION', 'waiting');
      const waiting = slam(t, waitAt, 1.5);
      const knocked = P(t, landAt - 0.05, 0.2);
      const pulse = 0.85 + 0.15 * Math.sin(G * 4);
      s.waitTag.style.opacity = waiting.o * (1 - knocked) * (t < landAt ? pulse : 1);
      s.waitTag.style.transform = `scale(${(waiting.s * (1 - 0.3 * knocked)).toFixed(3)})`;
      s.waitTag.style.boxShadow = glowShadow(RGB.violet, Math.max(waiting.glow, 0.5) * (1 - knocked),
        { blur: 24, alpha: 0.8 });
      const { day, roll } = calendarAt(hours);
      const hourglass = s.waitTag.querySelector('svg');
      if (hourglass) hourglass.style.transform = `rotate(${180 * (day + roll)}deg)`;
      placeRipples(s.waitRings, t, waitAt + 0.2, s.waitTag.offsetWidth / 2 + HIST.x - HIST.w / 2 + WAIT_TAG.left,
        rowY(WAIT_ROW), 40, 300, { d: 0.6, step: 0.15 });

      // the LLM's decision flies from the Worker to its row; after the Signal, the payment and the reply
      flyIn(s.llmCard, t, decidedAt - 0.4, CALLS_FROM.x, CALLS_FROM.y, decidedAt - 0.35, 0.3, HIST.cardX,
        rowY(2));
      s.toolCards.forEach((e, k) => {
        const at = callAt[k], row = 4 + k;
        flyIn(e, t, at, CALLS_FROM.x, CALLS_FROM.y, at + 0.05, 0.3, HIST.cardX, rowY(row));
        placeTrail(s.toolSparks[k], t, at + 0.05, 0.3, CALLS_FROM.x, CALLS_FROM.y, HIST.cardX, rowY(row));
      });

      // the request: a violet spark from the wait to the manager, whose card pops in with violet ripples
      const waitX = HIST.x - HIST.w / 2 + 160;
      placeTrail(s.requestSpark, t, askAt, askedAt - askAt, waitX, rowY(WAIT_ROW), CARD.x, CARD.y, 0);
      const managerIn = backPop(t, askedAt - 0.1);
      place(s.manager, AVATAR.x, AVATAR.y, managerIn.s, managerIn.o);
      const cardIn = backPop(t, askedAt);
      place(s.card, CARD.x, CARD.y, cardIn.s, cardIn.o);
      placeRipples(s.requestRings, t, askedAt, CARD.x, CARD.y, 200, 640, { d: 0.7, step: 0.15 });
      tapApprove(s.card, t, tapAt);

      // the Signal leaves the button and lands in the slot of the wait: neon ripples, and everything restarts
      flyIn(s.signal, t, signalAt, BUTTON.x, BUTTON.y, signalAt + 0.05, landAt - signalAt - 0.05, SIGNAL_TO.x,
        SIGNAL_TO.y);
      placeRipples(s.signalRings, t, landAt, SIGNAL_TO.x, SIGNAL_TO.y, 40, 420, { d: 0.8, step: 0.12 });
      const impact = t >= landAt ? 1 - P(t, landAt, 0.8, easeOut) : 0;
      s.history.style.boxShadow = glowShadow(RGB.neon, Math.max(impact, slam(t, doneAt, 2.2).glow),
        { blur: 40, alpha: 0.45 });

      // the Worker: it runs the agent, idles through the wait with no compute, and resumes with the Signal
      const workerIn = backPop(t, 0.05);
      place(s.worker, WORKER.x, WORKER.y, workerIn.s, workerIn.o);
      if (idle(t)) setAppStatus(s.worker, 'INACTIF', 'stopped');
      else if (t >= resumeAt && t < resumeAt + 0.45) setAppStatus(s.worker, 'REPREND', 'running');
      else setAppStatus(s.worker, RUNNING_STATUS, 'running');
      const restart = t >= resumeAt ? 1 - P(t, resumeAt, 0.8, easeOut) : 0;
      s.worker.style.boxShadow = glowShadow(RGB.neon, restart, { blur: 40, alpha: 0.5 });
      setMeter(s.worker, t, idle);
      s.worker.readout.style.color = idle(t) ? C.ink : C.violet;
      setStatus(s.idleTag, "AUCUN CALCUL PENDANT L'ATTENTE", 'wait');
      // once the meter's plot is flat
      const idleTagIn = popIn(t, waitAt + 0.1 + METER_WINDOW);
      place(s.idleTag, IDLE_TAG.x, IDLE_TAG.y, idleTagIn.s, idleTagIn.o * (1 - P(t, resumeAt, 0.2)));

      // the calendar races from J to J+3, its hours spinning; each night dims the stage around it. Its band turns
      // neon as the Signal lands.
      const calendarIn = backPop(t, 0.15);
      place(s.calendar, CALENDAR.x, CALENDAR.y, calendarIn.s, calendarIn.o);
      setCalendar(s.calendar, hours);
      s.calendar.band.style.background = t >= landAt ? C.neon : C.violet;
      const night = hours > 0 && hours < WAIT_HOURS ? Math.max(0, Math.cos(calendarAt(hours).hourOfDay / 12 * Math.PI))
        : 0;
      place(s.night, 960, 540, 1, NIGHT_DARK * night);

      // TICKET RÉSOLU slams into the card's header, neon rings bursting from it
      const done = slam(t, doneAt, 2.2);
      popScale(s.history.done, done);
      s.history.done.style.boxShadow = glowShadow(RGB.neon, done.glow, { blur: 26, alpha: 0.8 });
      const doneX = HIST.x + HIST.w / 2 - ROW.tagRight - s.history.done.offsetWidth / 2;
      placeRipples(s.doneRings, t, doneAt + 0.2, doneX, HIST.y - HIST.h / 2 + DONE_TOP + DONE_H / 2, 120, 520,
        { d: 0.8, step: 0.15 });
    }
  });
}
