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
    lands. On the right, the agentic loop pops in (Réfléchir, the LLM orb,
    then Agir and Observer, "Boucle agentique" in its center) and its
    neon token races round it, two laps at full speed: the agent at work,
    in a demo. As "Mais" is read, the loop breaks: it glitches (red
    flicker, jitter), then turns red, the token frozen on its arc, a "?"
    over the orb, "prod ?" red in the title, with a red flash and a
    camera jolt (0:03.9). The broken loop holds for about a second, then
    reboots (0:04.8), its token setting off again from Réfléchir; the
    calm title card, as the subtitle ends, is the theme's link preview
    image. A hold of about a second on the calm loop, then the camera
    zooms through into chapter 1.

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
    History necklace: a string hanging from the Temporal symbol, its
    clasp, "HORS DE L'APP" under the clasp and EVENT HISTORY written
    along the string. At the lower left, two counters made of light:
    APPELS LLM FACTURÉS, 0, and REMBOURSEMENT, 0 €. Instance A's light, a
    violet halo labelled "INSTANCE A / EXÉCUTE L'AGENT", is born at the
    thread's start and drives its head: the lit part, violet to UV, runs
    behind it. On each node (from 0:07.8, one every 1.85 s) the orb runs
    (a violet spinner), then two beads drop from it and string onto the
    necklace, where each freezes, saved (a flash, a ring closing in): the
    LLM call in UV (0:07.9, 0:09.8, 0:11.6), its tool call in neon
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
    neon under the bill's 3 (0:18.3), then "UNE SEULE FOIS" beside the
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
    fade). The thread, the necklace and the counters slide out to the left and
    fade, while the Event History grows out of the necklace as a card of its
    eight rows, narrows and travels left, at 0.9 times its size, in a calm move
    of a second and a half. A window in the look of the Temporal Web UI (dark
    mode, collapsed sidebar) slides in from the right: the Event History tab of
    the Workflow `support-ticket-4821`, COMPLETED, 53 events, newest first
    (Event ID, Timestamp, Event Type, Details). The highlight scans the card's
    rows down to row 5, "Appel LLM : rembourser", the agent's decision to refund
    the customer. Once "décision" is read (0:28.4), the other rows dim and a UV
    line ties row 5 to event 31 of the window, Activity Task Completed of the
    `callLlm` Activity, framed in UV; it expands as in the real UI, pushing the
    events below out of the table, and the camera pushes in onto the window over
    1.3 s until it fills the frame (0:30.3), the card and the line dimming out
    of shot. Side by side: event 29, Activity Task Scheduled (Activity Type
    `callLlm`), with its Input, and event 31, Activity Task Completed, with its
    Result, pretty-printed as the UI does (two-space indent, keys in
    alphabetical order, keys in the UI's link blue): Input `{"messages":
    [{"content": "Bonjour, je veux être remboursé de la commande A-1042.",
    "role": "user"}], "ticketId": 4821, "tools": ["check_order",
    "refund_payment", "send_reply"]}`; Result `{"stopReason": "tool_use",
    "toolCalls": [{"arguments": {"amount": 89, "currency": "EUR", "orderId":
    "A-1042"}, "name": "refund_payment"}]}`. The Input box (0:30.3), then the
    Result box (0:31.9) light up in UV, each held 1.6 s so its key line reads, a
    scan band sweeping each from top to bottom, then the times of event 31,
    14:32:07.41 (0:33.5). Then the dramatic beat (0:34.2): AUDITABLE, a neon
    stamp, slams onto the lower right of the Input box (clear of its text),
    tilted, with a neon flash, neon rings and a jolt of the camera, while the
    frame round the event turns neon. It holds about 1.7 s, then the camera
    zooms through into chapter 03. The UI text and the JSON stay in English, as
    in the product, but for the customer's message.

## 03 Une validation humaine

- **0:27** Au-delà de 500 €, l'agent attend la validation d'un manager,
  même des jours.
  - Visuals: The camera zooms through from chapter 2. Two columns: on the
    left the WORKER panel, EXÉCUTE L'AGENT, with a calendar ("J",
    14:32) and its CALCUL meter, a violet load line scrolling; on the
    right the TEMPORAL panel, "Hors de l'app", and the Event History of
    another ticket: "Ticket : remboursement de 1 200 €", "Commande :
    livrée, éligible", then "Appel LLM : rembourser 1 200 €", flown in on
    an APPEL LLM card, each tagged SAUVEGARDÉ. Above the agent's 500 €
    threshold, the Workflow pauses as the subtitle reads "attend" (0:29):
    a violet EN ATTENTE DE VALIDATION tag, with an hourglass, slams into
    the next row's slot with violet ripples. The WORKER turns INACTIF,
    its gear stops and its meter falls to 0 % and runs flat. On
    "validation", a violet spark carries the request to the manager (an
    avatar, MANAGER), whose white card pops in by "manager" (0:30):
    VALIDATION DEMANDÉE, Remboursement, 1 200 €, "Seuil de l'agent :
    500 €", an APPROUVER button; AUCUN CALCUL PENDANT L'ATTENTE settles on
    the flat meter, and the request holds a moment. The dramatic beat,
    from "même des jours" (0:31) through the subtitle's hold: the days fly
    by. The calendar races from J to J+3, its hours spinning and its day
    number rolling up at each midnight, the hourglass turning over each
    day, while each night dims the whole stage but the calendar, and the
    camera pushes in slowly. The calendar stops on J+3, 10:15, and holds
    before the approval.
- **0:34** C'est validé : l'agent reprend là où il attendait.
  - Visuals: On "validé", the manager taps APPROUVER: a ripple, and the
    button turns neon, APPROUVÉ with a check, which holds a moment. A neon
    SIGNAL : APPROUVÉ pill flies from it into the Event History and lands
    on the waiting slot (0:35), knocking the tag out: the row reads
    "Signal : approuvé par le manager", SAUVEGARDÉ. Everything restarts at
    once, on "reprend": neon ripples, a camera kick, the card and the
    WORKER glowing neon, the calendar's band turning neon, the WORKER back
    to REPREND, then EXÉCUTE L'AGENT, its gear and meter running again.
    The camera pulls back to the wide framing as two APPEL D'OUTIL cards
    fly from the WORKER and the rows right after the wait are saved:
    "Paiement : 1 200 € remboursés", "E-mail : réponse envoyée". TICKET
    RÉSOLU slams into the card's header with neon rings (0:37) and holds
    through the subtitle's hold, then the camera zooms through into the
    outro.

## Outro

- **0:48** Temporal : vos agents IA, résilients en production.
  - Visuals: The camera zooms through from chapter 3. The LLM orb drops
    in and lands on a beat, with a small bounce, a violet glow and violet
    ripples, then looks up at the end card, which rises in step by step:
    the title "Des agents IA résilients", the tagline "GRÂCE À
    L'EXÉCUTION DURABLE", then the Temporal logo, which a four-pointed
    glint crosses (0:50.8). The card holds, calm, for about four seconds
    until the video fades out.
