# Agents IA en production avec Temporal

Comment Temporal enregistre chaque étape d'un agent IA comme un événement pour
qu'il reprenne après un crash sans rien refaire ni gaspiller de token, fait de
l'Event History sa piste d'audit dans l'interface de Temporal, et le laisse
attendre une validation humaine aussi longtemps qu'il faut, sans perdre son
contexte.

[Watch the video](/themes/agents-in-production/)

Votre agent IA marche en démo. Mais en production ?

## Chapter 1: L'exécution durable avec Temporal

[Watch from 0:07](/themes/agents-in-production/#t=7)

Temporal enregistre chaque étape de l'agent comme un événement dans l'Event
History. Si l'agent tombe en pleine exécution, son contexte reste dans ces
événements. Une autre instance les rejoue pour se remettre à niveau, puis
poursuit le traitement.

## Chapter 2: Un agent auditable

[Watch from 0:26](/themes/agents-in-production/#t=26)

Dans l'interface de Temporal, chaque décision de l'agent est traçable : entrée,
résultat, heure.

## Chapter 3: Une validation humaine

[Watch from 0:38](/themes/agents-in-production/#t=38)

Human in the loop : l'agent attend une validation humaine, aussi longtemps qu'il
faut. Grâce à un timer durable, même redémarré des jours plus tard, il garde son
contexte.

## Outro

[Watch from 0:53](/themes/agents-in-production/#t=53)

Temporal : vos agents IA, résilients en production.
