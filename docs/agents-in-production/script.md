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

- **0:06** Avec Temporal, chaque étape de l'agent est sauvegardée dans
  l'Event History.
  - Visuals: The camera zooms through from the intro and opens close on
    INSTANCE A, its Contexte panel and the first step tiles (Ticket,
    Commande, Remboursement; Réponse is off screen): the Ticket step is
    already running. The close shot holds, then the camera pulls back
    over a second (0:07.6) to the whole composition while the TEMPORAL
    panel, "Hors de l'app", fades in on the right with its Event History
    card, and the APPELS LLM FACTURÉS and REMBOURSEMENTS counters pop in
    under the instance. Steps 1 to 3 run at an unhurried pace, one call
    every 0.8 s from 0:08.3, each tile swelling as it turns done: each
    LLM call (APPEL LLM card) and tool call (APPEL D'OUTIL card) flies
    from the context to the history with a spark in its wake and lands
    with a small ring, where its row appears with a SAUVEGARDÉ tag
    ("Appel LLM : lire le ticket", "Ticket : remboursement de 89 €",
    ...). The bill counts 3 calls and REMBOURSEMENTS reads 89 € once the
    refund row is saved (0:12.9). Step 4 starts.
- **0:13** Après un crash, l'agent reprend là où il s'était arrêté : rien
  n'est refait, rien n'est refacturé.
  - Visuals: The crash, the chapter's dramatic beat (0:13.9): instance A
    glitches (red flicker, jitter, a red and UV RGB split), then a strong
    red flash, the bolt beside the Réponse tile, clear of its icon and
    status mark, the camera kicks toward instance A for a moment and the
    app side shakes hard while the TEMPORAL side stays still; the context
    blocks burst out of the panel and fall away, VIDE shows, and the
    history marks the six saved rows and draws "CRASH ICI" under them.
    Instance A holds dead, VIDE, for a beat of silence (until 0:15.4),
    then greys, drops and fades; INSTANCE B slides in (EN ATTENTE,
    NOUVELLE INSTANCE, a violet glow) and the violet "Depuis le début"
    arc draws. Temporal hands it the agent: an AGENT DE SUPPORT chip
    flies from the history to its status (0:16.4 to 0:17.2), violet
    rings leaving the history with it and meeting it at B, which reads
    REPREND, then REJOUE… as a cascade hands the six saved rows back one
    after the other, one every 0.3 s (0:17.7 to 0:19.2), each row lit in
    turn, its card flying into the context with a violet spark, tagged
    RÉUTILISÉ, the step ticks following; then the tags read "RÉUTILISÉ,
    PAS REFACTURÉ" (LLM rows) and "RÉUTILISÉ, PAS REFAIT" (tool rows)
    (0:19.7). "RIEN DE REFACTURÉ" slams into the bill in neon (0:19.8),
    its border flaring neon; then "UNE SEULE FOIS" under REMBOURSEMENTS,
    89 € (0:20.5). Step 4 runs (EXÉCUTE L'AGENT): its LLM call, the
    fourth and last billed, and its e-mail are saved, then TICKET RÉSOLU
    slams into the history's header (0:22.7), neon rings bursting from
    it and the card glowing neon for a moment. The final composition
    holds for about two seconds, the camera at rest on the wide framing,
    and the chapter ends on this frame, with no fade-out: chapter 02
    opens on it.

## 02 Un agent auditable

- **0:25** Dans l'interface de Temporal, chaque décision de l'agent est
  traçable : entrée, résultat, heure.
  - Visuals: The chapter opens on the last frame of chapter 01 (a hard cut, no
    fade). Everything but the Event History card slides out to the left and
    fades, while the card sheds its tags, crash marks and TICKET RÉSOLU chip,
    narrows to its rows and travels left, at 0.9 times its size, in a calm
    move of a second and a half. A window in the look of the Temporal Web UI
    (dark mode, collapsed sidebar) slides in from the right: the Event History
    tab of the Workflow `support-ticket-4821`, COMPLETED, 53 events, newest
    first (Event ID, Timestamp, Event Type, Details). The highlight scans the
    card's rows down to row 5, "Appel LLM : rembourser", the agent's decision
    to refund the customer. Once "décision" is read (0:28.4), the other rows
    dim and a UV line ties row 5 to event 31 of the window, Activity Task
    Completed of the `callLlm` Activity, framed in UV; it expands as in the
    real UI, pushing the events below out of the table, and the camera pushes
    in onto the window over 1.3 s until it fills the frame (0:30.3), the card
    and the line dimming out of shot. Side by side: event 29, Activity Task
    Scheduled (Activity Type `callLlm`), with its Input, and event 31,
    Activity Task Completed, with its Result, pretty-printed as the UI does
    (two-space indent, keys in alphabetical order, keys in the UI's link
    blue): Input `{"messages": [{"content": "Bonjour, je veux être remboursé
    de la commande A-1042.", "role": "user"}], "ticketId": 4821, "tools":
    ["check_order", "refund_payment", "send_reply"]}`; Result `{"stopReason":
    "tool_use", "toolCalls": [{"arguments": {"amount": 89, "currency": "EUR",
    "orderId": "A-1042"}, "name": "refund_payment"}]}`. The Input box
    (0:30.3), then the Result box (0:31.9) light up in UV, each held 1.6 s so
    its key line reads, a scan band sweeping each from top to bottom, then the
    times of event 31, 14:32:07.41 (0:33.5). Then the dramatic beat (0:34.2):
    AUDITABLE, a neon stamp, slams onto the lower right of the Input box
    (clear of its text), tilted, with a neon flash, neon rings and a jolt of
    the camera, while the frame round the event turns neon. It holds about
    1.7 s, then the camera zooms through into chapter 03. The UI text and the
    JSON stay in English, as in the product, but for the customer's message.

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
