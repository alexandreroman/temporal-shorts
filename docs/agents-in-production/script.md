# Script and timeline: Agents IA en production

Subtitles are the only narration (no audio). Each subtitle lasts as long
as its text needs (`autoDur` in `src/engine.js`), plus its `after` pause.
Run `make timeline THEME=agents-in-production` for the live values; the
start times below are a snapshot from 2026-11-02.

Each entry gives the subtitle start time and its exact text, then what the
animation shows.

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

Burned-in subtitles stay: the video may play on a booth screen without
sound. A French voice-over comes later, from the ElevenLabs support of the
`voiceover-elevenlabs` branch, so each subtitle is a short, complete
spoken sentence; the timings move once the voice lands.

The home card is hidden: a French video in an English series stays
unlisted, reachable by its URL.

The running example: a customer support agent handles ticket #4821, a
refund request of 89 €. Four steps, Ticket ("Lire le ticket"), Commande
("Vérifier la commande"), Remboursement ("Rembourser") and Réponse
("Répondre"), each one LLM call then one tool call: eight Event History
rows. With Temporal (ch1), a crash does not lose the agent's progress: it
resumes where it stopped, one refund, nothing redone or billed twice. The
same Event History (ch2) is the agent's audit trail in the Temporal UI.
The customer stays unnamed: the audience has no time to learn a name.

Every chapter shows Temporal at work: the video opens on the solution,
with no chapter on an agent without Temporal. The story is told in
events: each LLM call and each tool call is an event saved in the Event
History (ch1), the same events are the audit trail (ch2), and the
human approval is one more event, a Signal (ch3). The human validation
uses a second ticket, #5127, a refund of 1 200 €, above the agent's
500 € threshold: only the approval screen shows it, the subtitles name
the pattern (human in the loop, durable timer), not the example.

There is no "What you can build" chapter and no recap: the video ends
on the human validation (ch3), whose thread runs on into the end card.

One visual language runs through the video, drawn on the starry sky: the
agent's execution is a thread of light through step nodes, and the Event
History a necklace of beads under it, outside the app. No panels, tiles
or grids: the only rectangles are two screens, the real Temporal Web UI
(ch2) and the approval screen (ch3). Every composition is
symmetric about x 960: the thread and the necklace mirror each other,
and the wings of chapter 3's sky balance each other.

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

- **0:01** Votre agent IA marche en démo. Mais en production ?
  - Visuals: The scene zooms in as the video fades in. Temporal logo,
    title "Votre agent IA est-il prêt pour la prod ?", tagline
    "L'EXÉCUTION DURABLE AVEC TEMPORAL", no kicker: the title slams in
    from a larger size, with a jolt of the camera and a violet glow as it
    lands. On the right, in the thread language of the video, the agent
    is a living orb (the LLM orb, its eyes blinking): it pops in, a faint
    thread of light draws a circular orbit round it from its top, and its
    four tools pop onto the orbit as small node orbs with their icons
    (ticket, order, payment, e-mail), turning slowly round it. As the
    subtitle starts (0:01.4), a comet of light runs round the orbit: each
    tool flares violet as it passes, the orb thinks (its "..." bubble)
    and follows the comet with its eyes: the agent at work, in a demo.
    As "Mais" is read (0:03.5), the orbit glitches (red flicker, jitter,
    the comet frozen), then snaps (0:03.9): a red flash and a camera
    jolt, four gaps open in the orbit, now red, bursting into violet and
    red shards, the tools are knocked out of their orbit and stall,
    tilted and red, the orb turns red with a red "?", and "prod ?" turns
    red in the title. Half a second later it reboots (0:04.4): the gaps
    close, the orbit flares violet with violet ripples from the orb, the
    tools glide back into orbit, the orb turns back and looks at the
    title, and the comet sets off again from the top. All is calm by
    0:05.0: the title card, as the subtitle ends, is the theme's link
    preview image, the four tools on the diagonals. A hold of about a
    second, then the camera zooms through into chapter 1.

## 01 L'exécution durable avec Temporal

The chapter draws the agent's execution as a thread of light, the visual
language of the whole video (the theme's `shared.js`): no panels, no
tiles, no grid, on the starry sky.

- **0:07** Temporal enregistre chaque étape de l'agent comme un événement
  dans l'Event History.
  - Visuals: The camera zooms through from the intro and opens a little
    close on the left, then drifts along the thread to the wide framing
    over six seconds. A dim track draws across the upper half of the
    frame, a wave through four step nodes, orbs with their icon and a
    label under each: "Lire le ticket", "Vérifier la commande",
    "Rembourser", "Répondre". Under it, outside the app, the Event
    History necklace mirrors the thread: the same span, both centered,
    its clasp, the Temporal symbol, under the thread's start, a string
    sagging gently to its middle, its free end near the thread's end;
    EVENT HISTORY and "HORS DE L'APP" hang well under its middle, clear
    of the beads. Under the necklace's ends, two counters made of light
    mirror each other, level with that label: APPELS LLM FACTURÉS, 0, at
    the lower left, and REMBOURSEMENT, 0 €, right-aligned at the lower
    right. Thread, necklace and counters are three rows spread over the
    frame, equal gaps apart, all symmetric about the middle. Instance A's
    light, a
    violet halo labelled "INSTANCE A / EXÉCUTE L'AGENT", is born at the
    thread's start and drives its head: the lit part, violet to UV, runs
    behind it. On each node (from 0:07.5, one every 1.75 s) the orb runs
    (a violet spinner), then two beads drop from it and string onto the
    necklace, an event each, where it freezes, saved (a flash, a ring
    closing in), the step's pair either side of the point under its node,
    the eight beads evenly spaced: the LLM call in UV, from the node's
    lower left (0:07.6, 0:09.4, 0:11.1), its tool call in neon, from its
    lower right (0:08.3, 0:10.0, 0:11.8). Each LLM call drops a coin of
    light into the bill (3 by 0:11.2), each result joins the light as a
    mote circling it (its context), and the node turns done (neon ring,
    check). The payment's bead lights the refund, 89 € (0:12.3). The
    head reaches Répondre (0:12.7), which runs.
- **0:13** Si l'agent tombe en pleine exécution, son contexte reste dans
  ces événements.
  - Visuals: The crash, the chapter's dramatic beat, as "tombe" is read
    (0:13.2), during step 4's LLM call: the light glitches, the thread
    flickers red, then a red flash; the thread snaps just before
    Répondre, bursting into violet and red shards, its two ends glowing
    red; the camera punches in round the break and the app side (thread,
    nodes, light) shakes while the necklace, outside the app, stays
    still. Répondre turns red, the label reads "INSTANCE A / CRASH", the
    light flares red and dies, its motes of context scatter and fall, and
    the lit thread goes dark with the first three nodes: the app's
    progress is gone, but the six beads stay, saved. As "contexte" is
    read, "CONTEXTE CONSERVÉ" slams in neon over the six beads (0:15.3)
    and the necklace lights up: the clasp flares, a violet light runs
    along the string from the clasp to its free end in one second, the
    string glowing UV and violet behind it, each saved bead flaring with
    a violet halo as it passes (0:15.4 to 0:16.1), and EVENT HISTORY
    brightens (0:15.8). The context lives in the events: the necklace
    stays lit under the dark, dead thread until instance B is born, then
    fades back (0:18.5 to 0:18.9).
- **0:18** Une autre instance les rejoue pour se remettre à niveau, puis
  poursuit le traitement.
  - Visuals: Instance B's light is born at the thread's start (0:18.6,
    violet rings, "INSTANCE B / NOUVELLE INSTANCE") as "CONTEXTE
    CONSERVÉ" fades. It races along the thread (0:19.1 to 0:21.2,
    "REJOUE…") while a violet light runs along the necklace bead to bead,
    each bead flaring as it is read and its mote flying back to the
    head: B catches up event by event to the break; the nodes tick done
    as the head passes them, and no coin falls. The head waits at the
    break: "AUCUN TOKEN GASPILLÉ" slams in neon under the bill's 3
    (0:21.3), then "UNE SEULE FOIS" under the 89 € (0:22.0), mirroring
    it. Violet rings mend the break (0:22.5), and the head runs into
    Répondre (EXÉCUTE L'AGENT): its LLM call, the fourth and last coin
    billed, and its e-mail drop their beads (0:23.0, 0:23.6). The head
    reaches the thread's end and the motes merge into the light as
    TICKET RÉSOLU slams in under it (0:24.7), with neon rings. The final
    composition holds for about a second, the camera at rest on the
    wide framing, and the chapter ends on this frame, with no fade-out:
    chapter 02 opens on it.

## 02 Un agent auditable

- **0:26** Dans l'interface de Temporal, chaque décision de l'agent est
  traçable : entrée, résultat, heure.
  - Visuals: The chapter opens on the last frame of chapter 01 (a hard cut, no
    fade). The app side recedes: the thread, its nodes, its light and TICKET
    RÉSOLU drift up, shrink, blur and dim, still there out of focus; the
    counters slide out to the left and fade. The Event History necklace comes
    forward to the middle of the frame, 1.2 times its size. A magnifier lens, a
    ring of light with a violet handle and no box, pops in on the first bead
    (0:26.9) and glides along the necklace, each bead and the string larger
    through its glass, passing clear above EVENT HISTORY and "HORS DE L'APP",
    which hang under the beads and stay readable. The lens comes
    to rest on the fifth bead, the LLM call that decided the refund, just
    before "décision" is read (0:28.8): the bead flares UV, with UV rings. The
    lens lifts off to the left, the bead growing to fill its glass, while the
    necklace sinks and fades and the app side vanishes. The bead opens into
    the Temporal Web UI window (dark mode, collapsed sidebar), a rectangle
    as the real product UI is one (0:29.5): it flies out of the
    lens, tilted in perspective, with violet rings, and settles flat on the
    right. The Event History tab of the Workflow `support-ticket-4821`,
    COMPLETED, 53 events, newest first (Event ID, Timestamp, Event Type,
    Details). A link of light draws from the lens to event 31, Activity Task
    Completed of the `callLlm` Activity, framed in UV (0:30.3); it expands as
    in the real UI, pushing the events below out of the table. Through the
    first half the camera creeps toward the lens; then it pushes in onto the
    window over 1.3 s until it fills the frame (0:32.0), the lens and the link
    dimming out of shot. Side by side: event 29, Activity Task Scheduled
    (Activity Type `callLlm`), with its Input, and event 31, Activity Task
    Completed, with its Result, pretty-printed as the UI does (two-space
    indent, keys in alphabetical order, keys in the UI's link blue): Input
    `{"messages": [{"content": "Bonjour, je veux être remboursé de la commande
    A-1042.", "role": "user"}], "ticketId": 4821, "tools": ["check_order",
    "refund_payment", "send_reply"]}`; Result `{"stopReason": "tool_use",
    "toolCalls": [{"arguments": {"amount": 89, "currency": "EUR", "orderId":
    "A-1042"}, "name": "refund_payment"}]}`. The Input box (0:32.0), then the
    Result box (0:33.6) light up in UV, each held 1.6 s so its key line reads,
    a scan band sweeping each from top to bottom, then the times of event 31,
    14:32:07.41 (0:35.2). Then the dramatic beat (0:35.9): AUDITABLE, a neon
    stamp, slams onto the Input box, centered in its free space, right of the
    short lines under the customer's message, clear of the text and the box's
    edges, tilted, with a neon flash, neon rings and a jolt of the camera, while
    the frame round the event turns neon. It holds about 1.3 s, then the camera
    zooms through into chapter 03. The UI text and the JSON stay in English, as
    in the product, but for the customer's message.

## 03 Une validation humaine

The chapter is laid out round x 960 in three bands, 64 px apart: the sky
(y 160-405), a dome over the middle column flanked by two wings over the
thread's outer nodes, which mirror each other (the day counter on the
left, L'AGENT N'A PAS BESOIN D'ÊTRE ACTIF on the right); the thread
(y 399-675), a flat wave; the necklace (y 712-870) at the bottom.

- **0:38** Human in the loop : l'agent attend une validation humaine,
  aussi longtemps qu'il faut.
  - Visuals: The camera zooms through from chapter 2 onto the thread of a
    new ticket, under a daytime sky (a faint UV glow from the top, the sun
    up and left in the dome). The thread winds across the middle of the
    frame, a flat wave symmetric about the center through five nodes
    300 px apart, 70 px between crests and troughs, every label under its
    node and clear of the thread: Lire le ticket, Vérifier la commande
    (a crest), Validation (a shield, the middle trough), Rembourser
    1 200 € (a crest), Répondre. The Event History necklace hangs below it,
    its clasp under the thread's start, its string sagging to the middle,
    where EVENT HISTORY and "HORS DE L'APP" are written 24 px under the
    beads. The app light runs the first two nodes briskly, each dropping
    its LLM call (UV, from the node's lower left) and its tool call (neon,
    from its lower right) as beads that string on right under the node,
    then reaches Validation, where the LLM's decision to refund drops a
    fifth bead. The thread stops as the subtitle reads "attend" (0:39.8):
    the node pauses, breathing violet, with violet ripples; as the
    decision's bead lands, EN ATTENTE DE VALIDATION (an hourglass) slams
    in 24 px under the node's label, and the app light dims to a sleeping
    glow. L'AGENT N'A PAS BESOIN D'ÊTRE ACTIF shows on two lines on the
    right wing, over Répondre, all through the wait, and a day counter
    pops in on the left wing, over Lire le ticket, its mirror: "J",
    09:30. On "validation" (0:40.3) the request rises from the paused
    node as a violet pulse, straight up to the middle of the sky, where
    it blooms with violet ripples (0:41.4), the place the approval screen
    will open. On "aussi longtemps" (0:41.8) the days start to fly, slowly
    at first: the counter's hours spin, the hourglass turns over each day,
    the sun and the moon arc across the dome, the sky glowing faintly each
    day and darkening a touch each night, the stars showing through, and
    the camera pushes in slowly.
- **0:44** Grâce à un timer durable, même redémarré des jours plus tard, il
  garde son contexte.
  - Visuals: The days fly on: the counter races to J+1, J+2, J+3, each
    day number rolling over before midnight (0:43.8, 0:45.4, 0:47.1), one
    at a time: the old one slides up and fades out, then the new one rises
    from under it through a soft mask and fades in. On "timer durable"
    (0:44.9) the durable timer shows round the paused node with violet
    ripples: a dial whose violet arc fills over each day and keeps
    counting. The dramatic beat, on "redémarré", in J+2's small hours:
    the sleeping light flares red with red ripples and dies, and the lit
    thread goes dark (0:45.7), while the paused node, its tag, the timer
    and the counter carry on. A new light is born at the thread's start
    with violet rings (0:46.1) and races back along the thread to the
    paused node (0:46.3 to 0:47.2), relighting it, while a violet light
    runs along the necklace bead to bead, each saved bead flaring as it
    is read: it catches up from the events. As it reaches the node,
    CONTEXTE CONSERVÉ slams in neon over the saved beads (0:47.2), left
    of the waiting tag, and the light falls asleep again. Then, on J+3's
    last night, the approval screen opens where the request bloomed
    (0:47.6), growing in the middle of the sky with violet ripples, about
    60 px clear of everything: a compact dark app panel, rounded,
    "Validation demandée", "Ticket #5127", "Remboursement de 1 200 €",
    "Au-delà du seuil de 500 €" (in violet), then two buttons, Refuser
    (outline) and Approuver (UV). A pointer glides onto Approuver and taps
    it (0:48.2): the button presses in, turns neon, "Approuvé" with a
    check, and bounces; Refuser dims; neon ripples burst from the button;
    the wing's label fades out. A neon pulse, the Signal, runs from the
    button straight down to the Validation node, lighting its path, and
    lands (0:48.9) with neon ripples: the node turns done, the timer
    turns neon and fades, the counter stops on J+3, 09:30, with a small
    swell, three days to the minute after the request, the waiting tag
    and CONTEXTE CONSERVÉ are knocked out, SIGNAL : APPROUVÉ slams in
    under the node, and the Signal drops a violet bead onto the necklace,
    next to the decision's. The light wakes and the thread resumes
    through Rembourser 1 200 € (its payment bead, neon, right under the
    node) and Répondre (its LLM and tool beads), nine beads in all;
    SIGNAL : APPROUVÉ fades out as the thread leaves Rembourser. As the
    light reaches the thread's end, TICKET RÉSOLU slams in under the
    Validation node with neon rings (0:51.0), held with no subtitle,
    the approval screen still showing "Approuvé". Then the head runs on
    (0:51.7): it leaves the thread's end, still heading right, gathering
    speed, a comet of light growing out of the thread behind it, while
    the camera pans one screen to the right, with no zoom. The chapter
    slides out to the left, its header and progress segments fade and
    the sky's glow fades with it; the head drifts back toward the left
    of the frame as the pan comes to rest at the cut (0:52.9), and the
    outro opens on that frame.

## Outro

- **0:53** Temporal : vos agents IA, résilients en production.
  - Visuals: The scene opens on chapter 3's last frame, with no fade and
    no zoom: the starry sky and the head of the agent's thread, violet
    with a white core, its trail coming in from the left of the frame.
    The comet travels on to the right along a gentle wave, slows down
    and curls up into a loop, counterclockwise, closing it (0:54.6).
    Where it closes, its head blooms out, and the loop tightens onto its
    center and dissolves into the official Temporal symbol, which lights
    up with a violet flare and two violet ripples; a four-pointed glint
    crosses it (0:55.2). Under the symbol, the end card rises in step by
    step: the title "Des agents IA résilients", the tagline "GRÂCE À
    L'EXÉCUTION DURABLE", then the link "temporal.io" (0:56.0), plain
    text in the title font, in place of the Temporal logo: the symbol
    above already names Temporal. The card holds, calm, for almost three
    seconds until the video fades out.
