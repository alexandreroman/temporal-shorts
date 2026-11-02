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
most: subtitles are rephrased or trimmed before any time is added.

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

The running example: a customer support agent handles ticket #4821, in
which Léa asks for a refund of 89 €. Four steps, Ticket ("Lire le
ticket"), Commande ("Vérifier la commande"), Remboursement ("Rembourser")
and Réponse ("Répondre"), each one LLM call then one tool call: eight
Event History rows. Without Temporal (ch1), a crash makes the agent start
over: the LLM calls are billed again and Léa is refunded twice. With
Temporal (ch2), the agent resumes where it stopped: one refund, nothing
billed twice.

There is no "What you can build" chapter: the video ends on its recap,
as ai-agent-security does.

### Sources

Third-party companies appear as text, never as logos. The pages below
are a research record: the scenes carry no `sources` field, as the video
plays at the conference.

- Chapter 3, the Event History as an audit trail: every Event has the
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
- Chapter 4, the AI SDKs: Temporal's integrations with the OpenAI Agents
  SDK and Pydantic AI (Temporal documentation, Durable AI):
  <https://docs.temporal.io/ai>

## Intro

- **0:01** Votre agent IA marche en démo. Mais en production ?
  - Visuals: Temporal logo, kicker "TECH.ROCKS PARIS", title "Votre agent
    IA est-il prêt pour la prod ?", tagline "L'EXÉCUTION DURABLE AVEC
    TEMPORAL"; on the right, the agentic loop draws (Réfléchir, the LLM
    orb, then Agir and Observer, "Boucle agentique" in its center) and a
    token runs round it: the agent at work.

## 01 Ce qui casse en production

- **0:06** Un agent enchaîne les étapes : appels au LLM et aux outils.
  - Visuals: Top row, the four step tiles Ticket, Commande, Remboursement,
    Réponse; below them, the INSTANCE A panel with its Contexte panel, and
    in the right column the APPELS LLM FACTURÉS counter (a strip of eight
    cells) above the REMBOURSEMENTS counter. Instance A runs the agent:
    steps 1 to 3 run and complete, each LLM call adds a UV cell to the
    bill (3), and the context fills with a block per LLM call and per
    tool result. As Remboursement completes, a neon "+89 €" chip flies
    into REMBOURSEMENTS: 89 €. Step 4, Réponse, starts.
- **0:11** Un crash, une API saturée : le contexte est perdu, l'agent repart
  de zéro.
  - Visuals: A flash, a red bolt on the Réponse tile, the screen shakes;
    step 4 fails, instance A reads CRASH and a red CRASH tag pops under
    Commande, then "429 API SATURÉE" under Remboursement. The context
    blocks fall and the panel reads VIDE. The dead instance greys, drops
    and fades with its context panel and both tags; INSTANCE B slides in
    to its place with an empty context, a violet glow and a NOUVELLE
    INSTANCE tag, its status REPART DE ZÉRO. The red "Repart de zéro" arc
    draws from Réponse back to Ticket.
- **0:16** Les appels au LLM sont refacturés et Léa est remboursée deux fois.
  - Visuals: Instance B runs steps 1 to 3 again from scratch. Each LLM call
    is billed again: the bill jolts and glows red, its number swells and
    a red cell fills, "+1 refacturé" up to "+3 refacturés", the border
    stays red. As Remboursement completes again (a red glow on the tile),
    a red "+89 €" chip flies in and REMBOURSEMENTS slams to 178 € in red,
    the tile swelling and jolting with a red halo, "DEUX FOIS !" under
    the amount.

## 02 L'exécution durable avec Temporal

- **0:22** Avec Temporal, chaque étape est sauvegardée dans l'Event History.
  - Visuals: The same four step tiles, smaller, above two columns: on the
    left INSTANCE A with its Contexte panel, the APPELS LLM FACTURÉS and
    REMBOURSEMENTS counters below it; on the right the TEMPORAL panel,
    "Hors de l'app", holding the Event History card. Steps 1 to 3 run:
    each LLM call (APPEL LLM card) and tool call (APPEL D'OUTIL card)
    flies from the context to the history, where its row appears with a
    SAUVEGARDÉ tag ("Appel LLM : lire le ticket", "Ticket : Léa, 89 € à
    rembourser", ...). The bill counts 3 calls and REMBOURSEMENTS reads
    89 € once the refund row is saved. Step 4 starts.
- **0:27** Après un crash, l'agent reprend là où il s'était arrêté : rien
  n'est refait ni refacturé.
  - Visuals: Flash, bolt on the Réponse tile, shake: step 4 fails, the
    context empties, the history marks the six saved rows and draws
    "CRASH ICI" under them. Instance A greys, drops and fades; INSTANCE B
    slides in (EN ATTENTE, NOUVELLE INSTANCE, a violet glow) and the
    violet "Depuis le début" arc draws. Temporal hands it the agent: an
    AGENT DE SUPPORT chip flies from the history to its status, which
    reads REPREND, then REJOUE… as the six saved rows fly back one by one
    into the context, tagged RÉUTILISÉ, then "RÉUTILISÉ, PAS REFACTURÉ"
    (LLM rows) and "RÉUTILISÉ, PAS REFAIT" (tool rows). The bill reads
    "RIEN DE REFACTURÉ" with a neon border; REMBOURSEMENTS stays at 89 €,
    "UNE SEULE FOIS" in neon. Step 4 runs (EXÉCUTE L'AGENT): its LLM
    call, the fourth and last billed, and its e-mail are saved, then a
    TICKET RÉSOLU tag pops in the history's header. The chapter ends on
    this frame, with no fade-out: chapter 03 opens on it.

## 03 Un agent auditable

- **0:34** Dans l'interface de Temporal, chaque décision est traçable :
  entrée, résultat, heure.
  - Visuals: The chapter opens on the last frame of chapter 02 (a match
    cut, no fade). Everything but the Event History card slides out to the
    left and fades, while the card sheds its tags, crash marks and TICKET
    RÉSOLU chip, narrows to its rows and travels left, at 0.9 times its
    size. A window in the look of the Temporal Web UI (dark mode, collapsed
    sidebar) slides in from the right: the Event History tab of the
    Workflow `support-ticket-4821`, COMPLETED, 53 events, newest first
    (Event ID, Timestamp, Event Type, Details). The highlight scans the
    card's rows down to row 5, "Appel LLM : rembourser", the agent's
    decision to refund Léa. As "décision" is read (0:37), the other rows
    dim and a UV line ties row 5 to event 31 of the window, Activity Task
    Completed of the `callLlm` Activity, framed in UV; it expands as in
    the real UI, pushing the events below out of the table: event 29,
    Activity Task Scheduled (Activity Type `callLlm`), with its Input
    `{"message": "Léa demande un remboursement de 89 €", "order":
    "Livrée, éligible"}`, and event 31 with its Result `{"decision":
    "Rembourser 89 €"}`. The Input box, then the Result box light up in
    UV as "entrée" and "résultat" are read, then the time of event 31,
    14:32:07.41, as "heure" is read. At 0:40 the frame turns neon and an
    AUDITABLE tag pops on its top edge, held to the end of the chapter.
    The UI text stays in English, as in the product.

## 04 Prêt pour la production

- **0:42** Les appels en échec sont relancés, et une validation humaine
  peut attendre des jours.
  - Visuals: The recap row of four tiles; each grows in as its words are
    read and lights up in UV until the next one lands: RELANCES
    AUTOMATIQUES ("LLM saturé, outil en panne"), then VALIDATION HUMAINE
    ("une validation attend 3 jours").
- **0:48** Chaque décision est tracée, avec vos SDK d'IA habituels.
  - Visuals: VISIBILITÉ TOTALE ("l'Event History, pas à pas"), then VOS
    SDK D'IA ("OpenAI Agents SDK, Pydantic AI"), lit for a moment before
    the row rests.

## Outro

- **0:53** Temporal : vos agents IA, fiables en production.
  - Visuals: The LLM orb pops in and looks up at the title "Agents IA en
    production", tagline "FIABLES, DE LA DÉMO À LA PROD", Temporal logo.
