# Script and timeline: Agents IA en production

A French voice-over speaks every subtitle (see "Voice-over" below). Each
subtitle lasts as long as its voice clip, plus 0.2 s (`VOICE_PAD` in
`src/engine.js`), plus its `after` pause. Run `make timeline
THEME=agents-in-production` for the live values; the start times below
are a snapshot from 2026-11-02.

Each entry gives the subtitle start time and its exact text, then what the
voice says where it differs (`say`), then what the animation shows.

## Audience and goal

A tech audience at the Tech.Rocks event in Paris: developers, architects
and CTOs. The video shows the benefits of Temporal for AI agents in
production, light on technique, with no code on screen. It runs 60 s at
most, in three chapters paced so that every state reads: the time goes to
holds on the beats rather than to more topics.

The video text is French (subtitles, chapter titles, labels, title and end
cards), the one exception to the series' English rule; these docs, the
code and its comments stay English. Temporal, Workflow, Event History and
Worker stay English as proper names. French typography: a no-break space
before ":", a narrow no-break space before "?", "!" and ";".

Burned-in subtitles stay, for noisy rooms and booth screens without
sound; each subtitle is a short, complete spoken sentence, which the
voice speaks.

### Voice-over

The video plays on a big screen in a conference room, through the
venue's sound system (README.md, "Voice-over"):

- Voice: ElevenLabs voice `Xy5q4w05TJGcKXPWeWoz`, model `eleven_v4`,
  language `fr`, default seed, a serious and confident delivery set by
  an audio tag at the start of each `say` (`[serious]`,
  `[confident]`); `tempo: 1.08` (eleven_v4 ignores the API's speed), `trim:
  true`.
- Lexicon, whole words, the English terms respelled as a French
  developer says them: "LLM" as "elle elle aime", "Event History" as
  "Ivènnte Histori" (a French voice reads "Event" as the French
  "évent"), "timer" as "taïmeur" (else the French verb), "token" as
  "tokène". "Temporal" and "IA" need no entry.
- Music: an Eleven Music bed, prompt "Modern, confident, cinematic
  electronic underscore for a tech conference keynote video: warm
  pulsing synths, a subtle build, light and restrained percussion, no
  vocals, no lead melody competing with speech, a mono-safe mix";
  `level: -8` dB from the voice, ducked 6 dB under it, default fades
  (1 s in, 3 s out): audible in a hall.
- Master: -16 LUFS integrated, true peak under -1.5 dBTP, AAC 48 kHz,
  mono-safe (the venue may sum to mono).
- The beats keyed to a word use `spokenAt()` (the theme's `shared.js`):
  the word's time in its clip, measured on the clip, scaled to the
  clip's duration. Re-time them when a spoken text changes.
- The voice says what the screen shows, with its audio tag: the `say`
  lines below differ from the text by their tag only.

The home card is hidden: a French video in an English series stays
unlisted, reachable by its URL.

The running example: a customer support agent handles ticket #4821, a refund
request of 89 €. Four steps, "Lire le ticket", "Vérifier la commande",
"Rembourser" and "Répondre", each one LLM call then one tool call: eight events
in the Event History. With Temporal (ch1), a crash does not lose the agent's
progress: it resumes where it stopped, one refund, nothing redone or billed
twice. The same Event History (ch2) is the agent's audit trail in the Temporal
UI. The customer stays unnamed: the audience has no time to learn a name.

Every chapter shows Temporal at work: the video opens on the solution,
with no chapter on an agent without Temporal. The story is told in
events: each LLM call and each tool call is an event saved in the Event
History (ch1), the same events are the audit trail (ch2), and the
human approval is one more event, a Signal (ch3). The human validation
uses a second ticket, #5127, a refund of 1 200 €, above the agent's
500 € threshold: only the approval screen shows it, the subtitles name
the pattern (a human validation that may take days, the durable timer),
not the example.

There is no "What you can build" chapter and no recap: the video ends
on the human validation (ch3), whose thread runs on into the end card.

One visual language runs through the video, drawn on the starry sky: the
agent's execution is a thread of light through step nodes, and the Event
History a necklace of beads under it, outside the app. No panels, tiles
or grids: besides the status tags and stamps, the only boxes are two
screens, the real Temporal Web UI (ch2) and the approval screen (ch3).
Every composition is symmetric about x 960: the thread and the necklace
mirror each other, and the wings of chapter 3's sky balance each other.

### Sources

Third-party companies appear as text, never as logos. The pages below
are a research record: the scenes carry no `sources` field, as the video
plays at the conference.

- Chapter 1, recovery from the Event History: the "Event History is
  durably persisted by the Temporal Service, so your application state
  survives crashes or failures", which "enables the Workflow Execution to
  recover from a crash and continue making progress" (Temporal
  documentation, Events and Event History):
  <https://docs.temporal.io/workflow-execution/event>; "If a failure
  occurs, the Workflow Execution picks up where the last recorded event
  occurred in the Event History" (Temporal documentation, Workflow
  Execution): <https://docs.temporal.io/workflow-execution>
- Chapter 2, the Event History as an audit trail: every Event has the
  time the Temporal Service recorded it, an Activity's scheduled Event its
  arguments and its completed Event its return value (Temporal
  documentation, Events reference):
  <https://docs.temporal.io/references/events>; the Event History "also
  serves as an audit log for debugging" (Temporal documentation, Events
  and Event History):
  <https://docs.temporal.io/workflow-execution/event>; the Web UI shows
  a Workflow Execution's Event History, each Event's details, and the
  function arguments and return values of its Input and Results section
  (Temporal documentation, Web UI): <https://docs.temporal.io/web-ui>
- Chapter 3, human in the loop: a risky action "pauses and waits for
  human approval via Temporal Signal", and the agent "can wait for
  approval for hours, days or indefinitely; while waiting, the agent
  consumes no compute resources", hence L'AGENT N'A PAS BESOIN D'ÊTRE
  ACTIF (Temporal documentation, AI Cookbook, Human-in-the-loop AI
  agent):
  <https://docs.temporal.io/ai-cookbook/human-in-the-loop-python>
- Chapter 3, the durable timer: "Timers in Temporal are persisted,
  meaning that even if your Worker or Temporal Service is down when the
  time period completes", the Workflow carries on as soon as they are
  available again; a Timer may last "as short as one second or as long
  as several years", and "Workers consume no additional resources while
  waiting for a Timer to fire" (Temporal documentation, Timers and Start
  Delays): <https://docs.temporal.io/workflow-execution/timers-delays>

## Intro

- **0:00** Votre agent IA marche en démo. Mais en production ?
  - Voice: `[serious] Votre agent IA marche en démo. Mais en production ?`
  - Visuals: The scene zooms in as the video fades in. Temporal logo,
    title "Votre agent IA est-il prêt pour la prod ?", tagline
    "L'EXÉCUTION DURABLE AVEC TEMPORAL", no kicker: the title slams in
    from a larger size, with a jolt of the camera and a violet glow as it
    lands. On the right, in the thread language of the video, the agent
    is a living orb (the LLM orb, its eyes blinking): it pops in, a faint
    thread of light draws a circular orbit round it from its top, and its
    four tools pop onto the orbit as small node orbs with their icons
    (ticket, order, payment, e-mail), turning slowly round it. As the
    voice starts (0:00.9), a comet of light runs round the orbit: each
    tool flares violet as it passes, the orb thinks (its "..." bubble)
    and follows the comet with its eyes: the agent at work, in a demo.
    In the voice's pause before "Mais" the orbit glitches (0:02.6: red
    flicker, jitter, the comet frozen), then snaps as "Mais" is said
    (0:02.9): a red flash and a camera jolt, four gaps open in the orbit,
    now red, bursting into violet and red shards, the tools are knocked
    out of their orbit and stall, tilted and red, the orb turns red with
    a red "?", and "prod ?" turns red in the title. Half a second later
    it reboots (0:03.4): the gaps close, the orbit flares violet with
    violet ripples from the orb, the tools glide back into orbit, the orb
    turns back and looks at the title, and the comet sets off again from
    the top. All is calm by 0:03.8: the title card, as the subtitle ends,
    is the theme's link preview image, the four tools on the diagonals.
    The title block and the orbit share the frame's middle line (y 515),
    and the composition spans x 120-1800, the tools' path as far from the
    right edge as the title from the left one. A short hold, then the
    camera zooms through into chapter 1 (0:04.5).

## 01 L'exécution durable avec Temporal

The chapter draws the agent's execution as a thread of light, the visual
language of the whole video (the theme's `shared.js`): no panels, no
tiles, no grid, on the starry sky.

- **0:05** Temporal enregistre chaque étape de l'agent comme un événement
  dans l'Event History.
  - Voice: `[confident] Temporal enregistre chaque étape de l'agent comme
    un événement dans l'Event History.`
  - Visuals: The camera zooms through from the intro and opens a little
    close on the left, then drifts along the thread to the wide framing,
    which it reaches just before the crash. A dim track draws across the
    upper half of the frame, a wave through four step nodes, orbs with
    their icon and a label under each: "Lire le ticket", "Vérifier la
    commande", "Rembourser", "Répondre". Under it, outside the app, the
    Event History necklace mirrors the thread: the same span, both
    centered, its clasp, the Temporal symbol, under the thread's start, a
    string sagging gently to its middle, its free end near the thread's
    end; EVENT HISTORY and "HORS DE L'APP" hang well under its middle,
    clear of the beads. Under the necklace's ends, two counters made of
    light mirror each other: APPELS LLM FACTURÉS, 0, at the lower left,
    aligned on the thread's start, and REMBOURSEMENT, 0 €, right-aligned
    on the thread's end at the lower right; EVENT HISTORY sits between
    them on the line of their values, "HORS DE L'APP" on the line of
    their notes. Thread, necklace and counters are three rows spread over
    the frame, 64 px apart, all symmetric about the middle. Instance
    A's light, a violet halo labelled "INSTANCE A / EXÉCUTE L'AGENT", is
    born at the thread's start and drives its head: the lit part, violet
    to UV, runs behind it. On each node (from 0:05.9, one every 1.2 s) the
    orb runs (a violet spinner), then two beads drop from it and string
    onto the necklace, an event each, where it freezes, saved (a flash, a
    ring closing in), the step's pair either side of the point under its
    node, the eight beads evenly spaced: the LLM call in UV, from the
    node's lower left (0:06.0, 0:07.2, 0:08.4), its tool call in neon,
    from its lower right (0:06.5, 0:07.7, 0:08.9). Each LLM call drops a
    coin of light into the bill (3 by 0:08.5), each result joins the
    light as a mote circling it (its context), and the node turns done
    (neon ring, check). The payment's bead lights the refund, 89 €
    (0:09.4). The head reaches Répondre (0:09.5), which runs.
- **0:09** Si l'agent tombe en pleine exécution, son contexte reste dans
  ces événements.
  - Voice: `[serious] Si l'agent tombe en pleine exécution, son contexte
    reste dans ces événements.`
  - Visuals: The crash, the chapter's dramatic beat, as the voice says
    "tombe" (0:09.9), during step 4's LLM call: the light glitches, the
    thread flickers red, then a red flash; the thread snaps just before
    Répondre, bursting into violet and red shards, its two ends glowing
    red; the camera punches in round the break and the app side (thread,
    nodes, light) shakes while the necklace, outside the app, stays still.
    Répondre turns red, the label reads "INSTANCE A / CRASH", the light
    flares red and dies over a second, its motes of context scatter and
    fall, and the lit thread goes dark with the first three nodes: the
    app's progress is gone, but the six beads stay, saved. As the voice
    says "contexte", "CONTEXTE CONSERVÉ" slams in neon over the six beads
    (0:11.5), centered over them on the second node's axis, halfway
    between the trough nodes' labels and the beads, and the necklace
    lights up: the clasp flares, a violet light runs along the string from
    the clasp to its free end in one second, the string glowing UV and
    violet behind it, each saved bead flaring with a violet halo as it
    passes (0:11.5 to 0:12.5), and EVENT HISTORY brightens (0:12.0). The
    context lives in the events: the necklace stays lit under the dark,
    dead thread, held over two seconds, until instance B is born, then
    fades back (0:13.7 to 0:14.1).
- **0:13** Une autre instance les rejoue pour se remettre à niveau, puis
  poursuit le traitement.
  - Voice: `[confident] Une autre instance les rejoue pour se remettre à
    niveau, puis poursuit le traitement.`
  - Visuals: Instance B's light is born at the thread's start (0:13.8,
    violet rings, "INSTANCE B / NOUVELLE INSTANCE") as "CONTEXTE
    CONSERVÉ" fades. It races along the thread (0:14.2 to 0:17.4,
    "REJOUE…") while a violet light runs along the necklace bead to bead,
    each bead flaring as it is read and its mote flying back to the
    head: B catches up event by event to the break; the nodes tick done
    as the head passes them, and no coin falls. The head waits at the
    break.
- **0:17** Le contexte étant sauvegardé, aucun token n'est gaspillé à la
  reprise.
  - Voice: `[confident] Le contexte étant sauvegardé, aucun token n'est
    gaspillé à la reprise.`
  - Visuals: As the voice says "aucun token", "AUCUN TOKEN GASPILLÉ" slams
    in neon under the bill's 3 (0:19.5), then "UNE SEULE FOIS" under the
    89 € (0:19.9), mirroring it. Violet rings mend the break (0:20.1),
    and the head runs into Répondre (EXÉCUTE L'AGENT): its LLM call, the
    fourth and last coin billed, and its e-mail drop their beads (0:20.6,
    0:21.0). The head reaches the thread's end and the motes merge into
    the light as TICKET RÉSOLU slams in under Répondre (0:21.6), on the
    line of the trough nodes' labels, mirroring "Lire le ticket", with
    neon rings. The final composition holds about 1.3 s, its rings gone, the
    camera at rest on the wide framing, and the chapter ends on this
    frame, with no fade-out: chapter 02 opens on it (0:22.9).

## 02 Un agent auditable

- **0:23** Dans l'interface de Temporal, on retrace chaque décision de
  l'agent, étape par étape.
  - Voice: `[confident] Dans l'interface de Temporal, on retrace chaque
    décision de l'agent, étape par étape.`, from 0.6 s into the chapter,
    as chapter 01's composition moves apart.
  - Visuals: The chapter opens on the last frame of chapter 01 (a hard
    cut, no fade). The app side recedes: the thread, its nodes, its light
    and TICKET RÉSOLU drift up, shrink, blur and dim, still there out of
    focus; the counters slide out to the left and fade. The Event History
    necklace comes forward to the middle of the frame, 1.12 times its
    size, x 120-1800 wide: with the app side above it and its label under
    it, the composition centers on the frame's middle. A magnifier lens, a
    ring of light with a violet handle and no box, pops in on the first
    bead (0:24.1) and glides along the necklace as the voice retraces the
    decisions, each bead and the string larger through its glass, passing
    clear above EVENT HISTORY and "HORS DE L'APP", which hang under the
    beads and stay readable. The lens comes to rest on the fifth bead, the
    LLM call that decided the refund, just before the voice says
    "décision" (0:25.5): the bead flares UV, with UV rings, and the lens
    holds on it 0.6 s. The lens lifts off to the left (0:26.1), to rest as
    far from the frame's left edge as the window will be from its right
    one, the bead growing to fill its glass, while the necklace sinks and
    fades and the app side vanishes. As the voice says "étape par étape",
    the bead opens into the Temporal Web UI window (dark mode, collapsed
    sidebar), a rectangle as the real product UI is one (0:26.6): it flies
    out of the lens, tilted in perspective, with violet rings, and settles
    flat on the right, centered on the frame's middle line, its event
    table listing the Workflow's steps. The Event History tab of the
    Workflow `support-ticket-4821`, COMPLETED, 53 events, newest first
    (Event ID, Timestamp, Event Type, Details). A link of light draws from
    the lens to event 31, Activity Task Completed of the `callLlm`
    Activity, framed in UV (0:27.4); it expands as in the real UI, pushing
    the events below out of the table. Through the first half the camera
    creeps toward the lens; then it pushes in onto the window over 1.2 s
    until it fills the frame (0:28.9), the lens and the link dimming out
    of shot. Side by side: event 29, Activity Task Scheduled (Activity
    Type `callLlm`), with its Input, and event 31, Activity Task
    Completed, with its Result, pretty-printed as the UI does (two-space
    indent, keys in alphabetical order, keys in the UI's link blue): Input
    `{"messages": [{"content": "Bonjour, je veux être remboursé de la
    commande A-1042.", "role": "user"}], "ticketId": 4821, "tools":
    ["check_order", "refund_payment", "send_reply"]}`; Result
    `{"stopReason": "tool_use", "toolCalls": [{"arguments": {"amount": 89,
    "currency": "EUR", "orderId": "A-1042"}, "name": "refund_payment"}]}`.
    The UI text and the JSON stay in English, as in the product, but for
    the customer's message.
- **0:28** Chaque appel au LLM y est enregistré : on comprend pourquoi
  l'agent a pris sa décision.
  - Voice: `[serious] Chaque appel au LLM y est enregistré : on comprend
    pourquoi l'agent a pris sa décision.` (the lexicon says "LLM" as
    "elle elle aime").
  - Visuals: As the voice names the LLM calls, the Input box lights up in
    UV (0:28.9), a scan band sweeping it from top to bottom; on
    "pourquoi" the Result box lights up the same way (0:31.4), with the
    times of event 31, 14:32:07.41, each held so its key line reads on a
    big screen. Then the dramatic beat, as the voice ends: AUDITABLE, a
    neon stamp, shows 2.2 times its size over the Input box (0:33.0),
    rears back for 0.2 s, then falls onto it over 0.5 s and lands
    (0:33.7) with a squash, its tilt settling, a neon flash, neon rings
    and a jolt of the camera, while the frame round the event turns
    neon. It lands centered in the box's free space, right of the short
    lines under the customer's message, clear of the text and the box's
    edges. It holds 1.6 s, then the camera zooms through into chapter 03
    (0:35.3).

## 03 Une validation humaine

The chapter is laid out round x 960 in three interlocking bands, 64 px
clear where they meet: the sky (y 160-405), a dome over the middle column
flanked by two wings over the thread's outer nodes, which mirror each
other (the day counter on the left, L'AGENT N'A PAS BESOIN D'ÊTRE ACTIF
on the right, both narrow, their last lines' baselines level with the
approval screen's bottom edge, 64 px over the trough nodes); the thread
(y 399-675), a flat wave whose crest nodes rise between the sky's items;
the necklace (y 712-870) at the bottom, 64 px under the Validation node's
status tag.

- **0:36** Une validation humaine peut prendre des jours : avec
  Temporal, l'agent l'attend sans rien bloquer.
  - Voice: `[serious] Une validation humaine peut prendre des jours :
    avec Temporal, l'agent l'attend sans rien bloquer.`
  - Visuals: The camera zooms through from chapter 2 onto the thread of a
    new ticket, under a daytime sky (a faint UV glow from the top, the sun
    up and left in the dome). The thread winds across the middle of the
    frame, a flat wave symmetric about the center through five nodes
    300 px apart, 70 px between crests and troughs, every label under its
    node and clear of the thread: Lire le ticket, Vérifier la commande
    (a crest), Validation (a shield, the middle trough), Rembourser
    1 200 € (a crest), Répondre. The Event History necklace hangs below
    it, its clasp under the thread's start, its string sagging to the
    middle, where EVENT HISTORY and "HORS DE L'APP" are written 24 px
    under the beads. From the zoom-through on, the app light runs the
    first two nodes briskly, each dropping its LLM call (UV, from the
    node's lower left) and its tool call (neon, from its lower right) as
    beads that string on right under the node, then reaches Validation,
    where the LLM's decision to refund drops a fifth bead. The thread
    stops as the voice says "des jours" (0:37.9): the node pauses,
    breathing violet, with violet ripples; as the decision's bead lands,
    EN ATTENTE DE VALIDATION (an hourglass) slams in 24 px under the
    node's label, and the app light dims to a sleeping glow. A day counter
    pops in on the left wing, over Lire le ticket: "J", 09:30. At once the
    request rises from the paused node as a violet pulse (0:38.1),
    straight up to the middle of the sky, where it blooms with violet
    ripples (0:39.0), the place the approval screen will open. On "jours"
    the days start to fly (0:38.0), slowly at first: the counter's hours
    spin, the hourglass turns over each day, the sun and the moon arc
    across the dome, the sky glowing faintly each day and darkening a
    touch each night, the stars showing through, and the camera pushes
    in slowly. On "sans rien bloquer" (0:40.2), L'AGENT N'A PAS BESOIN
    D'ÊTRE ACTIF shows on three short lines on the right wing, over
    Répondre, the counter's mirror, all through the wait.
- **0:41** Grâce à un timer durable, même redémarré des jours plus tard,
  l'agent garde son contexte.
  - Voice: `[serious] Grâce à un timer durable, même redémarré des jours
    plus tard, l'agent garde son contexte.`
  - Visuals: The days fly on: the counter races to J+1, J+2, J+3, each
    day number rolling over before midnight (0:40.3, 0:42.2, 0:44.1), one
    at a time: the old one slides up and fades out, then the new one
    rises from under it through a soft mask and fades in. On "timer
    durable" (0:42.0) the durable timer shows round the paused node with
    violet ripples: a dial whose violet arc fills over each day and keeps
    counting. The dramatic beat, on "redémarré", on J+2's morning:
    the sleeping light flares red with red ripples and dies, and the lit
    thread goes dark (0:42.8), while the paused node, its tag, the timer
    and the counter carry on. A new light is born at the thread's start
    with violet rings (0:43.3) and races back along the thread to the
    paused node (0:43.5 to 0:44.4), relighting it, while a violet light
    runs along the necklace bead to bead, each saved bead flaring as it
    is read: it catches up from the events. As it reaches the node,
    CONTEXTE CONSERVÉ slams in neon over the saved beads (0:44.4), left
    of the waiting tag, on its center line, and the light falls asleep
    again. Then, on J+3's last night, the approval screen opens where the
    request bloomed (0:44.8), growing in the middle of the sky with
    violet ripples, about 60 px clear of everything, with about the same
    margin to the counter and to the right wing's label: a compact dark
    app panel, rounded, its letters and buttons 18 px from each edge,
    "Validation demandée", "Ticket #5127", "Remboursement de 1 200 €",
    "Au-delà du seuil de 500 €" (in violet), then two buttons, Refuser
    (outline) and Approuver (UV). A pointer glides onto Approuver and
    taps it (0:45.4): the button presses in, turns neon, "Approuvé" with
    a check, and bounces; Refuser dims; neon ripples burst from the
    button; the wing's label fades out. A neon pulse, the Signal, runs
    from the button straight down to the Validation node, lighting its
    path, and lands (0:46.1) with neon ripples: the node turns done, the
    timer turns neon and fades, the counter stops on J+3, 09:30, with a
    small swell, three days to the minute after the request, the waiting
    tag and CONTEXTE CONSERVÉ are knocked out, SIGNAL : APPROUVÉ, neon in
    a neon frame, slams in under the node, and the Signal drops a violet
    bead onto the necklace, next to the decision's. The light wakes and
    the thread resumes through Rembourser 1 200 € (its payment bead,
    neon, right under the node) and Répondre (its LLM and tool beads),
    nine beads in all;
    SIGNAL : APPROUVÉ fades out as the thread leaves Rembourser. As the
    light reaches the thread's end, TICKET RÉSOLU slams in under the
    Validation node with neon rings (0:48.0), held about 1.1 s with no
    subtitle, the approval screen still showing "Approuvé". Then the head
    runs on (0:49.1): it leaves the thread's end, still heading right,
    gathering speed, a comet of light growing out of the thread behind
    it, while the camera pans one screen to the right, with no zoom. The
    chapter slides out to the left, its header and progress segments
    fade and the sky's glow fades with it; the head drifts back toward
    the left of the frame as the pan comes to rest at the cut (0:50.3),
    and the outro opens on that frame.

## Outro

- **0:50** En production, les agents IA ont besoin d'exécution durable.
  - Voice: `[serious] En production, les agents IA ont besoin d'exécution
    durable.`
  - Visuals: The scene opens on chapter 3's last frame, with no fade and
    no zoom: the starry sky and the head of the agent's thread, violet
    with a white core, its trail coming in from the left of the frame.
    The comet travels on to the right along a gentle wave, slows down
    and curls up into a loop, counterclockwise, closing it (0:52.0).
    Where it closes, its head blooms out, and the loop tightens onto its
    center and dissolves into the official Temporal symbol, which lights
    up with a violet flare and two violet ripples; a four-pointed glint
    crosses it (0:52.6).
- **0:54** Utilisez Temporal pour rendre vos agents IA résilients.
  - Voice: `[confident] Utilisez Temporal pour rendre vos agents IA
    résilients.`
  - Visuals: Under the symbol, the end card rises in step by step: the
    title "Des agents IA résilients" (0:54.7), the tagline "GRÂCE À
    L'EXÉCUTION DURABLE", then the link "temporal.io" (0:55.5, in place
    by 0:56.1), plain text in the title font, in place of the Temporal
    logo: the symbol above already names Temporal. The symbol, the title,
    the tagline and the link share the center line x 960, with 77 px
    between the symbol and the title as between the tagline and the
    link, the whole composition (y 283-747) centered on y 515. The card
    holds, calm, about 2 s after the voice, until the video fades out
    (0:59.9).
