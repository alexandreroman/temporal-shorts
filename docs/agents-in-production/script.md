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

There is no "What you can build" chapter and no recap: the video ends
on the human validation (ch3), then its end card.

### Sources

Third-party companies appear as text, never as logos. The pages below
are a research record: the scenes carry no `sources` field, as the video
plays at the conference.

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
- Chapter 3, the human validation: a risky action "pauses and waits for
  human approval via Temporal Signal", and the agent "can wait for
  approval for hours, days or indefinitely; while waiting, the agent
  consumes no compute resources" (Temporal documentation, AI Cookbook,
  Human-in-the-loop AI agent):
  <https://docs.temporal.io/ai-cookbook/human-in-the-loop-python>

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

- **0:07** Avec Temporal, chaque étape de l'agent est sauvegardée dans
  l'Event History.
  - Visuals: The camera zooms through from the intro and opens a little
    close on the left, then drifts along the thread to the wide framing
    over six seconds. A dim track draws across the upper half of the
    frame, a wave through four step nodes, orbs with their icon and a
    label under each: "Lire le ticket", "Vérifier la commande",
    "Rembourser", "Répondre". Under it, outside the app, the Event
    History necklace mirrors the thread: the same span, both centered,
    its clasp, the Temporal symbol, under the thread's start, a string
    sagging gently to its middle, where EVENT HISTORY and "HORS DE
    L'APP" are written under it, its free end near the thread's end.
    Under the necklace's ends, two counters made of light mirror each
    other: APPELS LLM FACTURÉS, 0, at the lower left, and REMBOURSEMENT,
    0 €, right-aligned at the lower right. Instance A's light, a
    violet halo labelled "INSTANCE A / EXÉCUTE L'AGENT", is born at the
    thread's start and drives its head: the lit part, violet to UV, runs
    behind it. On each node (from 0:07.8, one every 1.85 s) the orb runs
    (a violet spinner), then two beads drop from it and string onto the
    necklace, where each freezes, saved (a flash, a ring closing in), the
    step's pair either side of the point under its node, the eight beads
    evenly spaced: the LLM call in UV, from the node's lower left
    (0:07.9, 0:09.8, 0:11.6), its tool call in neon, from its lower right
    (0:08.6, 0:10.4, 0:12.3). Each LLM call drops a coin of light into
    the bill (3 by 0:11.7), each result joins the light as a mote
    circling it (its context), and the node turns done (neon ring,
    check). The payment's bead lights the refund, 89 € (0:12.8). The
    head reaches Répondre (0:13.3), which runs.
- **0:14** Après un crash, l'agent reprend là où il s'était arrêté : rien
  n'est refait, rien n'est refacturé.
  - Visuals: The crash, the chapter's dramatic beat (0:13.9), during step
    4's LLM call: the light glitches, the thread flickers red, then a
    red flash; the thread snaps just before Répondre, bursting into
    violet and red shards, its two ends glowing red; the camera punches
    in round the break and the app side (thread, nodes, light) shakes
    while the necklace, outside the app, stays still. Répondre turns
    red, the label reads "INSTANCE A / CRASH", the light flares red and
    dies, its motes of context scatter and fall, and the lit thread goes
    dark with the first three nodes: the app's progress is gone, but the
    six beads stay, saved. A beat of silence, then instance B's light is
    born at the thread's start (0:15.4, violet rings, "INSTANCE B /
    NOUVELLE INSTANCE"). It races along the thread (0:16.0 to 0:18.1,
    "REJOUE…") while a violet light runs along the necklace bead to bead,
    each bead flaring as it is read and its mote flying back to the
    head; the nodes tick done as the head passes them, and no coin
    falls. The head waits at the break: "RIEN DE REFACTURÉ" slams in
    neon under the bill's 3 (0:18.3), then "UNE SEULE FOIS" under the
    89 € (0:19.0). Violet rings mend the break (0:19.5), and the head
    runs into Répondre (EXÉCUTE L'AGENT): its LLM call, the fourth and
    last coin billed, and its e-mail drop their beads (0:19.9, 0:20.6).
    The head reaches the thread's end and the motes merge into the light
    as TICKET RÉSOLU slams in under it (0:21.7), with neon rings. The
    final composition holds for about three seconds, the camera at rest
    on the wide framing, and the chapter ends on this frame, with no
    fade-out: chapter 02 opens on it.

## 02 Un agent auditable

- **0:25** Dans l'interface de Temporal, chaque décision de l'agent est
  traçable : entrée, résultat, heure.
  - Visuals: The chapter opens on the last frame of chapter 01 (a hard cut, no
    fade). The app side recedes: the thread, its nodes, its light and TICKET
    RÉSOLU drift up, shrink, blur and dim, still there out of focus; the
    counters slide out to the left and fade. The Event History necklace comes
    forward to the middle of the frame, 1.2 times its size. A magnifier lens, a
    ring of light with a violet handle and no box, pops in on the first bead
    (0:26) and glides along the necklace, each bead and the string larger
    through its glass; the EVENT HISTORY label fades as it nears. The lens comes
    to rest on the fifth bead, the LLM call that decided the refund, just
    before "décision" is read (0:27.7): the bead flares UV, with UV rings. The
    lens lifts off to the left, the bead growing to fill its glass, while the
    necklace sinks and fades and the app side vanishes. The bead opens into
    the Temporal Web UI window (dark mode, collapsed sidebar), the one
    rectangle of the video, the real product UI (0:28.4): it flies out of the
    lens, tilted in perspective, with violet rings, and settles flat on the
    right. The Event History tab of the Workflow `support-ticket-4821`,
    COMPLETED, 53 events, newest first (Event ID, Timestamp, Event Type,
    Details). A link of light draws from the lens to event 31, Activity Task
    Completed of the `callLlm` Activity, framed in UV (0:29.2); it expands as
    in the real UI, pushing the events below out of the table. Through the
    first half the camera creeps toward the lens; then it pushes in onto the
    window over 1.3 s until it fills the frame (0:30.9), the lens and the link
    dimming out of shot. Side by side: event 29, Activity Task Scheduled
    (Activity Type `callLlm`), with its Input, and event 31, Activity Task
    Completed, with its Result, pretty-printed as the UI does (two-space
    indent, keys in alphabetical order, keys in the UI's link blue): Input
    `{"messages": [{"content": "Bonjour, je veux être remboursé de la commande
    A-1042.", "role": "user"}], "ticketId": 4821, "tools": ["check_order",
    "refund_payment", "send_reply"]}`; Result `{"stopReason": "tool_use",
    "toolCalls": [{"arguments": {"amount": 89, "currency": "EUR", "orderId":
    "A-1042"}, "name": "refund_payment"}]}`. The Input box (0:30.9), then the
    Result box (0:32.5) light up in UV, each held 1.6 s so its key line reads,
    a scan band sweeping each from top to bottom, then the times of event 31,
    14:32:07.41 (0:34.1). Then the dramatic beat (0:34.8): AUDITABLE, a neon
    stamp, slams onto the lower right of the Input box (clear of its text),
    tilted, with a neon flash, neon rings and a jolt of the camera, while the
    frame round the event turns neon. It holds about 1.7 s, then the camera
    zooms through into chapter 03. The UI text and the JSON stay in English, as
    in the product, but for the customer's message.

## 03 Une validation humaine

- **0:37** Au-delà de 500 €, l'agent attend la validation d'un manager,
  même des jours.
  - Visuals: The camera zooms through from chapter 2 onto the thread of a
    new ticket, under a daytime sky (a UV wash, the sun up and left). The
    thread winds across the middle of the frame through five nodes: Lire
    le ticket, Vérifier la commande, Validation (a shield), Rembourser
    1 200 €, Répondre; the Event History necklace hangs below, "Hors de
    l'app". The app light runs the first two nodes briskly, each dropping
    its LLM call (UV) and its tool call (neon) as beads that string onto
    the necklace, then reaches Validation, where the LLM's decision to
    refund drops a fifth bead. Above the agent's 500 € threshold, the
    thread stops as the subtitle reads "attend" (0:39): the node pauses,
    breathing violet, with violet ripples, EN ATTENTE DE VALIDATION (an
    hourglass) slams in under its label, and the app light dims to a
    sleeping glow, AUCUN CALCUL PENDANT L'ATTENTE: no bead forms. A day
    counter pops in above the node, "J", 09:30. On "validation" a violet
    pulse rises along a faint link to the manager, up and right (a person
    glyph on a soft halo, "Manager", no box), who appears by "manager"
    (0:40). The dramatic beat, from "même des jours" (0:41) through the
    subtitle's hold: the days fly on the sky. The counter races to J+1,
    J+2, J+3, its hours spinning, the hourglass turning over each day; the
    sun and the moon arc across the sky, which darkens each night and
    lightens each morning; the paused node breathes steadily all along,
    and the camera pushes in slowly. The counter stops on J+3, 10:15, with
    a small swell, and holds before the approval.
- **0:44** C'est validé : l'agent reprend là où il attendait.
  - Visuals: On "validé", the manager approves: neon ripples, the glyph
    and its halo turn neon, APPROUVÉ slams in beside it. A neon pulse, the
    Signal, runs down the link, lighting it, while SIGNAL : APPROUVÉ shows
    above it, and lands on the Validation node (0:45) with neon ripples:
    the node turns done, the waiting tag is knocked out and the Signal
    drops a violet bead onto the necklace. The app light wakes and, on
    "reprend", the thread resumes through Rembourser 1 200 € (the payment
    bead, neon) and Répondre (its LLM and tool beads), nine beads in all.
    TICKET RÉSOLU slams in under the thread's end with neon rings (0:47)
    and holds through the subtitle's hold, then the camera zooms through
    into the outro.

## Outro

- **0:48** Temporal : vos agents IA, résilients en production.
  - Visuals: The camera zooms through from chapter 3. The thread of the
    agent's execution comes back one last time: a comet of light, violet
    with a white head, sweeps in from the left edge along a wave, curls
    round and slows down as it closes into a loop (0:50.1). Where it
    closes, its head blooms out, and the loop tightens onto its center
    and dissolves into the official Temporal symbol, which lights up with
    a violet flare and two violet ripples; a four-pointed glint crosses
    it (0:51.1). Under the symbol, the end card rises in step by step:
    the title "Des agents IA résilients", the tagline "GRÂCE À
    L'EXÉCUTION DURABLE", then the Temporal logo. The card holds, calm,
    for about three and a half seconds until the video fades out.
