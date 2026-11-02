# Agents IA en production avec Temporal

Comment l'exécution durable de Temporal garde la progression d'un agent IA après
un crash, sans rien refaire ni refacturer, et fait de l'Event History sa piste
d'audit dans l'interface de Temporal.

[Watch the video](/themes/agents-in-production/)

Votre agent IA marche en démo. Mais en production ?

## Chapter 1: L'exécution durable avec Temporal

[Watch from 0:07](/themes/agents-in-production/#t=7)

Avec Temporal, chaque étape de l'agent est sauvegardée dans l'Event History.
Après un crash, l'agent reprend là où il s'était arrêté : rien n'est refait,
rien n'est refacturé.

## Chapter 2: Un agent auditable

[Watch from 0:25](/themes/agents-in-production/#t=25)

Dans l'interface de Temporal, chaque décision de l'agent est traçable : entrée,
résultat, heure.

## Chapter 3: Une validation humaine

[Watch from 0:37](/themes/agents-in-production/#t=37)

Au-delà de 500 €, l'agent attend la validation d'un manager, même des jours.
C'est validé : l'agent reprend là où il attendait.

## Outro

[Watch from 0:49](/themes/agents-in-production/#t=49)

Temporal : vos agents IA, résilients en production.
