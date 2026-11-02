# Agents IA en production avec Temporal

Comment Temporal enregistre chaque étape d'un agent IA comme un événement pour
qu'il reprenne après un crash sans rien refaire ni gaspiller de token, fait de
l'Event History sa piste d'audit dans l'interface de Temporal, et le laisse
attendre des jours la validation d'un manager.

[Watch the video](/themes/agents-in-production/)

Votre agent IA marche en démo. Mais en production ?

## Chapter 1: L'exécution durable avec Temporal

[Watch from 0:07](/themes/agents-in-production/#t=7)

Temporal enregistre chaque étape de l'agent comme un événement dans l'Event
History. Si l'agent tombe en pleine exécution, son contexte reste dans ces
événements. Une autre instance les rejoue pour se remettre à niveau, puis
poursuit le traitement.

## Chapter 2: Un agent auditable

[Watch from 0:27](/themes/agents-in-production/#t=27)

Dans l'interface de Temporal, chaque décision de l'agent est traçable : entrée,
résultat, heure.

## Chapter 3: Une validation humaine

[Watch from 0:39](/themes/agents-in-production/#t=39)

Au-delà de 500 €, l'agent attend la validation d'un manager, même des jours.
C'est validé : l'agent reprend là où il attendait.

## Outro

[Watch from 0:52](/themes/agents-in-production/#t=52)

Temporal : vos agents IA, résilients en production.
