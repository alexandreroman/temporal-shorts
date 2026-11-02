# Agents IA en production avec Temporal

Comment Temporal enregistre chaque étape d'un agent IA comme un événement pour
qu'il reprenne après un crash sans rien refaire ni gaspiller de token, fait de
l'Event History sa piste d'audit dans l'interface de Temporal, et le laisse
attendre une validation humaine aussi longtemps qu'il faut, sans perdre son
contexte.

[Watch the video](/themes/agents-in-production/)

Votre agent IA marche en démo. Mais en production ?

## Chapter 1: L'exécution durable avec Temporal

[Watch from 0:05](/themes/agents-in-production/#t=5)

Temporal enregistre chaque étape de l'agent comme un événement dans l'Event
History. Si l'agent tombe en pleine exécution, son contexte reste dans ces
événements. Une autre instance les rejoue pour se remettre à niveau, puis
poursuit le traitement. Le contexte étant sauvegardé, aucun token n'est gaspillé
à la reprise.

## Chapter 2: Un agent auditable

[Watch from 0:23](/themes/agents-in-production/#t=23)

Dans l'interface de Temporal, on retrace chaque décision de l'agent, étape par
étape. Chaque appel au LLM y est enregistré : on comprend pourquoi l'agent a
pris sa décision.

## Chapter 3: Une validation humaine

[Watch from 0:36](/themes/agents-in-production/#t=36)

Une validation humaine peut prendre des jours : avec Temporal, l'agent l'attend
sans rien bloquer. Grâce à un timer durable, même redémarré des jours plus tard,
l'agent garde son contexte.

## Outro

[Watch from 0:51](/themes/agents-in-production/#t=51)

En production, les agents IA ont besoin d'exécution durable. Utilisez Temporal
pour rendre vos agents IA résilients.
