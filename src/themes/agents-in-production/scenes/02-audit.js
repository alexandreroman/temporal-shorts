// ===================== 2. AN AUDITABLE AGENT
// Chapter 1's Event History, read as an audit trail in the Temporal Web UI, in the thread language of the theme's
// shared.js. The scene opens on chapter 1's last frame (a hard cut, see TEMPORAL_SCENE). The app side recedes: the
// thread and its nodes drift up, shrink, blur and dim, the counters slide out to the left; the Event History
// necklace comes forward to the middle of the frame. A magnifier lens, a ring of light with a handle, glides along
// the beads, each one larger through its glass, and stops on the fifth, the LLM call that decided the refund. The
// bead enlarges through the lens as the lens lifts off to the left and the necklace sinks away; then the bead opens
// into the Temporal Web UI window (dark mode), the real product UI: it flies out of the lens tilted in 3D and
// settles flat on the right. A link of light ties the bead to the same event in the UI:
// event 31 of the Workflow support-ticket-4821, the Activity Task Completed of its callLlm Activity, which expands
// as in the real UI: event 29 with the call's Input (the customer's message, the ticket, the tools the agent may
// call), beside event 31 with its Result (the refund_payment tool call the LLM decided).
// Camera (one direction, always closer): a slow creep toward the lens while it glides, then a push-in onto the
// window, which fills the content frame so the JSON reads large; the lens and the link, out of shot, dim. As the
// second subtitle names the LLM calls, the Input lights up, then the Result with the event's times as it says why
// (a scan sweeps each payload), each held to read, then AUDITABLE slams onto the event like a stamp, with
// a neon flash and rings. The default fade-out plays the camera zoom-through (setCamera) into chapter 3.
// Structure, wording and colors of the window follow the real Web UI (2.54.1), with fewer fields, so the text stays
// readable on video; the UI text and the JSON stay in English, as in the product, but for the customer's own message.
// The block keeps every name declared in this file local to this scene.
{
  // The beats keyed to the subtitles, as fractions of their time on screen (beatAt(), shared.js): the lens finds the
  // audited bead a little before DECISION_AT of the first subtitle, as it names the agent's decisions; the Result
  // lights up at WHY_AT of the second, as it says why the agent decided
  const DECISION_AT = 0.53;
  const WHY_AT = 0.66;
  // The customer's own message, in the call's Input: the only text of the Web UI window in the video's language
  const CUSTOMER_MESSAGE = "Hi, I'd like a refund for order A-1042.";

  // Chapter 1, already defined (its script comes first): this scene builds its composition and draws it as it ends,
  // with chapter 1's own build() and update(), so the first frame matches chapter 1's last one exactly; chapter 1
  // has no fade-out and this scene no fade-in
  const TEMPORAL_SCENE = scenes.find(sc => sc.chapter === 1);
  // The bead under audit: the LLM call of the step Refund (TICKET_STEPS), the agent's decision to refund
  const AUDITED = 4;

  // ---------- chapter 1's composition, split in three groups that move apart
  // The app side recedes: it drifts RECEDE.dy px up, shrinks to RECEDE.k round the stage center, blurs and dims to
  // RECEDE.dim (still there, out of focus), then fades out as the lens lifts off. The counters slide COUNTERS.dx px
  // to the left and fade out.
  const RECEDE = { at: 0.1, d: 1.3, dy: -79, k: 0.85, blur: 4, dim: 0.14 };
  const COUNTERS = { at: 0.1, d: 0.9, dx: -200 };
  // The necklace comes forward: its middle (necklaceMiddle()) moves to FORWARD.to as it grows to FORWARD.k. With the
  // receding app side above it and its label and note under it, the composition centers on the frame's middle as the
  // lens reaches the audited bead, x 120-1800 wide while the camera creeps (CREEP), the lens 69 px under the app side
  const FORWARD = { at: 0.15, d: 1.3, k: 1.12, to: [978, 591] };
  // as the lens lifts off, the necklace sinks SINK.dy px, shrinks by SINK.k and fades out within SINK.d seconds
  const SINK = { d: 0.8, dy: 60, k: 0.12 };

  // ---------- the magnifier lens: its glass `d` px wide in a ring of light `ring` px thick, its handle `handle` px,
  // down and to the right; through it the beads read `zoom` times larger, and the audited bead, once the lens lifts
  // off, `big` times its size. It pops in on bead 0 at LENS_IN, glides from GLIDE_AT along the necklace and comes to
  // rest on the audited bead a little before DECISION_AT of the first subtitle, where it holds LENS_HOLD seconds (see
  // update).
  const LENS = { d: 200, ring: 4, handle: { w: 18, h: 96 }, zoom: 1.8, big: 2.9 };
  const LENS_IN = 1.2;
  const GLIDE_AT = 1.3;
  const LENS_HOLD = 0.6;

  // ---------- layout, in whole pixels on the stage (no shift)
  // The Web UI window (x 628-1800, y 244-796, centered on y 520, which the creep shot frames on the frame's middle,
  // y 515): a collapsed sidebar, icons only, then the page, whose parts span CONTENT_W px from `pad` px inside it.
  // Its size is set by the final push-in (PUSH_SHOT): 1.32 times larger, it fills the content frame (screen y
  // 151-879), and the JSON's 14 px read as 18.5 px. Its height: the table's top (PAGE.tableTop), the table (TABLE_H,
  // 438) and 14 px under it.
  const WIN = { left: 628, top: 244, w: 1172, h: 552, side: 52, pad: 20 };
  const CONTENT_W = WIN.w - WIN.side - 2 * WIN.pad; // 1080
  const TABLE_LEFT = WIN.left + WIN.side + WIN.pad; // 700, where the link ends
  // the page, tops from the window's top: the title row, the tabs and the event table (head band, then the rows)
  const PAGE = { titleTop: 12, titleH: 34, tabsTop: 56, tabsH: 34, tableTop: 100, headH: 30, rowH: 32 };
  // the event table's columns, from its left edge
  const COL = { id: 14, time: 84, type: 300, details: 600 };
  // The expanded event: two blocks side by side, event 29 (Input) on the left, event 31 (Result) on the right, split
  // at `split` px. Each block: its title (event ID and type), a line with its time (and a field), then its payload's
  // label and a JSON box of `lineH` px lines, `boxPad` px inside it; `inset` px inside its column.
  const BLOCK = { padTop: 8, titleH: 22, gap: 6, metaH: 20, metaGap: 6, labelH: 16, labelGap: 4, lineH: 17, boxPad: 8,
    boxPadX: 12, padBottom: 8, inset: 14, split: 700, font: 14 };

  // ---------- camera: wide (the stage at rest, as chapter 1 ends), a slow creep toward the lens while it glides,
  // then the push-in, centered on the window: it starts PUSH.at seconds after the event starts to open and lasts
  // PUSH.d seconds
  const WIDE_SHOT = [960, 515, 1];
  const CREEP_SHOT = [1000, 520, 1.03];
  const CREEP = { at: 1.2, d: 3.0 };
  const PUSH_SHOT = [WIN.left + WIN.w / 2, WIN.top + WIN.h / 2, 1.32];
  const PUSH = { at: 0.3, d: 1.2 };
  // how long the Result stays lit before the stamp starts, at least, so that the key line of its JSON reads on a big
  // screen; the Input lights up INPUT_AFTER seconds after the second subtitle starts, as it names the LLM calls
  const RESULT_HOLD = 1.5;
  const INPUT_AFTER = 0.05;

  // Colors sampled from the real Web UI (dark mode), as in durable-execution's Web UI chapter
  const UI = {
    ...WEB_UI, head: '#222222', altRow: '#1D1D1D', rule: '#343332', cardEdge: '#2E2D2C', text: '#FBFBFA',
    dim: '#C3C2BB', link: '#8DA4EF', navActive: '#1C202D', primary: '#3A5BC7', outline: '#334CA2',
    tabLine: '#3952A8', chip: '#2A2A2A', valueChip: '#1D1D1D', valueEdge: '#373635',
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
        ['"content": "{message}",', 3],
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


  // AUDITABLE, stamped on the Input box, centered in its free space: right of its short lines (from line `fromLine`,
  // after the customer's message) and under the message, so it covers no text and keeps clear of the box's edges;
  // tilted `tilt` degrees. Its slam, from the stamp's start: it shows `from` times its size, tilted `fromTilt`
  // degrees, and rears back to `rear` times its size over `anticipate` seconds, then falls onto the box over `fall`
  // seconds, landing a touch past its tilt, which settles over `settle` seconds as it squashes; the neon flash, the
  // rings and the camera's jolt burst as it lands. It then holds `hold` seconds before the zoom-through out. Its slam
  // starts no earlier than `beforeEnd` seconds before the second subtitle ends.
  const STAMP = {
    fromLine: 5, tilt: -6, from: 2.2, rear: 2.35, fromTilt: -16, anticipate: 0.2, fall: 0.5, overshoot: 3,
    settle: 0.3, hold: 1.6, beforeEnd: 0.2,
  };
  // the width of a character of the JSON's monospaced font
  const MONO_CH = 0.6 * BLOCK.font;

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
  // a time that lights up with the Result: its background turns UV (see update)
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
    // the product's UI stays in English in every language (the customer's message aside, see jsonLine)
    win.setAttribute('translate', 'no');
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

  // One line of a JSON box, in the UI's colors: keys in its link blue, the rest in white; {message} stands for the
  // customer's message, translated
  const jsonLine = ([text, depth]) => `<div style="height:${BLOCK.lineH}px;padding-left:${depth * 2}ch;`
    + 'white-space:pre">' + text.replace(/^("[^"]+")(:)/, `<span style="color:${UI.link}">$1</span>$2`)
      .replace('{message}', tr(CUSTOMER_MESSAGE)) + '</div>';

  // One block of the expanded event, in its column: title, time and field, then the payload's label and its JSON
  // box, which holds a scan band (box.sweep) that sweeps it as it lights up. Returns the box.
  const makeBlock = (parent, block, { left, w }) => {
    const { padTop, titleH, gap, metaH, metaGap, labelH, inset, font, boxPad, boxPadX } = BLOCK;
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
      boxSizing: 'border-box', padding: `${boxPad}px ${boxPadX}px`, fontSize: font + 'px',
      lineHeight: BLOCK.lineH + 'px', background: UI.json, borderRadius: '4px',
      boxShadow: `inset 0 0 0 1px ${UI.jsonEdge}`, overflow: 'hidden', opacity: 1,
    });
    box.sweep = E(box, '', '', {
      left: 0, width: '100%', height: '60px',
      background: `linear-gradient(180deg, rgba(${RGB.uv},0), rgba(${RGB.uv},.45) 70%, rgba(${RGB.violet},.7))`,
    });
    return box;
  };

  // AUDITABLE, a neon stamp: a check and the word, framed, on the dark of the UI so the JSON under it never shows; on
  // the camera layer, so nothing clips it as it slams in
  const makeStamp = root => E(root, `${ICON('check', 26, C.neon, 2.8)}<span>${tr('AUDITABLE')}</span>`, 'mono', {
    display: 'flex', alignItems: 'center', gap: '10px', whiteSpace: 'nowrap',
    padding: '8px 16px 8px 12px', fontSize: '24px', fontWeight: 700, letterSpacing: '.14em', color: C.neon,
    background: UI.json, border: `3px solid ${C.neon}`, borderRadius: '6px',
  });

  // ---------- the lens
  // Where the lens rests once lifted off the necklace: level with event 31 of the window, so the link between the
  // audited bead and the event stays level, and as far from the frame's left edge as the window is from its right
  // one under the creep shot (136 px); the link runs from the lens's ring to the table
  const LINE_Y = WIN.top + PAGE.tableTop + rowTop(OPEN) + PAGE.rowH / 2;
  const ANCHOR = [304, LINE_Y];
  const LINK_LEFT = ANCHOR[0] + LENS.d / 2 + LENS.ring + 4;
  // The middle of chapter 1's necklace, read from its layout (FIL): from the clasp's left edge to its last bead's
  // ring (the string fades out beyond it), so the necklace comes forward symmetric about x 960; from the clasp's top
  // to 60 px under the string's lowest point, so the beads, which the lens glides along, come forward to the middle
  // of the frame, the label and the note hanging lower, clear of the lens
  const necklaceMiddle = neck => {
    const claspHalf = parseFloat(neck.clasp.style.width) / 2;
    const left = neck.claspAt[0] - claspHalf, top = neck.claspAt[1] - claspHalf;
    const right = neck.slots[neck.slots.length - 1][0] + BEAD.ring / 2;
    const bottom = neck.y + neck.sag + 60;
    return [Math.round((left + right) / 2), Math.round((top + bottom) / 2)];
  };
  // the window's center at rest, where it flies to from the lens
  const WIN_CENTER = [WIN.left + WIN.w / 2, WIN.top + WIN.h / 2];

  // The lens: its glass, a dark disc that clips what it magnifies (a copy of the necklace's string and a copy of each
  // bead, then a sheen), the ring of light round it and its handle. Place it with placeLens(), fill its glass with
  // placeLensView().
  const makeLens = root => {
    const { d, ring, handle } = LENS;
    const lens = {};
    lens.glass = E(root, '', '', {
      width: d + 'px', height: d + 'px', borderRadius: '50%', overflow: 'hidden',
      background: `radial-gradient(circle at 50% 42%, #221C33 0%, ${C.bg} 72%)`,
    });
    lens.svg = document.createElementNS(SVGNS, 'svg');
    lens.svg.setAttribute('width', d);
    lens.svg.setAttribute('height', d);
    lens.svg.classList.add('layer');
    lens.glass.appendChild(lens.svg);
    lens.string = path(lens.svg, 'M 0 0', C.slate, 2, false);
    lens.string.setAttribute('stroke-opacity', 0.7);
    lens.beads = Array.from({ length: TICKET_EVENTS },
      (_, i) => makeBead(lens.glass, TICKET_STEPS[Math.floor(i / 2)].icon, isLLMRow(i)));
    E(lens.glass, '', '', {
      width: d + 'px', height: d + 'px', borderRadius: '50%', opacity: 1,
      background: `radial-gradient(circle at 32% 26%, rgba(${RGB.ink},.14) 0%, rgba(${RGB.ink},0) 34%)`,
    });
    lens.ring = E(root, '', '', {
      width: d + 2 * ring + 'px', height: d + 2 * ring + 'px', borderRadius: '50%', boxSizing: 'border-box',
      border: `${ring}px solid ${C.ink}`,
    });
    lens.handle = E(root, '', '', {
      width: handle.w + 'px', height: handle.h + 'px', borderRadius: handle.w / 2 + 'px',
      background: `linear-gradient(180deg, ${C.violet}, ${C.uv})`,
      boxShadow: glowShadow(RGB.violet, 1, { blur: 22, alpha: 0.6 }),
    });
    return lens;
  };
  // Places the lens centered on (x, y), at scale s and opacity o; its ring glows violet, and flares UV with `flare`
  // (0 to 1)
  const placeLens = (lens, x, y, s, o, flare) => {
    place(lens.glass, x, y, s, o);
    place(lens.ring, x, y, s, o);
    lens.ring.style.boxShadow = [glowShadow(RGB.violet, 1, { blur: 26, spread: 2, alpha: 0.75 }),
      `inset ${glowShadow(RGB.violet, 1, { blur: 18, alpha: 0.5 })}`,
      glowShadow(RGB.uv, flare, { blur: 60, spread: 16, alpha: 0.9 })].filter(Boolean).join(',');
    // the handle, out of the ring at 45 degrees down and to the right
    const reach = (LENS.d / 2 + LENS.ring + LENS.handle.h / 2 - 6) * s * Math.SQRT1_2;
    place(lens.handle, x + reach, y + reach, s, o, -45);
  };
  // Fills the glass of a lens centered on `center`: what lies under it, `zoom` times larger. toStage maps a point of
  // chapter 1's stage to this scene's (the necklace's current place); beads are chapter 1's beads, whose saved look
  // their copies take; `k` the necklace's current scale. Once locked, as the lens lifts off, the audited bead stays
  // in the middle of the glass and grows to LENS.big times its size (lift, 0 to 1), while the rest fades out (rest,
  // 0 to 1). flare: the audited bead's UV flare.
  const placeLensView = (lens, neck, beads, toStage, k, center, { locked, lift, rest, flare }) => {
    const { d, zoom, big } = LENS;
    const [cx, cy] = center;
    const local = ([x, y]) => [d / 2 + (x - cx) * zoom, d / 2 + (y - cy) * zoom];
    lens.beads.forEach((copy, i) => {
      const bead = beads[i];
      const [sx, sy] = toStage(neck.slots[i]);
      const audited = i === AUDITED;
      const [lx, ly] = audited && locked ? [d / 2, d / 2] : local([sx, sy]);
      const scale = audited ? lerp(k * zoom, big, lift) : k * zoom;
      // a copy that cannot show through the glass stays hidden: the layout check ignores overflow:hidden
      const inside = Math.hypot(lx - d / 2, ly - d / 2) < d / 2 + BEAD.ring * scale / 2;
      place(copy, lx, ly, scale, inside ? (audited ? 1 : rest) : 0);
      copy.ring.style.opacity = bead.ring.style.opacity;
      copy.ring.style.borderColor = bead.ring.style.borderColor;
      const glow = audited ? glowShadow(RGB.uv, flare, { blur: 36, spread: 10, alpha: 0.95 }) : '';
      copy.style.boxShadow = [bead.style.boxShadow, glow].filter(Boolean).join(',');
    });
    // the string, sampled across the glass's width only, so the path stays inside the glass (the layout check
    // measures a path's whole geometry)
    const { x0, x1 } = neck;
    const half = d / 2 / zoom;
    const toNeckX = sx => (sx - toStage([960, 540])[0]) / k + 960;
    const from = clamp(toNeckX(cx - half), x0, x1), to = clamp(toNeckX(cx + half), x0, x1);
    if (to - from < 1 || rest <= 0) {
      lens.string.style.opacity = 0;
      return;
    }
    const points = Array.from({ length: 13 }, (_, i) => local(toStage(neck.atX(lerp(from, to, i / 12)))));
    setD(lens.string, points.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' '));
    lens.string.setAttribute('stroke-width', (2 * k * zoom).toFixed(2));
    lens.string.style.opacity = rest;
  };

  // Places an element centered on (x, y) at scale s and opacity o, turned ry degrees round its vertical axis and rx
  // round its horizontal one, in perspective: the window flying out of the lens
  const placeTilted = (e, x, y, s, o, ry, rx) => {
    e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) perspective(1600px) `
      + `rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) scale(${s.toFixed(4)})`;
    e.style.opacity = clamp(o);
    e.style.visibility = o <= 0.001 ? 'hidden' : 'visible';
  };

  // The necklace's shot, as a transform of its group: forward (0 to 1) brings its middle ([x, y], necklaceMiddle())
  // to FORWARD.to at FORWARD.k times its size, sink (0 to 1) takes it SINK.dy px lower and SINK.k smaller. Returns
  // { k, dx, dy } for setGroupTransform(), its offsets in whole pixels.
  const necklaceShot = ([mx, my], forward, sink) => ({
    k: lerp(1, FORWARD.k, forward) - SINK.k * sink,
    dx: Math.round(forward * (FORWARD.to[0] - 960 - (mx - 960) * FORWARD.k)),
    dy: Math.round(forward * (FORWARD.to[1] - 540 - (my - 540) * FORWARD.k) + SINK.dy * sink),
  });
  // Where a point [x, y] of chapter 1's stage shows through a group transform { k, dx, dy } (round the stage center)
  const mapShot = ({ k, dx, dy }, [x, y]) => [960 + (x - 960) * k + dx, 540 + (y - 540) * k + dy];

  // A transform of a group of chapter 1's composition: moved by (dx, dy) and scaled by k round the stage center;
  // none at rest, so the first frame draws exactly as chapter 1's last one
  const setGroupTransform = (e, dx, dy, k) => {
    e.style.transform = dx || dy || k !== 1 ? `translate(${dx}px,${dy}px) scale(${k})` : '';
  };

  scene({
    chapter: 2, title: 'An auditable agent',
    fadeIn: 0,
    // the subtitle starts as chapter 1's composition moves apart, so the lens has time to glide to the audited bead
    pre: 0.6,
    // the first subtitle holds while the window opens and the camera pushes in; over the second the Input, then the
    // Result light up; AUDITABLE then lands, and the stamped event holds STAMP.hold seconds before the zoom-through
    // into chapter 3
    subs: [
      { text: "In the Temporal <b>UI</b>, you can trace each of the agent's decisions, step by step." },
      // over the lit Input and Result: why the trail matters for an agent
      { text: 'Every <b>LLM</b> call is recorded there: you can see why the agent made its decision.', after: 2.0 },
    ],
    build(stage, s) {
      const root = s.cam = makeCamera(stage);
      // chapter 1's composition, in three groups that move apart: the app side (the thread, its nodes and light, the
      // resolved ticket), the counters, and the necklace on top, a camera of its own (its shot frames it)
      s.layer = E(root, '', '', { opacity: 1 });
      const ch1 = s.chapter1 = {};
      TEMPORAL_SCENE.build(s.layer, ch1);
      const necklaceParts = new Set([
        ch1.neckSvg, ch1.neck.clasp, ch1.neck.note, ...ch1.beads, ch1.runner, ch1.litSpark,
      ]);
      const counterParts = new Set([ch1.bill, ch1.refund]);
      const parts = [...ch1.cam.children];
      s.appSide = E(ch1.cam, '', '', { opacity: 1, transformOrigin: '960px 540px' });
      s.counters = E(ch1.cam, '', '', { opacity: 1 });
      s.necklace = makeCamera(ch1.cam);
      parts.forEach(part => {
        const group = necklaceParts.has(part) ? s.necklace : counterParts.has(part) ? s.counters : s.appSide;
        group.appendChild(part);
      });

      // the lens, its ripples (the audited bead found, the window bursting out)
      s.lens = makeLens(root);
      s.foundRings = makeRipples(root, 2, RGB.uv);
      s.openRings = makeRipples(root, 2, RGB.violet);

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
      // the times of event 31, in its row and in its block, lit with the Result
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

      // the link of light from the lens to event 31, level with both: a UV line over a blurred glow, and a spark
      // that runs ahead of it as it draws
      s.svg = svgLayer(root);
      s.svg.querySelector('defs').insertAdjacentHTML('beforeend', '<filter id="audit-link-blur" '
        + 'filterUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080"><feGaussianBlur stdDeviation="5"/>'
        + '</filter>');
      // the glow stops at the window's edge, clear of the sidebar's icons, which the line passes between
      s.linkGlow = path(s.svg, `M ${LINK_LEFT} ${LINE_Y} H ${WIN.left}`, C.violet, 10, false);
      const linkD = `M ${LINK_LEFT} ${LINE_Y} H ${TABLE_LEFT}`;
      s.linkGlow.setAttribute('filter', 'url(#audit-link-blur)');
      s.link = path(s.svg, linkD, C.uv, 3, false);
      s.linkSpark = makeSpark(root, 16, RGB.violet);
      // the stamp, its rings, and its neon flash over the whole stage, outside the camera
      s.stamp = makeStamp(root);
      s.rings = makeRipples(root, 2, RGB.neon);
      s.flash = E(stage, '', '', { width: '2400px', height: '1400px', background: C.neon });
    },
    update(t, c, s) {
      const ch1 = s.chapter1;
      // chapter 1 as it ends: every element at its final state, then this scene moves them
      TEMPORAL_SCENE.update(TEMPORAL_SCENE.dur, TEMPORAL_SCENE.cues, ch1);

      // the lens glides along the beads as the subtitle retraces the decisions and comes to rest on the audited bead
      // just before DECISION_AT; it lifts off, the window flies out of it, then event 31 opens and the camera pushes
      // in; the second subtitle lights the Input as it names the LLM calls, then the Result and the times at WHY_AT;
      // AUDITABLE starts its slam once the Result has held RESULT_HOLD seconds and the subtitle nears its end, landing
      // at landAt
      const [traceSub, whySub] = this.subs;
      const arriveAt = c[0] + beatAt(traceSub, DECISION_AT) - 0.3;
      const liftAt = arriveAt + LENS_HOLD;
      const openWinAt = liftAt + 0.45;
      const openAt = openWinAt + 0.8;
      const pushAt = openAt + PUSH.at;
      const inputAt = Math.max(pushAt + PUSH.d, c[1] + INPUT_AFTER);
      const resultAt = c[1] + beatAt(whySub, WHY_AT);
      const litAt = [inputAt, resultAt, resultAt];
      const stampAt = Math.max(resultAt + RESULT_HOLD, whySub.end - this.start - STAMP.beforeEnd);
      const landAt = stampAt + STAMP.anticipate + STAMP.fall;

      // the camera: wide as chapter 1 ends, a slow creep toward the lens, then the push-in onto the window as the
      // event expands; the stamp jolts it. The default fade-out plays the zoom-through into chapter 3.
      const push = P(t, pushAt, PUSH.d);
      const framing = shot(t, WIDE_SHOT, [[CREEP.at, ...CREEP_SHOT, CREEP.d], [pushAt, ...PUSH_SHOT, PUSH.d]]);
      const [jx, jy] = shake(t, landAt, 10, 0.45);
      setCamera(s.cam, t, this.dur, { ...framing, dx: framing.dx + jx, dy: framing.dy + jy, enter: 1 });

      // the hard cut's follow-through: the app side drifts up, shrinks, blurs and dims, and fades out as the lens
      // lifts off; the counters slide out to the left
      const recede = P(t, RECEDE.at, RECEDE.d);
      setGroupTransform(s.appSide, 0, Math.round(RECEDE.dy * recede), lerp(1, RECEDE.k, recede));
      s.appSide.style.filter = recede > 0 ? `blur(${(RECEDE.blur * recede).toFixed(2)}px)` : '';
      s.appSide.style.opacity = lerp(1, RECEDE.dim, recede) * (1 - P(t, liftAt, 0.6));
      const out = P(t, COUNTERS.at, COUNTERS.d);
      setGroupTransform(s.counters, Math.round(COUNTERS.dx * out), 0, 1);
      s.counters.style.opacity = 1 - out;

      // the necklace comes forward to the middle of the frame, then sinks away and fades as the lens lifts off
      const forward = P(t, FORWARD.at, FORWARD.d);
      const sink = P(t, liftAt, SINK.d);
      const middle = necklaceMiddle(ch1.neck);
      const { k, dx, dy } = necklaceShot(middle, forward, sink);
      setGroupTransform(s.necklace, dx, dy, k);
      s.necklace.style.opacity = 1 - sink;
      const toStage = point => mapShot({ k, dx, dy }, point);
      // the lens carries the audited bead away: the necklace's own bead hides under the glass as it lifts off
      if (t >= liftAt) ch1.beads[AUDITED].style.opacity = 0;

      // the lens: it pops in on the first bead, glides along the necklace to the audited bead, flares as it finds it,
      // then lifts off to its place left of the window; out of shot once the camera pushes in
      const neck = ch1.neck;
      const glide = P(t, GLIDE_AT, arriveAt - GLIDE_AT);
      const onNecklace = glide < 1
        ? toStage(neck.atX(lerp(neck.slots[0][0], neck.slots[AUDITED][0], glide)))
        : toStage(neck.slots[AUDITED]);
      const lift = P(t, liftAt, 0.8);
      // where the lens lifts off from: the audited bead, the necklace forward, before it sinks
      const [rx, ry] = mapShot(necklaceShot(middle, 1, 0), neck.slots[AUDITED]);
      const lensAt = lift >= 1 ? [...ANCHOR]
        : t < liftAt ? onNecklace : [lerp(rx, ANCHOR[0], lift), lerp(ry, ANCHOR[1], lift)];
      const lensPop = backPop(t, LENS_IN);
      const offShot = lerp(1, OFF_SHOT, push);
      const found = P(t, arriveAt, 0.1, linear) * (1 - P(t, arriveAt + 0.1, 0.8));
      const burst = P(t, openWinAt, 0.1, linear) * (1 - P(t, openWinAt + 0.1, 0.6));
      placeLens(s.lens, lensAt[0], lensAt[1], lensPop.s, lensPop.o * offShot, Math.max(found, burst));
      placeLensView(s.lens, neck, ch1.beads, toStage, k, lensAt, {
        locked: t >= liftAt, lift, rest: 1 - P(t, liftAt, 0.35), flare: Math.max(found, burst, 0.35 * lift),
      });
      placeRipples(s.foundRings, t, arriveAt, lensAt[0], lensAt[1], LENS.d, LENS.d + 200, { d: 0.8, step: 0.15 });
      placeRipples(s.openRings, t, openWinAt, ANCHOR[0], ANCHOR[1], LENS.d, LENS.d + 260, { d: 0.8, step: 0.15 });

      // the audited bead opens into the Web UI window: it flies out of the lens, tilted in perspective, and settles
      // flat in its place, on whole pixels
      const fly = P(t, openWinAt, 0.85, easeOut);
      const tilt = 1 - P(t, openWinAt + 0.15, 1.0);
      if (fly >= 1 && tilt <= 0) {
        place(s.win, WIN_CENTER[0], WIN_CENTER[1], 1, 1);
      } else {
        placeTilted(s.win, lerp(lensAt[0], WIN_CENTER[0], fly), lerp(lensAt[1], WIN_CENTER[1], fly),
          lerp(0.06, 1, fly), P(t, openWinAt, 0.12, linear), 30 * tilt, 8 * tilt);
      }

      // once the window has settled, the link of light ties the bead to event 31, which expands
      const linkDrawn = P(t, openAt, 0.5, easeOut);
      draw(s.link, linkDrawn, offShot);
      draw(s.linkGlow, linkDrawn, 0.6 * offShot);
      sparkOnPath(s.linkSpark, s.link, linkDrawn);
      const marked = P(t, openAt + 0.4, 0.3);
      s.tint.style.opacity = marked;
      const expandedH = Math.round(EXPANDED_H * P(t, openAt + 0.5, 0.8));
      s.expanded.style.height = expandedH + 'px';
      setHtml(s.chevron, uiIcon(expandedH > 0 ? 'chevronUp' : 'chevronDown', 16, UI.dim, 2));
      s.below.style.transform = `translateY(${expandedH}px)`;
      // a row pushed out of the table is hidden, not only clipped
      s.belowRows.forEach((row, i) => row.style.opacity = rowTop(OPEN + 1 + i) + expandedH < TABLE_H ? 1 : 0);
      s.focus.style.height = PAGE.rowH + expandedH + 'px';

      // the Input, then the Result light up in UV, a scan band sweeping each from top to bottom, the times of event
      // 31 with the Result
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

      // the strong moment: AUDITABLE rears back, then slams onto the event like a stamp (STAMP), the frame round the
      // event turns neon, a neon flash and rings burst from the stamp, and the camera jolts
      // the stamp's center on the stage: the middle of the Input box's free space
      const input = COLUMNS[0];
      const boxLeft = TABLE_LEFT + input.left + BLOCK.inset;
      const boxRight = boxLeft + input.w - 2 * BLOCK.inset;
      const boxTop = WIN.top + PAGE.tableTop + EXPANDED_TOP + BOX_TOP;
      const shortLines = BLOCKS[0].json.slice(STAMP.fromLine);
      const longest = Math.max(...shortLines.map(([text, depth]) => 2 * depth + text.length));
      const freeLeft = boxLeft + BLOCK.boxPadX + longest * MONO_CH;
      const freeTop = boxTop + BLOCK.boxPad + STAMP.fromLine * BLOCK.lineH;
      const stampX = Math.round((freeLeft + boxRight) / 2);
      const stampY = Math.round((freeTop + boxTop + BOX_H) / 2);
      const rear = P(t, stampAt, STAMP.anticipate, easeOut);
      const fall = P(t, stampAt + STAMP.anticipate, STAMP.fall, easeIn);
      const settle = P(t, landAt, STAMP.settle, easeOut);
      const stampScale = lerp(lerp(STAMP.from, STAMP.rear, rear), 1, fall) * swell(t, landAt - 0.1, -0.06);
      const landTilt = STAMP.tilt + STAMP.overshoot;
      const stampTilt = fall < 1 ? lerp(STAMP.fromTilt, landTilt, fall) : lerp(landTilt, STAMP.tilt, settle);
      place(s.stamp, stampX, stampY, stampScale, P(t, stampAt, 0.15, linear), stampTilt);
      const glow = fall >= 1 ? 1 - P(t, landAt, 1.2) : 0;
      s.stamp.style.boxShadow = glowShadow(RGB.neon, Math.max(glow, 0.35 * fall), { blur: 30, alpha: 0.7 });
      const audited = P(t, landAt, 0.2);
      s.focus.style.opacity = marked;
      s.focus.style.borderColor = audited > 0.5 ? C.neon : C.uv;
      s.focus.style.boxShadow = glowShadow(RGB.neon, audited, { blur: 30, alpha: 0.35 });
      placeFlash(s.flash, t, landAt, 0.15);
      placeRipples(s.rings, t, landAt, stampX, stampY, 160, 560, { d: 1.0, step: 0.18 });
    }
  });
}
