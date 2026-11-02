// ===================== 2. UN AGENT AUDITABLE
// Chapter 1's Event History, read as an audit trail in the Temporal Web UI. The scene opens on chapter 1's last frame
// (a hard cut, see TEMPORAL_SCENE): everything but the Event History card slides out to the left and fades, while the
// card sheds its chapter 1 tags and crash marks, narrows to its rows and travels to the left of the stage. A window in
// the look of the Temporal Web UI (dark mode) slides in on the right: the Event History tab of the agent's Workflow,
// support-ticket-4821, COMPLETED. The highlight scans the card's rows down to "Appel LLM : rembourser", the agent's
// decision to refund the customer; a UV line ties it to the same moment in the UI, event 31, the Activity Task
// Completed of its callLlm Activity, which expands as in the real UI: event 29 with the call's Input (the customer's
// message, the ticket, the tools the agent may call), beside event 31 with its Result (the refund_payment tool call
// the LLM decided).
// Camera (one direction): wide on the card and the window, then, as the event expands, a push-in onto the window,
// which fills the content frame so the JSON reads large; the card and the line, out of shot, dim. The Input, the
// Result and the times light up in turn (a scan sweeps each payload), each held to read, then AUDITABLE slams onto
// the event like a stamp, with a neon flash and rings. The default fade-out plays the camera zoom-through
// (setCamera) into chapter 3.
// Structure, wording and colors follow the real Web UI (2.54.1), with fewer fields, so the text stays readable on
// video; the UI text and the JSON stay in English, as in the product, but for the customer's own message.
// The block keeps every name declared in this file local to this scene.
{
  const SUBTITLE =
    "Dans l'<b>interface</b> de Temporal, chaque décision de l'agent est traçable\u00a0: entrée, résultat, heure.";
  // seconds after c[0] when the subtitle reads the given words, at 16 characters per second plus 0.3 s
  const SPOKEN = SUBTITLE.replace(/<[^>]+>/g, '');
  const readAt = words => SPOKEN.indexOf(words) / 16 + 0.3;

  // Chapter 1, already defined (its script comes first): this scene builds its composition and draws it as it ends,
  // with chapter 1's own build() and update(), so the first frame matches chapter 1's last one exactly; chapter 1
  // has no fade-out and this scene no fade-in
  const TEMPORAL_SCENE = scenes.find(sc => sc.chapter === 1);
  // Chapter 1's Event History card: its center and size (01-temporal.js, HIST: historyInset() of its TEMPORAL panel)
  const FROM = { x: 1382.5, y: 632, w: 795, h: 440 };
  // the row of "Appel LLM : rembourser" (TICKET_HISTORY), the decision under audit, and the middle of that row, from
  // the card's top (01-temporal.js: rows 70 px down, one every 44 px, 35 px high)
  const LIT_ROW = 4;
  const LIT_ROW_MID = 70 + LIT_ROW * 44 + 17;

  // ---------- layout, in whole pixels on the stage (no shift)
  // The Web UI window (x 628-1800, y 262-814; with the card, the composition spans y 203-814, centered on y 508): a
  // collapsed sidebar, icons only, then the page, whose parts span CONTENT_W px from `pad` px inside it. Its size is
  // set by the final push-in (PUSH_SHOT): 1.32 times larger, it fills the content frame (screen y 151-879), and the
  // JSON's 14 px read as 18.5 px. Its height: the table's top (PAGE.tableTop), the table (TABLE_H, 438) and 14 px
  // under it.
  const WIN = { left: 628, top: 262, w: 1172, h: 552, side: 52, pad: 20 };
  const CONTENT_W = WIN.w - WIN.side - 2 * WIN.pad; // 1080
  const TABLE_LEFT = WIN.left + WIN.side + WIN.pad; // 700, where the UV line ends
  // the page, tops from the window's top: the title row, the tabs and the event table (head band, then the rows)
  const PAGE = { titleTop: 12, titleH: 34, tabsTop: 56, tabsH: 34, tableTop: 100, headH: 30, rowH: 32 };
  // the event table's columns, from its left edge
  const COL = { id: 14, time: 84, type: 300, details: 600 };
  // The expanded event: two blocks side by side, event 29 (Input) on the left, event 31 (Result) on the right, split
  // at `split` px. Each block: its title (event ID and type), a line with its time (and a field), then its payload's
  // label and a JSON box of `lineH` px lines, `boxPad` px inside it; `inset` px inside its column.
  const BLOCK = { padTop: 8, titleH: 22, gap: 6, metaH: 20, metaGap: 6, labelH: 16, labelGap: 4, lineH: 17, boxPad: 8,
    padBottom: 8, inset: 14, split: 700, font: 14 };
  // the Event History card, narrowed to its rows and scaled down, its row 5 level with event 31 of the window (the
  // UV line between them stays level): x 120-588, y 203-599
  const ZOOM = 0.9;
  const CARD_W = 520;

  // ---------- camera: wide (the stage at rest, as chapter 1 ends), then the push-in, centered on the window: it
  // starts PUSH.at seconds after the event starts to open and lasts PUSH.d seconds
  const WIDE_SHOT = [960, 515, 1];
  const PUSH_SHOT = [WIN.left + WIN.w / 2, WIN.top + WIN.h / 2, 1.32];
  const PUSH = { at: 0.6, d: 1.3 };
  // how long the Input and the Result each stay the lit part, so that the key line of their JSON reads
  const LIT_HOLD = 1.6;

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
  // the events in the table, newest first (the UI's default order): ID, time, type and the one detail it shows; the
  // event at OPEN expands, the ones after it move down to make room, out of the table, which ends with the expansion
  const EVENTS = [
    { id: 32, time: '14:32:07.41', type: 'Workflow Task Scheduled', detail: ['Task Queue Name', 'support'],
      link: true },
    { id: 31, time: '14:32:07.41', type: 'Activity Task Completed',
      detail: ['Result', '{"stopReason":"tool_use",…'] },
    { id: 30, time: '14:32:05.13', type: 'Activity Task Started', detail: ['Attempt', '1'] },
    { id: 29, time: '14:32:05.12', type: 'Activity Task Scheduled', detail: ['Activity Type', 'callLlm'] },
    { id: 28, time: '14:32:05.11', type: 'Workflow Task Completed', detail: ['Identity', '4182@support-worker'] },
    { id: 27, time: '14:32:04.88', type: 'Workflow Task Started', detail: ['History Size Bytes', '5398'] },
    { id: 26, time: '14:32:04.86', type: 'Workflow Task Scheduled', detail: ['Task Queue Name', 'support'],
      link: true },
    { id: 25, time: '14:32:04.86', type: 'Activity Task Completed',
      detail: ['Result', '{"order":{"id":"A-1042",…'] },
    { id: 24, time: '14:32:04.21', type: 'Activity Task Started', detail: ['Attempt', '1'] },
    { id: 23, time: '14:32:04.20', type: 'Activity Task Scheduled', detail: ['Activity Type', 'checkOrder'] },
    { id: 22, time: '14:32:04.19', type: 'Workflow Task Completed', detail: ['Identity', '4182@support-worker'] },
    { id: 21, time: '14:32:04.02', type: 'Workflow Task Started', detail: ['History Size Bytes', '4120'] },
    { id: 20, time: '14:32:04.00', type: 'Workflow Task Scheduled', detail: ['Task Queue Name', 'support'],
      link: true },
  ];
  const OPEN = 1;
  // The expanded event, as the real UI shows the Activity: its scheduled event with the call's Input (the
  // conversation so far, the customer's message, the ticket and the tools the agent may call), its completed event
  // with the Result (the LLM asks for the refund_payment tool). The JSON is pretty-printed as the UI shows it: two
  // spaces per level, keys in alphabetical order; lines as [text, depth].
  const BLOCKS = [
    {
      id: 29, time: '14:32:05.12', type: 'Activity Task Scheduled', field: ['Activity Type', 'callLlm'],
      payload: 'Input',
      json: [
        ['{', 0],
        ['"messages": [', 1],
        ['{', 2],
        ['"content": "Bonjour, je veux être remboursé de la commande A-1042.",', 3],
        ['"role": "user"', 3],
        ['}', 2],
        ['],', 1],
        ['"ticketId": 4821,', 1],
        ['"tools": [', 1],
        ['"check_order",', 2],
        ['"refund_payment",', 2],
        ['"send_reply"', 2],
        [']', 1],
        ['}', 0],
      ],
    },
    {
      id: 31, time: '14:32:07.41', type: 'Activity Task Completed', field: null,
      payload: 'Result',
      json: [
        ['{', 0],
        ['"stopReason": "tool_use",', 1],
        ['"toolCalls": [', 1],
        ['{', 2],
        ['"arguments": {', 3],
        ['"amount": 89,', 4],
        ['"currency": "EUR",', 4],
        ['"orderId": "A-1042"', 4],
        ['},', 3],
        ['"name": "refund_payment"', 3],
        ['}', 2],
        [']', 1],
        ['}', 0],
      ],
    },
  ];
  // both boxes as high, side by side: as the longer payload
  const BOX_H = Math.max(...BLOCKS.map(block => block.json.length)) * BLOCK.lineH + 2 * BLOCK.boxPad;
  const BOX_TOP = BLOCK.padTop + BLOCK.titleH + BLOCK.gap + BLOCK.metaH + BLOCK.metaGap + BLOCK.labelH
    + BLOCK.labelGap;
  const EXPANDED_H = BOX_TOP + BOX_H + BLOCK.padBottom;
  // tops in the table: row i before the expansion, and the expansion under the open row
  const rowTop = i => PAGE.headH + i * PAGE.rowH;
  const EXPANDED_TOP = rowTop(OPEN + 1);
  const TABLE_H = EXPANDED_TOP + EXPANDED_H; // the table ends with the expansion, 14 px above the window's bottom
  // each block's column: its left edge and width in the table
  const COLUMNS = [{ left: 0, w: BLOCK.split }, { left: BLOCK.split, w: CONTENT_W - BLOCK.split }];

  // the line from the card's highlighted row to event 31, and the card's center, which puts that row on the line
  const LINE_Y = WIN.top + PAGE.tableTop + rowTop(OPEN) + PAGE.rowH / 2;
  const CARD = { x: 120 + CARD_W * ZOOM / 2, y: LINE_Y - (LIT_ROW_MID - FROM.h / 2) * ZOOM };
  // AUDITABLE, stamped on the lower right of the Input box, right of its short "tools" lines, so it covers no text:
  // its edges `right` and `bottom` px inside the box, tilted `tilt` degrees
  const STAMP = { right: 40, bottom: 22, tilt: -6 };

  // inline style of an absolutely positioned part (plain div in its parent's HTML)
  const at = (left, top) => `position:absolute;left:${left}px;top:${top}px;`;
  const link = text => `<span style="text-decoration:underline;text-underline-offset:3px;`
    + `text-decoration-thickness:1px">${text}</span>`;
  // a small rounded count next to a tab name, e.g. Event History (53)
  const countChip = n => `<span class="mono" style="display:inline-flex;align-items:center;justify-content:center;`
    + `min-width:24px;height:22px;padding:0 7px;border-radius:11px;background:${UI.chip};font-size:14px;`
    + `color:${UI.text}">${n}</span>`;
  const button = (text, primary) => `<div style="height:34px;display:flex;align-items:center;gap:8px;`
    + `padding:0 16px;font-size:15px;border-radius:4px;white-space:nowrap;color:${primary ? '#FFFFFF' : UI.link};`
    + (primary ? `background:${UI.primary}">` : `box-shadow:inset 0 0 0 1.5px ${UI.outline}">`)
    + text + (primary ? '' : uiIcon('chevronDown', 16, UI.link, 2)) + '</div>';
  // a time that lights up as "heure" is read: its background turns UV (see update)
  const stamp = time => `<span class="stamp" style="padding:1px 6px;margin:0 -6px;border-radius:4px">`
    + `${timestamp(time)}</span>`;

  // ---------- the window: sidebar, title row, tabs and the event table
  const NAV = ['namespaces', 'workflows', 'schedules', 'batch', 'workers', 'nexus'];
  const makeWindow = root => {
    const { w, h, side, pad } = WIN;
    const navItem = (name, i) => {
      const active = name === 'workflows';
      return `<div style="${at(10, 62 + i * 42)}width:32px;height:32px;display:flex;align-items:center;`
        + `justify-content:center;border-radius:5px;background:${active ? UI.navActive : 'none'}">`
        + `${uiIcon(name, 18, active ? UI.link : UI.dim)}</div>`;
    };
    const sidebar = `<div style="${at(0, 0)}width:${side}px;height:${h}px;background:${UI.panel};`
      + `box-shadow:inset -1px 0 0 ${UI.rule}">`
      + `<img src="${assetUrl('assets/temporal-symbol-light-cropped.svg')}" style="${at(15, 16)}width:22px;`
      + `height:22px;display:block">` + NAV.map(navItem).join('') + '</div>';
    const badge = `<div class="mono" style="height:24px;display:flex;align-items:center;padding:0 10px;`
      + `border-radius:12px;font-size:14px;letter-spacing:.06em;color:${COMPLETED.text};background:${COMPLETED.bg};`
      + `box-shadow:inset 0 0 0 1.5px ${COMPLETED.edge}">COMPLETED</div>`;
    const tabs = [['Timeline'], ['Event History', EVENT_COUNT], ['Workers', 1], ['Pending Activities', 0]]
      .map(([name, count]) => {
        const active = name === 'Event History';
        return `<div style="height:${PAGE.tabsH}px;display:flex;align-items:center;gap:8px;`
          + `color:${active ? UI.text : UI.dim};box-shadow:${active ? `inset 0 -3px 0 ${UI.tabLine}` : 'none'}">`
          + name + (count === undefined ? '' : countChip(count)) + '</div>';
      }).join('');
    const columnHead = (left, text) => `<div style="${at(left, 0)}height:${PAGE.headH}px;display:flex;`
      + `align-items:center;font-size:14px;font-weight:700">${text}</div>`;
    const page = `<div style="${at(side + pad, PAGE.titleTop)}height:${PAGE.titleH}px;display:flex;`
      + `align-items:center;gap:14px">${badge}<span style="font-size:28px;font-weight:700">${WORKFLOW_ID}</span></div>`
      + `<div style="position:absolute;right:${pad}px;top:${PAGE.titleTop}px;display:flex;gap:10px">`
      + button('Reset', true) + button('More Actions', false) + '</div>'
      + `<div style="${at(side + pad, PAGE.tabsTop)}width:${CONTENT_W}px;height:${PAGE.tabsH}px;display:flex;`
      + `gap:28px;font-size:16px;box-shadow:inset 0 -1px 0 ${UI.cardEdge}">${tabs}</div>`;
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
      : `<span class="mono" style="height:24px;display:flex;align-items:center;padding:0 6px;font-size:14px;`
        + `background:${UI.valueChip};box-shadow:inset 0 0 0 1px ${UI.valueEdge};border-radius:2px">${value}</span>`;
    const cell = (left, html, css = '') => `<div style="${at(left, 0)}height:${PAGE.rowH}px;display:flex;`
      + `align-items:center;white-space:nowrap;${css}">${html}</div>`;
    return E(parent,
      cell(COL.id, `<span class="chevron">${uiIcon('chevronDown', 16, UI.dim, 2)}</span>`
        + `<span style="margin-left:8px">${link(ev.id)}</span>`,
        'font-size:15px')
      + cell(COL.time, i === OPEN ? stamp(ev.time) : timestamp(ev.time), 'font-size:15px')
      + cell(COL.type, `${eventGlyph(activity ? 'activity' : 'workflow', 17, color)}<span>${ev.type}</span>`,
        `gap:7px;font-size:16px;font-weight:700;color:${color}`)
      + cell(COL.details, `<span>${label}</span>${valueHtml}`, 'gap:7px;font-size:14px'),
      '', {
        left: 0, top: rowTop(i) + 'px', width: CONTENT_W + 'px', height: PAGE.rowH + 'px', opacity: 1,
        background: i % 2 ? UI.altRow : UI.panel,
      });
  };

  // One line of a JSON box, in the UI's colors: keys in its link blue, the rest in white
  const jsonLine = ([text, depth]) => `<div style="height:${BLOCK.lineH}px;padding-left:${depth * 2}ch;`
    + 'white-space:pre">' + text.replace(/^("[^"]+")(:)/, `<span style="color:${UI.link}">$1</span>$2`) + '</div>';

  // One block of the expanded event, in its column: title, time and field, then the payload's label and its JSON
  // box, which holds a scan band (box.sweep) that sweeps it as it lights up. Returns the box.
  const makeBlock = (parent, block, { left, w }) => {
    const { padTop, titleH, gap, metaH, metaGap, labelH, inset, font, boxPad } = BLOCK;
    const metaTop = padTop + titleH + gap;
    const labelTop = metaTop + metaH + metaGap;
    const field = block.field
      ? `<span style="margin-left:28px;color:${UI.dim};font-size:13px">${block.field[0]}</span>`
        + `<span style="margin-left:10px;font-size:14px">${block.field[1]}</span>`
      : '';
    const rule = left ? `<div style="${at(0, 0)}width:1px;height:${EXPANDED_H}px;background:${UI.rule}"></div>` : '';
    E(parent, rule
      + `<div style="${at(inset, padTop)}height:${titleH}px;display:flex;align-items:center;gap:8px;`
      + `font-size:15px;font-weight:700">${link(block.id)}<span>${block.type}</span></div>`
      + `<div style="${at(inset, metaTop)}height:${metaH}px;display:flex;align-items:center;font-size:14px;`
      + `white-space:nowrap">${stamp(block.time)}${field}</div>`
      + `<div style="${at(inset, labelTop)}height:${labelH}px;display:flex;align-items:center;`
      + `font-size:13px;color:${UI.dim}">${block.payload}</div>`,
      '', { left: left + 'px', top: 0, width: w + 'px', height: EXPANDED_H + 'px', opacity: 1 });
    const box = E(parent, block.json.map(jsonLine).join(''), 'mono', {
      left: left + inset + 'px', top: BOX_TOP + 'px', width: w - 2 * inset + 'px', height: BOX_H + 'px',
      boxSizing: 'border-box', padding: `${boxPad}px 12px`, fontSize: font + 'px', lineHeight: BLOCK.lineH + 'px',
      background: UI.json, borderRadius: '4px', boxShadow: `inset 0 0 0 1px ${UI.jsonEdge}`, overflow: 'hidden',
      opacity: 1,
    });
    box.sweep = E(box, '', '', {
      left: 0, width: '100%', height: '60px',
      background: `linear-gradient(180deg, rgba(${RGB.uv},0), rgba(${RGB.uv},.45) 70%, rgba(${RGB.violet},.7))`,
    });
    return box;
  };

  // AUDITABLE, a neon stamp: a check and the word, framed, on the dark of the UI so the JSON under it never shows; on
  // the camera layer, so nothing clips it as it slams in
  const makeStamp = root => E(root, `${ICON('check', 26, C.neon, 2.8)}<span>AUDITABLE</span>`, 'mono', {
    display: 'flex', alignItems: 'center', gap: '10px', whiteSpace: 'nowrap',
    padding: '8px 16px 8px 12px', fontSize: '24px', fontWeight: 700, letterSpacing: '.14em', color: C.neon,
    background: UI.json, border: `3px solid ${C.neon}`, borderRadius: '6px',
  });

  scene({
    chapter: 2, title: 'Un agent auditable',
    fadeIn: 0,
    // the Input, the Result and the time light up one after the other, the last two after the subtitle; AUDITABLE
    // then lands, and the stamped event holds about 1.8 s before the zoom-through into chapter 3
    subs: [{ text: SUBTITLE, after: 4.0 }],
    build(stage, s) {
      const root = s.cam = makeCamera(stage);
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
        background: UI.panel, opacity: 1, boxShadow: `inset 0 1px 0 ${UI.rule}`,
      });
      s.payloads = BLOCKS.map((block, i) => makeBlock(s.expanded, block, COLUMNS[i]));
      // the times of event 31, in its row and in its block, lit as "heure" is read
      s.stamps = [...table.querySelectorAll('.stamp')].filter(e => e.textContent.includes(EVENTS[OPEN].time));
      // video annotations over the UI: the open row's UV tint and the frame round the row and its expansion
      s.tint = E(table, '', '', {
        left: 0, top: rowTop(OPEN) + 'px', width: CONTENT_W + 'px', height: PAGE.rowH + 'px',
        background: `rgba(${RGB.uv},.2)`,
      });
      s.focus = E(table, '', '', {
        left: 0, top: rowTop(OPEN) + 'px', width: CONTENT_W + 'px', boxSizing: 'border-box',
        border: `3px solid ${C.uv}`, borderRadius: '6px',
      });
      s.frame = makeFrame(s.win);

      // the line from the card's highlighted row to event 31, level with both
      s.svg = svgLayer(root);
      s.line = path(s.svg, `M ${CARD.x + CARD_W * ZOOM / 2} ${LINE_Y} H ${TABLE_LEFT}`, C.uv, 3, false);
      // the stamp, its rings, and its neon flash over the whole stage, outside the camera
      s.stamp = makeStamp(root);
      s.rings = makeRipples(root, 2, RGB.neon);
      s.flash = E(stage, '', '', { width: '2400px', height: '1400px', background: C.neon });
    },
    update(t, c, s) {
      const card = s.history;
      // chapter 1 as it ends: every element at its final state, then this scene moves them
      TEMPORAL_SCENE.update(TEMPORAL_SCENE.dur, TEMPORAL_SCENE.cues, s.chapter1);

      // once the subtitle has named the decision, the event expands and the camera pushes in; then the Input, the
      // Result and the time light up in turn, each held LIT_HOLD seconds so its key line reads; then AUDITABLE slams
      // in
      const openAt = c[0] + readAt('décision') + 0.4;
      const inputAt = openAt + PUSH.at + PUSH.d;
      const litAt = [inputAt, inputAt + LIT_HOLD, inputAt + 2 * LIT_HOLD];
      const stampAt = litAt[2] + 0.7;

      // the camera: wide as chapter 1 ends, then the push-in onto the window as the event expands; the stamp jolts
      // it. The default fade-out plays the zoom-through into chapter 3.
      const push = P(t, openAt + PUSH.at, PUSH.d);
      const framing = shot(t, WIDE_SHOT, [[openAt + PUSH.at, ...PUSH_SHOT, PUSH.d]]);
      const [jx, jy] = shake(t, stampAt + 0.18, 7, 0.35);
      setCamera(s.cam, t, this.dur, { ...framing, dx: framing.dx + jx, dy: framing.dy + jy, enter: 1 });

      // the hard cut's follow-through: chapter 1 slides out to the left as the Event History card travels into
      // place, shedding the tags, the crash marks and the TICKET RÉSOLU chip of chapter 1, then narrowing to its
      // rows once they are gone
      const travel = P(t, 0.15, 1.5);
      s.layer.style.transform = `translateX(${-Math.round(1100 * P(t, 0.1, 1.2, easeIn))}px)`;
      s.layer.style.opacity = 1 - P(t, 0.25, 0.9);
      const width = Math.round(lerp(FROM.w, CARD_W, P(t, 0.6, 0.9)));
      card.style.width = width + 'px';
      card.scan.style.width = width - 36 + 'px';
      // the card and the line leave the shot as the camera pushes in: out of focus
      const offShot = lerp(1, OFF_SHOT, push);
      place(card, lerp(FROM.x, CARD.x, travel), lerp(FROM.y, CARD.y, travel), lerp(1, ZOOM, travel), offShot);
      const shed = 1 - P(t, 0.15, 0.4);
      card.tags.forEach(tag => tag.style.opacity = shed);
      card.kept.style.opacity = shed;
      card.cut.style.opacity = shed;
      card.done.style.opacity = shed;

      // the Web UI window slides in from the right, the way the card travels, onto whole pixels
      const winIn = P(t, 1.1, 0.9, easeOut);
      place(s.win, WIN.left + WIN.w / 2 + Math.round(240 * (1 - winIn)), WIN.top + WIN.h / 2, 1, winIn);

      // once the card rests, the highlight scans its rows down to the decision and stays there; as "décision" is
      // read, the other rows dim and the line ties the decision to event 31, which expands
      const scanned = [0, 1, 2, 3, 4].findLastIndex(i => t >= 2.1 + i * 0.25);
      scanRow(card, Math.min(scanned, LIT_ROW));
      const dim = 1 - 0.55 * P(t, openAt, 0.5);
      card.rows.forEach((row, i) => row.style.opacity = i === LIT_ROW ? 1 : dim);
      draw(s.line, P(t, openAt, 0.5, easeOut), offShot);
      const marked = P(t, openAt + 0.4, 0.3);
      s.tint.style.opacity = marked;
      const expandedH = Math.round(EXPANDED_H * P(t, openAt + 0.5, 0.8));
      s.expanded.style.height = expandedH + 'px';
      setHtml(s.chevron, uiIcon(expandedH > 0 ? 'chevronUp' : 'chevronDown', 16, UI.dim, 2));
      s.below.style.transform = `translateY(${expandedH}px)`;
      // a row pushed out of the table is hidden, not only clipped
      s.belowRows.forEach((row, k) => row.style.opacity = rowTop(OPEN + 1 + k) + expandedH < TABLE_H ? 1 : 0);
      s.focus.style.height = PAGE.rowH + expandedH + 'px';

      // the Input, then the Result light up in UV, a scan band sweeping each from top to bottom; then the times of
      // event 31
      s.payloads.forEach((box, i) => {
        const lit = P(t, litAt[i], 0.4);
        box.style.boxShadow = `inset 0 0 0 ${lit > 0.5 ? 2 : 1}px ${lit > 0.5 ? C.uv : UI.jsonEdge},`
          + (glowShadow(RGB.uv, lit, { blur: 24, alpha: 0.5 }) || '0 0 0 transparent');
        const sweep = P(t, litAt[i], 0.8, linear);
        box.sweep.style.transform = `translateY(${Math.round(lerp(-60, BOX_H, sweep))}px)`;
        box.sweep.style.opacity = sweep > 0 && sweep < 1 ? 1 : 0;
      });
      const timeLit = P(t, litAt[2], 0.4);
      s.stamps.forEach(e => e.style.background = `rgba(${RGB.uv},${(0.55 * timeLit).toFixed(3)})`);

      // the strong moment: AUDITABLE slams onto the event like a stamp (from 2.6 times its size, tilted), the
      // frame round the event turns neon, a neon flash and rings burst from the stamp, and the camera jolts
      // the stamp's center on the stage: from the Input box's lower right corner
      const input = COLUMNS[0];
      const boxRight = TABLE_LEFT + input.left + input.w - BLOCK.inset;
      const boxBottom = WIN.top + PAGE.tableTop + EXPANDED_TOP + BOX_TOP + BOX_H;
      const stampX = boxRight - STAMP.right - s.stamp.offsetWidth / 2;
      const stampY = boxBottom - STAMP.bottom - s.stamp.offsetHeight / 2;
      const fall = P(t, stampAt, 0.18, easeIn);
      place(s.stamp, stampX, stampY, lerp(2.6, 1, fall), P(t, stampAt, 0.09, linear), lerp(-14, STAMP.tilt, fall));
      const glow = fall >= 1 ? 1 - P(t, stampAt + 0.18, 0.9) : 0;
      s.stamp.style.boxShadow = glowShadow(RGB.neon, Math.max(glow, 0.35 * fall), { blur: 30, alpha: 0.7 });
      const audited = P(t, stampAt + 0.18, 0.2);
      s.focus.style.opacity = marked;
      s.focus.style.borderColor = audited > 0.5 ? C.neon : C.uv;
      s.focus.style.boxShadow = glowShadow(RGB.neon, audited, { blur: 30, alpha: 0.35 });
      placeFlash(s.flash, t, stampAt + 0.18, 0.13);
      placeRipples(s.rings, t, stampAt + 0.18, stampX, stampY, 160, 560, { d: 0.8, step: 0.15 });
    }
  });
}
