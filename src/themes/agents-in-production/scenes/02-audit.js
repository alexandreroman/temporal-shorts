// ===================== 2. UN AGENT AUDITABLE
// Chapter 1's Event History, read as an audit trail in the Temporal Web UI. The scene opens on chapter 1's last frame
// (a match cut, see TEMPORAL_SCENE): everything but the Event History card slides out to the left and fades, while the
// card sheds its chapter 1 tags and crash marks, narrows to its rows and travels to the left of the stage. A window in
// the look of the Temporal Web UI (dark mode) slides in on the right: the Event History tab of the agent's Workflow,
// support-ticket-4821, COMPLETED. The highlight scans the card's rows down to "Appel LLM : rembourser", the agent's
// decision to refund the customer; a UV line ties it to the same moment in the UI, event 31, the Activity Task
// Completed of its callLlm Activity, which expands as in the real UI: event 29 with the call's Input, then event 31
// with its Result.
// The Input, the Result and the time light up as the subtitle names them, then the expanded event turns neon under an
// AUDITABLE tag. Structure, wording and colors follow the real Web UI (2.54.1), with fewer fields and no event 30 in
// the expanded event, so the text stays readable on video; the UI text stays in English, as in the product.
// The block keeps every name declared in this file local to this scene.
{
  const SUBTITLE =
    "Dans l'<b>interface</b> de Temporal, chaque décision est traçable\u00a0: entrée, résultat, heure.";
  // seconds after c[0] when the subtitle reads the given words, at 16 characters per second plus 0.3 s
  const SPOKEN = SUBTITLE.replace(/<[^>]+>/g, '');
  const readAt = words => SPOKEN.indexOf(words) / 16 + 0.3;

  // Chapter 1, already defined (its script comes first): this scene builds its composition and draws it as it ends,
  // with chapter 1's own build() and update(), so the first frame matches chapter 1's last one exactly; chapter 1
  // has no fade-out and this scene no fade-in
  const TEMPORAL_SCENE = scenes.find(sc => sc.chapter === 1);
  // Chapter 1's Event History card: its center and size (01-temporal.js, HIST: historyInset() of its TEMPORAL panel)
  const FROM = { x: 1382.5, y: 632, w: 795, h: 440 };
  // the row of "Appel LLM : rembourser" (TICKET_HISTORY), the decision under audit
  const LIT_ROW = 4;

  // ---------- layout, in whole pixels on the stage (no shift): the composition spans x 120-1800 and y 155-875
  // The Web UI window (x 628-1800, y 155-875, centered on y 515): a collapsed sidebar, icons only, then the page,
  // whose parts span CONTENT_W px from `pad` px inside it
  const WIN = { left: 628, top: 155, w: 1172, h: 720, side: 64, pad: 28 };
  const CONTENT_W = WIN.w - WIN.side - 2 * WIN.pad; // 1052
  const TABLE_LEFT = WIN.left + WIN.side + WIN.pad; // 720, where the UV line ends
  // the page, tops from the window's top: the title row, the tabs and the event table (head band, then the rows)
  const PAGE = { titleTop: 20, titleH: 48, tabsTop: 84, tabsH: 44, tableTop: 144, headH: 40, rowH: 44 };
  // the event table's columns, from its left edge
  const COL = { id: 16, time: 92, type: 320, details: 620 };
  // The expanded event: one block per event of the Activity shown, its title (event ID and type) and its time on the
  // first line, then its fields on the left and its payload on the right: a label, then a JSON box of `lineH` px
  // lines, `boxPad` px inside it. Heights in px. The field values start 27 px right of the longest label (Activity
  // Type) and the payload 32 px right of the longest value (the Identity), so the Input's message line fits its box.
  const BLOCK = { padTop: 12, titleH: 26, gap: 10, labelH: 20, labelGap: 6, lineH: 24, boxPad: 10, padBottom: 14,
    fieldValue: 144, payloadLeft: 368 };
  // the Event History card, narrowed to its rows and scaled down, its row 5 level with event 31 of the window (the
  // UV line between them stays level): x 120-588, y 211-607
  const ZOOM = 0.9;
  const CARD = { w: 520, x: 120 + 520 * ZOOM / 2, y: 409 }; // its own width and its center on the stage

  // Colors sampled from the real Web UI (dark mode), as in durable-execution's Web UI chapter
  const UI = {
    ...WEB_UI, head: '#222222', altRow: '#1D1D1D', rule: '#343332', cardEdge: '#2E2D2C', text: '#FBFBFA',
    dim: '#C3C2BB', link: '#8DA4EF', navActive: '#1C202D', primary: '#3A5BC7', outline: '#334CA2',
    tabLine: '#3952A8', chip: '#2A2A2A', chipEdge: '#504D4C', valueChip: '#1D1D1D', valueEdge: '#373635',
    json: '#1E1E1E', jsonEdge: '#4A4746',
    // event types: Workflow events in blue, Activity events in violet
    workflowEvent: '#5EB1EF', activityEvent: '#BE93E4',
  };
  const COMPLETED = { text: '#8ECEAA', bg: '#193B2D', edge: '#298459' };

  // Web UI line icons of the sidebar (24 grid, round joins like the real ones), from durable-execution's chapter 7
  const NAV_ICONS = {
    namespaces: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
    workflows: '<rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="15" width="6" height="6" rx="1"/>'
      + '<path d="M9 6h5a2 2 0 0 1 2 2v7M3 13v6a2 2 0 0 0 2 2h6"/>',
    schedules: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2.5"/>',
    batch: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    workers: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1'
      + 'M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
    nexus: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/>',
    chevronDown: '<path d="M6 9l6 6 6-6"/>',
    chevronUp: '<path d="M6 15l6-6 6 6"/>',
  };
  const uiIcon = (name, size, color, width = 1.8) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" `
    + `fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" `
    + `style="display:block;flex:none">${NAV_ICONS[name]}</svg>`;
  // Glyphs of the event types, filled, from the Temporal Web UI (temporalio/ui, MIT license), on a 16 grid
  const EVENT_GLYPHS = {
    activity: 'M8 0a8 8 0 0 1 7.975 7.396H16v1.5h-.05a8 8 0 0 1-15.9 0H0v-1.5h.025A8 8 0 0 1 8 0M6.219 5.524a.25.25'
      + ' 0 0 0-.462.011l-.86 2.238a1.75 1.75 0 0 1-1.633 1.123h-1.7a6.5 6.5 0 0 0 12.873 0h-1.335c-.099 0-.1'
      + '9.06-.229.15l-.94 2.161c-.61 1.398-2.591 1.402-3.206.007zM8 1.5a6.5 6.5 0 0 0-6.472 5.896h1.736a.25.'
      + '25 0 0 0 .233-.16l.86-2.238c.56-1.458 2.605-1.508 3.235-.08l2.507 5.69a.25.25 0 0 0 .458 0l.941-2.16'
      + 'a1.75 1.75 0 0 1 1.604-1.052h1.37A6.5 6.5 0 0 0 8 1.5',
    workflow: 'M5.208 16H0v-5.208h5.208zm8.188-5.208a2.604 2.604 0 1 1 0 5.208 2.604 2.604 0 0 1 0-5.208M1.455 14.5'
      + '45h2.299v-2.299h-2.3zm11.94-2.299a1.15 1.15 0 1 0 .001 2.3 1.15 1.15 0 0 0 0-2.3M9.94 14.123H6.061V1'
      + '2.67h3.878zM3.331 9.94H1.877V6.061H3.33zM2.604 0a2.604 2.604 0 1 1 0 5.209 2.604 2.604 0 0 1 0-5.209'
      + 'M16 5.208h-5.208V0H16zM2.604 1.455a1.15 1.15 0 1 0 0 2.299 1.15 1.15 0 0 0 0-2.3m9.642 2.299h2.3v-2.'
      + '3h-2.3zM9.94 3.33H6.061V1.877h3.878z',
  };
  const eventGlyph = (name, size, color) => `<svg width="${size}" height="${size}" viewBox="0 0 16 16" `
    + `style="display:block;flex:none"><path fill="${color}" d="${EVENT_GLYPHS[name]}"/></svg>`;

  // ---------- the data: the agent's Workflow, the ticket of chapter 1. Each LLM call and each tool call is an
  // Activity, six events apart (Activity Task Scheduled, Started, Completed, then a Workflow Task); the fifth one,
  // callLlm deciding the refund, is events 29 to 31, and the history ends at event 53. Times: Nov 2, 2026, in Paris.
  const WORKFLOW_ID = 'support-ticket-4821';
  const EVENT_COUNT = 53;
  const timestamp = time => `Nov 2, 2026, ${time}`;
  const REFUND_TEXT = `Rembourser ${REFUND}\u00a0€`;
  // the events in the table, newest first (the UI's default order): ID, time, type and the one detail it shows; the
  // event at OPEN expands, the ones after it move down to make room, out of the table, which ends with the expansion
  const EVENTS = [
    { id: 33, time: '14:32:07.43', type: 'Workflow Task Started', detail: ['History Size Bytes', '6912'] },
    { id: 32, time: '14:32:07.41', type: 'Workflow Task Scheduled', detail: ['Task Queue Name', 'support'],
      link: true },
    { id: 31, time: '14:32:07.41', type: 'Activity Task Completed',
      detail: ['Result', `{"decision":"${REFUND_TEXT}"}`] },
    { id: 30, time: '14:32:05.13', type: 'Activity Task Started', detail: ['Attempt', '1'] },
    { id: 29, time: '14:32:05.12', type: 'Activity Task Scheduled', detail: ['Activity Type', 'callLlm'] },
    { id: 28, time: '14:32:05.11', type: 'Workflow Task Completed', detail: ['Identity', '4182@support-worker'] },
    { id: 27, time: '14:32:04.88', type: 'Workflow Task Started', detail: ['History Size Bytes', '5398'] },
    { id: 26, time: '14:32:04.86', type: 'Workflow Task Scheduled', detail: ['Task Queue Name', 'support'],
      link: true },
    { id: 25, time: '14:32:04.86', type: 'Activity Task Completed',
      detail: ['Result', '{"order":"Livrée, éligible"}'] },
    { id: 24, time: '14:32:04.21', type: 'Activity Task Started', detail: ['Attempt', '1'] },
    { id: 23, time: '14:32:04.20', type: 'Activity Task Scheduled', detail: ['Activity Type', 'checkOrder'] },
    { id: 22, time: '14:32:04.19', type: 'Workflow Task Completed', detail: ['Identity', '4182@support-worker'] },
  ];
  const OPEN = 2;
  // The expanded event, as the real UI shows the Activity: its scheduled event with the call's Input (what the LLM
  // read: the ticket and the order, from rows 2 and 4 of the card), its completed event with the Result (what the
  // LLM decided). JSON lines as [text, depth]; keys in alphabetical order, as the UI shows them.
  const BLOCKS = [
    {
      id: 29, time: '14:32:05.12', type: 'Activity Task Scheduled',
      fields: [['Activity ID', '5'], ['Activity Type', 'callLlm']],
      payload: 'Input',
      json: [
        ['{', 0],
        [`"message": "Le client demande un remboursement de ${REFUND}\u00a0€",`, 1],
        ['"order": "Livrée, éligible"', 1],
        ['}', 0],
      ],
    },
    {
      id: 31, time: '14:32:07.41', type: 'Activity Task Completed',
      fields: [['Identity', '4182@support-worker']],
      payload: 'Result',
      json: [['{', 0], [`"decision": "${REFUND_TEXT}"`, 1], ['}', 0]],
    },
  ];
  const boxH = block => block.json.length * BLOCK.lineH + 2 * BLOCK.boxPad;
  const blockH = block => BLOCK.padTop + BLOCK.titleH + BLOCK.gap + BLOCK.labelH + BLOCK.labelGap + boxH(block)
    + BLOCK.padBottom;
  const EXPANDED_H = BLOCKS.reduce((sum, block) => sum + blockH(block), 0); // 384
  // tops in the table: row i before the expansion, and the expansion under the open row
  const rowTop = i => PAGE.headH + i * PAGE.rowH;
  const EXPANDED_TOP = rowTop(OPEN + 1);
  const TABLE_H = EXPANDED_TOP + EXPANDED_H; // the table ends with the expansion, 20 px above the window's bottom

  // inline style of an absolutely positioned part (plain div in its parent's HTML)
  const at = (left, top) => `position:absolute;left:${left}px;top:${top}px;`;
  const link = text => `<span style="text-decoration:underline;text-underline-offset:4px;`
    + `text-decoration-thickness:1px">${text}</span>`;
  // a small rounded count next to a tab name, e.g. Event History (53)
  const countChip = n => `<span class="mono" style="display:inline-flex;align-items:center;justify-content:center;`
    + `min-width:28px;height:26px;padding:0 8px;border-radius:13px;background:${UI.chip};font-size:15px;`
    + `color:${UI.text}">${n}</span>`;
  const button = (text, primary) => `<div style="height:44px;display:flex;align-items:center;gap:10px;`
    + `padding:0 20px;font-size:19px;border-radius:4px;white-space:nowrap;color:${primary ? '#FFFFFF' : UI.link};`
    + (primary ? `background:${UI.primary}">` : `box-shadow:inset 0 0 0 1.5px ${UI.outline}">`)
    + text + (primary ? '' : uiIcon('chevronDown', 20, UI.link, 2)) + '</div>';
  // a time that lights up as "heure" is read: its background turns UV (see update)
  const stamp = time => `<span class="stamp" style="padding:2px 8px;margin:0 -8px;border-radius:4px">`
    + `${timestamp(time)}</span>`;

  // ---------- the window: sidebar, title row, tabs and the event table
  const NAV = ['namespaces', 'workflows', 'schedules', 'batch', 'workers', 'nexus'];
  const makeWindow = root => {
    const { w, h, side, pad } = WIN;
    const navItem = (name, i) => {
      const active = name === 'workflows';
      return `<div style="${at(12, 80 + i * 52)}width:40px;height:40px;display:flex;align-items:center;`
        + `justify-content:center;border-radius:6px;background:${active ? UI.navActive : 'none'}">`
        + `${uiIcon(name, 22, active ? UI.link : UI.dim)}</div>`;
    };
    const sidebar = `<div style="${at(0, 0)}width:${side}px;height:${h}px;background:${UI.panel};`
      + `box-shadow:inset -1px 0 0 ${UI.rule}">`
      + `<img src="${assetUrl('assets/temporal-symbol-light-cropped.svg')}" style="${at(18, 22)}width:28px;`
      + `height:28px;display:block">` + NAV.map(navItem).join('') + '</div>';
    const badge = `<div class="mono" style="height:30px;display:flex;align-items:center;padding:0 13px;`
      + `border-radius:15px;font-size:15px;letter-spacing:.06em;color:${COMPLETED.text};background:${COMPLETED.bg};`
      + `box-shadow:inset 0 0 0 1.5px ${COMPLETED.edge}">COMPLETED</div>`;
    const tabs = [['Timeline'], ['Event History', EVENT_COUNT], ['Workers', 1], ['Pending Activities', 0]]
      .map(([name, count]) => {
        const active = name === 'Event History';
        return `<div style="height:${PAGE.tabsH}px;display:flex;align-items:center;gap:10px;`
          + `color:${active ? UI.text : UI.dim};box-shadow:${active ? `inset 0 -3px 0 ${UI.tabLine}` : 'none'}">`
          + name + (count === undefined ? '' : countChip(count)) + '</div>';
      }).join('');
    const columnHead = (left, text) => `<div style="${at(left, 0)}height:${PAGE.headH}px;display:flex;`
      + `align-items:center;font-size:17px;font-weight:700">${text}</div>`;
    const page = `<div style="${at(side + pad, PAGE.titleTop)}height:${PAGE.titleH}px;display:flex;`
      + `align-items:center;gap:18px">${badge}<span style="font-size:34px;font-weight:700">${WORKFLOW_ID}</span></div>`
      + `<div style="position:absolute;right:${pad}px;top:${PAGE.titleTop + 2}px;display:flex;gap:12px">`
      + button('Reset', true) + button('More Actions', false) + '</div>'
      + `<div style="${at(side + pad, PAGE.tabsTop)}width:${CONTENT_W}px;height:${PAGE.tabsH}px;display:flex;`
      + `gap:34px;font-size:20px;box-shadow:inset 0 -1px 0 ${UI.cardEdge}">${tabs}</div>`;
    const win = E(root, sidebar + page, '', {
      width: w + 'px', height: h + 'px', background: UI.page, borderRadius: 'var(--r)', overflow: 'hidden',
    });
    // the table ends with the open event's expansion: the events it pushes down leave through its bottom edge
    win.table = E(win,
      `<div style="${at(0, 0)}width:${CONTENT_W}px;height:${PAGE.headH}px;background:${UI.head};`
      + `box-shadow:inset 0 -1px 0 ${UI.cardEdge}"></div>`
      + columnHead(COL.id, 'Event ID') + columnHead(COL.time, 'Timestamp') + columnHead(COL.type, 'Event Type')
      + columnHead(COL.details, 'Details'), '', {
        left: side + pad + 'px', top: PAGE.tableTop + 'px', width: CONTENT_W + 'px', height: TABLE_H + 'px',
        background: UI.panel, borderRadius: '6px', boxShadow: `inset 0 0 0 1px ${UI.cardEdge}`, overflow: 'hidden',
        opacity: 1,
      });
    return win;
  };
  // the window's edge, drawn over its parts (a border on the window would shift its parts off whole pixels)
  const makeFrame = win => E(win, '', '', {
    width: WIN.w + 'px', height: WIN.h + 'px', borderRadius: 'var(--r)', boxShadow: `inset 0 0 0 1.5px ${C.line}`,
    opacity: 1,
  });

  // An event's row in the table, i its index in EVENTS: chevron and ID, time, type (glyph and name, Activity events
  // in violet) and its detail (a label, then a value chip or a link); striped as in the UI
  const makeEventRow = (parent, ev, i) => {
    const activity = ev.type.startsWith('Activity');
    const color = activity ? UI.activityEvent : UI.workflowEvent;
    const [label, value] = ev.detail;
    const valueHtml = ev.link ? link(value)
      : `<span class="mono" style="height:30px;display:flex;align-items:center;padding:0 8px;font-size:17px;`
        + `background:${UI.valueChip};box-shadow:inset 0 0 0 1px ${UI.valueEdge};border-radius:2px">${value}</span>`;
    const cell = (left, html, css = '') => `<div style="${at(left, 0)}height:${PAGE.rowH}px;display:flex;`
      + `align-items:center;white-space:nowrap;${css}">${html}</div>`;
    return E(parent,
      cell(COL.id, `<span class="chevron">${uiIcon('chevronDown', 18, UI.dim, 2)}</span>`
        + `<span style="margin-left:10px">${link(ev.id)}</span>`,
        'font-size:18px')
      + cell(COL.time, i === OPEN ? stamp(ev.time) : timestamp(ev.time), 'font-size:18px')
      + cell(COL.type, `${eventGlyph(activity ? 'activity' : 'workflow', 20, color)}<span>${ev.type}</span>`,
        `gap:8px;font-size:20px;font-weight:700;color:${color}`)
      + cell(COL.details, `<span>${label}</span>${valueHtml}`, 'gap:8px;font-size:15px'),
      '', {
        left: 0, top: rowTop(i) + 'px', width: CONTENT_W + 'px', height: PAGE.rowH + 'px', opacity: 1,
        background: i % 2 ? UI.altRow : UI.panel,
      });
  };

  // One block of the expanded event, `top` px down the expansion: title and time, fields, then the payload's label
  // and its JSON box (keys in the UI's link blue, the rest in white), returned as the box
  const makeBlock = (parent, block, top) => {
    const { padTop, titleH, gap, labelH, labelGap, lineH, boxPad, fieldValue, payloadLeft } = BLOCK;
    const fieldsTop = top + padTop + titleH + gap;
    const fields = block.fields.map(([label, value], k) => {
      const y = fieldsTop + k * 28;
      return `<div style="${at(16, y)}height:24px;display:flex;align-items:center;font-size:17px;color:${UI.dim}">`
        + `${label}</div><div style="${at(fieldValue, y)}height:24px;display:flex;align-items:center;font-size:19px">`
        + `${value}</div>`;
    }).join('');
    const jsonLine = ([text, depth]) => `<div style="height:${lineH}px;padding-left:${depth * 24}px;`
      + 'white-space:pre">' + text.replace(/^("[^"]+")(:)/, `<span style="color:${UI.link}">$1</span>$2`) + '</div>';
    const rule = top ? `<div style="${at(0, top)}width:${CONTENT_W}px;height:1px;background:${UI.rule}"></div>` : '';
    E(parent, rule
      + `<div style="${at(16, top + padTop)}height:${titleH}px;display:flex;align-items:center;gap:10px;`
      + `font-size:20px;font-weight:700">${link(block.id)}<span>${block.type}</span></div>`
      + `<div style="position:absolute;right:24px;top:${top + padTop}px;height:${titleH}px;display:flex;`
      + `align-items:center;font-size:18px">${stamp(block.time)}</div>`
      + fields
      + `<div style="${at(payloadLeft, fieldsTop)}height:${labelH}px;display:flex;align-items:center;`
      + `font-size:17px;color:${UI.dim}">${block.payload}</div>`,
      '', { left: 0, top: 0, width: CONTENT_W + 'px', height: EXPANDED_H + 'px', opacity: 1 });
    return E(parent, block.json.map(jsonLine).join(''), 'mono', {
      left: payloadLeft + 'px', top: fieldsTop + labelH + labelGap + 'px',
      width: CONTENT_W - payloadLeft - 16 + 'px', height: boxH(block) + 'px', boxSizing: 'border-box',
      padding: `${boxPad}px 20px`,
      fontSize: '18px', lineHeight: lineH + 'px', background: UI.json, borderRadius: '4px',
      boxShadow: `inset 0 0 0 1px ${UI.jsonEdge}`, opacity: 1,
    });
  };

  scene({
    chapter: 2, title: 'Un agent auditable',
    fadeIn: 0,
    subs: [{ text: SUBTITLE, after: 0.5 }],
    build(root, s) {
      // chapter 1's composition in a full-stage layer that slides out as one, all but its Event History card, which
      // moves above it to play on in this scene
      s.layer = E(root, '', '', { opacity: 1 });
      s.chapter1 = {};
      TEMPORAL_SCENE.build(s.layer, s.chapter1);
      s.history = s.chapter1.history;
      root.appendChild(s.history);

      // the Web UI window, its event table and the expansion of event 31, which pushes the events after it down
      s.win = makeWindow(root);
      const table = s.win.table;
      const openRow = EVENTS.slice(0, OPEN + 1).map((ev, i) => makeEventRow(table, ev, i))[OPEN];
      // its chevron points down, then up once the event expands
      s.chevron = openRow.querySelector('.chevron');
      s.below = E(table, '', '', { left: 0, top: 0, width: CONTENT_W + 'px', height: '0', opacity: 1 });
      s.belowRows = EVENTS.slice(OPEN + 1).map((ev, k) => makeEventRow(s.below, ev, OPEN + 1 + k));
      s.expanded = E(table, '', '', {
        left: 0, top: EXPANDED_TOP + 'px', width: CONTENT_W + 'px', height: '0', overflow: 'hidden',
        background: UI.panel, opacity: 1,
      });
      let top = 0;
      s.payloads = BLOCKS.map(block => {
        const box = makeBlock(s.expanded, block, top);
        top += blockH(block);
        return box;
      });
      // the times of event 31, in its row and in its block, lit as "heure" is read
      s.stamps = [...table.querySelectorAll('.stamp')].filter(e => e.textContent.includes(EVENTS[OPEN].time));
      // video annotations over the UI: the open row's UV tint, the frame round the row and its expansion, and the
      // AUDITABLE tag on that frame's top edge, at its right end
      s.tint = E(table, '', '', {
        left: 0, top: rowTop(OPEN) + 'px', width: CONTENT_W + 'px', height: PAGE.rowH + 'px',
        background: `rgba(${RGB.uv},.2)`,
      });
      s.focus = E(table, '', '', {
        left: 0, top: rowTop(OPEN) + 'px', width: CONTENT_W + 'px', boxSizing: 'border-box',
        border: `3px solid ${C.uv}`, borderRadius: '6px',
      });
      // the tag, 38 px high with these options: its bottom edge on the frame's top edge
      s.tag = statusTag(table, { font: 18, padX: 14, padY: 6, icon: 20 });
      Object.assign(s.tag.style, {
        left: 'auto', right: '0', top: rowTop(OPEN) - 38 + 'px', transformOrigin: 'right bottom',
      });
      s.frame = makeFrame(s.win);

      // the line from the card's highlighted row to event 31, level with both
      const lineY = WIN.top + PAGE.tableTop + rowTop(OPEN) + PAGE.rowH / 2;
      s.svg = svgLayer(root);
      s.line = path(s.svg, `M ${CARD.x + CARD.w * ZOOM / 2} ${lineY} H ${TABLE_LEFT}`, C.uv, 3, false);
    },
    update(t, c, s) {
      const card = s.history;
      // chapter 1 as it ends: every element at its final state, then this scene moves them
      TEMPORAL_SCENE.update(TEMPORAL_SCENE.dur, TEMPORAL_SCENE.cues, s.chapter1);

      // the match cut: chapter 1 slides out to the left as the Event History card travels into place, shedding the
      // tags, the crash marks and the TICKET RÉSOLU chip of chapter 1, then narrowing to its rows once they are gone
      const travel = P(t, 0.1, 1.0);
      s.layer.style.transform = `translateX(${-Math.round(1100 * P(t, 0.05, 0.8, easeIn))}px)`;
      s.layer.style.opacity = 1 - P(t, 0.15, 0.6);
      const width = Math.round(lerp(FROM.w, CARD.w, P(t, 0.35, 0.65)));
      card.style.width = width + 'px';
      card.scan.style.width = width - 36 + 'px';
      place(card, lerp(FROM.x, CARD.x, travel), lerp(FROM.y, CARD.y, travel), lerp(1, ZOOM, travel));
      const shed = 1 - P(t, 0.1, 0.25);
      card.tags.forEach(tag => tag.style.opacity = shed);
      card.kept.style.opacity = shed;
      card.cut.style.opacity = shed;
      card.done.style.opacity = shed;

      // the Web UI window slides in from the right, the way the card travels, onto whole pixels
      const winIn = P(t, 0.75, 0.55, easeOut);
      place(s.win, WIN.left + WIN.w / 2 + Math.round(240 * (1 - winIn)), WIN.top + WIN.h / 2, 1, winIn);

      // once the card rests, the highlight scans its rows down to the decision and stays there; as "décision" is
      // read, the other rows dim and the line ties the decision to event 31, which expands
      const scanned = [0, 1, 2, 3, 4].findLastIndex(i => t >= 1.3 + i * 0.18);
      scanRow(card, Math.min(scanned, LIT_ROW));
      const openAt = c[0] + readAt('décision');
      const dim = 1 - 0.55 * P(t, openAt, 0.4);
      card.rows.forEach((row, i) => row.style.opacity = i === LIT_ROW ? 1 : dim);
      draw(s.line, P(t, openAt, 0.3, easeOut));
      const marked = P(t, openAt + 0.25, 0.25);
      s.tint.style.opacity = marked;
      const expandedH = Math.round(EXPANDED_H * P(t, openAt + 0.3, 0.5));
      s.expanded.style.height = expandedH + 'px';
      setHtml(s.chevron, uiIcon(expandedH > 0 ? 'chevronUp' : 'chevronDown', 18, UI.dim, 2));
      s.below.style.transform = `translateY(${expandedH}px)`;
      // a row pushed out of the table is hidden, not only clipped
      s.belowRows.forEach((row, k) => row.style.opacity = rowTop(OPEN + 1 + k) + expandedH < TABLE_H ? 1 : 0);
      s.focus.style.height = PAGE.rowH + expandedH + 'px';

      // the Input, the Result, then the times of event 31 light up in UV as the subtitle names them
      const litAt = ['entrée', 'résultat', 'heure'].map(words => c[0] + readAt(words));
      s.payloads.forEach((box, i) => {
        const lit = P(t, litAt[i], 0.3);
        box.style.boxShadow = `inset 0 0 0 ${lit > 0.5 ? 2 : 1}px ${lit > 0.5 ? C.uv : UI.jsonEdge},`
          + (glowShadow(RGB.uv, lit, { blur: 24, alpha: 0.5 }) || '0 0 0 transparent');
      });
      const timeLit = P(t, litAt[2], 0.3);
      s.stamps.forEach(e => e.style.background = `rgba(${RGB.uv},${(0.55 * timeLit).toFixed(3)})`);

      // the strong moment: AUDITABLE pops in on the frame, which turns neon and glows
      const auditableAt = litAt[2] + 0.4;
      setStatus(s.tag, 'AUDITABLE', 'ok');
      popScale(s.tag, backPop(t, auditableAt));
      const audited = P(t, auditableAt, 0.3);
      s.focus.style.opacity = marked;
      s.focus.style.borderColor = audited > 0.5 ? C.neon : C.uv;
      s.focus.style.boxShadow = glowShadow(RGB.neon, audited, { blur: 30, alpha: 0.35 });
    }
  });
}
