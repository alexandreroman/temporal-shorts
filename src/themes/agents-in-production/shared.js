// ===================== Agents IA en production helpers (shared by the scenes of this theme)
// The video text is French (Tech.Rocks Paris): labels below are French, with a no-break space (\u00a0) before ":"
// and a narrow no-break space (\u202f) before "?", "!" and ";".

// ---------- the running example: a customer support agent handles ticket #4821, a refund request of 89 €
// Each step: its tile icon and label, its action, then the tool it calls and that tool's result (as LUNCH_STEPS)
const TICKET_STEPS = [
  { icon: 'ticket', label: 'Ticket', action: 'Lire le ticket', tool: 'Ticket',
    result: 'remboursement de 89\u00a0€' },
  { icon: 'box', label: 'Commande', action: 'Vérifier la commande', tool: 'Commande', result: 'livrée, éligible' },
  { icon: 'coin', label: 'Remboursement', action: 'Rembourser', tool: 'Paiement', result: '89\u00a0€ remboursés' },
  { icon: 'mail', label: 'Réponse', action: 'Répondre', tool: 'E-mail', result: 'réponse envoyée' },
];
// The agent's Event History: the LLM call of each step (its action, lowercase), then its tool result. Rows alternate
// as in LUNCH_HISTORY, so isLLMRow() (src/shared.js) tells the LLM rows
const TICKET_HISTORY = TICKET_STEPS.flatMap(step => [
  `Appel LLM\u00a0: ${step.action[0].toLowerCase()}${step.action.slice(1)}`, `${step.tool}\u00a0: ${step.result}`,
]);
// The refund the customer asks for, in euros
const REFUND = 89;

// ---------- labels of the crash and the takeover in chapter 1
const INSTANCE_NAMES = { a: 'INSTANCE A', b: 'INSTANCE B' };
const NEW_INSTANCE = 'Nouvelle instance';
// The status of instance A while it runs the agent, then once it has crashed
const RUNNING_STATUS = "EXÉCUTE L'AGENT";
const CRASHED_STATUS = 'CRASH';

// ---------- context panel and blocks, as in durable-ai-agents
// Context blocks: left-aligned in the context panel, `margin` px from its left edge, `gap` px apart (see memSlotX)
const MEM_BLOCK = { w: 76, h: 56, margin: 20, gap: 12 };
// The context panel (makeMemory), in French: "Contexte", "VIDE" once a crash wipes it
const makeContext = (p, w, h) => makeMemory(p, w, h, { label: 'Contexte', emptyText: 'VIDE' });
// n context blocks of the ticket, one per row of TICKET_HISTORY, each showing its step's icon
const makeTicketBlocks = (p, n) => makeMemBlocks(p, n, MEM_BLOCK.w, MEM_BLOCK.h, { steps: TICKET_STEPS });

// ---------- counters
// LLM calls billed: a counter tile with a strip of 8 cells, one per call; w: width in px, 330 or more for the strip
// to fit
function makeBill(p, w = 380) {
  const e = makeCounter(p, 'Appels LLM facturés', w, { h: 200 });
  const cell = `<i style="display:block;width:30px;height:16px;background:rgba(${RGB.ink},.08);`
    + 'border-radius:3px"></i>';
  e.insertAdjacentHTML('beforeend',
    `<div class="sq" style="display:flex;gap:6px;margin-top:10px">${cell.repeat(8)}</div>`);
  e.cells = e.querySelectorAll('.sq i');
  return e;
}
// n calls billed, one UV cell each; note: the neon text next to the number (e.g. "RIEN DE REFACTURÉ")
function setBill(b, n, note) {
  setCounter(b, n, note, { noteColor: C.neon, numColor: C.ink });
  b.cells.forEach((q, i) => q.style.background = i < n ? C.uv : `rgba(${RGB.ink},.08)`);
}
// The customer's refund, on the scene's REMBOURSEMENTS counter tile (makeCounter, its note under the amount):
// refunded, whether it is made yet; note: the neon text under the amount (e.g. "UNE SEULE FOIS")
function setRefunds(e, refunded, note) {
  setCounter(e, `${refunded ? REFUND : 0}\u00a0€`, note, { noteColor: C.neon, numColor: C.ink });
}

// ---------- the crash and the takeover of chapter 1 (adapted from durable-ai-agents' placeTakeover)
// Instance A runs the agent from runAt, crashes at crashAt (CRASH, a red context panel, VIDE from emptyAt), shaken by
// [sx, sy], then leaves like a dead machine from aDrop: it greys, drops and fades out with its context panel. A new
// copy, instance B, slides in to the same place at bIn, the panel with it. The scene sets B's status.
// s: the scene's instance panels A and B, its context panel mem and blocks mblocks. app, mem: the centers of the
// instance and context panels, mem.w the context panel's width and mem.slotY the line of its blocks. aIn: A's pop-in
// (a backPop); memIn: the context panel's fade-in; blockA(i): [grow, fall] of A's block i; blockB(i): the grow of B's.
// Returns B's arrivingInstance: its dx moves what slides in with it.
function placeTakeover(s, t, opts) {
  const { app, mem, shake: [sx, sy], aIn, runAt, crashAt, emptyAt, aDrop, bIn, memIn, blockA, blockB } = opts;
  const dead = t >= crashAt;
  const leave = leavingInstance(t, aDrop);
  place(s.A, app.x + sx, app.y + sy + leave.dy, aIn.s, aIn.o * leave.o);
  if (dead) setAppStatus(s.A, CRASHED_STATUS, 'crashed');
  else setAppStatus(s.A, RUNNING_STATUS, t >= runAt ? 'running' : 'idle');
  const arrive = arrivingInstance(t, bIn);
  place(s.B, app.x + arrive.dx, app.y, 1, arrive.o);
  // the context panel moves with the instance on screen (A, then B), so it never floats without its app
  const rider = takeoverRider(t, aDrop, bIn, [sx, sy]);
  place(s.mem, mem.x + rider.dx, mem.y + rider.dy, 1, memIn * rider.o);
  s.mem.style.borderColor = dead && !rider.onB ? C.red : C.line;
  s.mem.empty.style.opacity = rider.onB ? 0 : P(t, emptyAt, 0.4);
  s.A.style.filter = rider.grey;
  s.mem.style.filter = rider.grey;
  // the blocks of A have all fallen before A leaves
  s.mblocks.forEach((b, i) => {
    const x = memSlotX(mem.x - mem.w / 2, i, MEM_BLOCK);
    if (rider.onB) {
      placeMemBlock(b, x, mem.slotY, blockB(i), 0);
    } else {
      const [grow, fall] = blockA(i);
      placeMemBlock(b, x, mem.slotY, grow, fall, { dx: sx, dy: sy });
    }
  });
  return arrive;
}

// ---------- effects
// A "slam" (chapters 1 and 3): the element drops onto its place from `from` times its size within d seconds (easeIn),
// already opaque halfway, then a glow (0 to 1) fades out over 0.7 s after the hit. Returns { s, o, glow }.
function slam(t, at, from = 1.9, d = 0.2) {
  const p = P(t, at, d, easeIn);
  return { s: lerp(from, 1, p), o: P(t, at, d / 2, linear), glow: p >= 1 ? 1 - P(t, at + d, 0.7) : 0 };
}
