# Agents IA en production avec Temporal

Comment l'exécution durable de Temporal garde la progression d'un agent IA après
un crash, sans rien refaire ni refacturer, et fait de l'Event History sa piste
d'audit dans l'interface de Temporal.

[Watch the video](/themes/agents-in-production/)

Votre agent IA marche en démo. Mais en production ?

## Chapter 1: L'exécution durable avec Temporal

[Watch from 0:06](/themes/agents-in-production/#t=6)

Avec Temporal, chaque étape est sauvegardée dans l'Event History. Après un
crash, l'agent reprend là où il s'était arrêté : rien n'est refait ni refacturé.

## Chapter 2: Un agent auditable

[Watch from 0:19](/themes/agents-in-production/#t=19)

Dans l'interface de Temporal, chaque décision est traçable : entrée, résultat,
heure.

## Chapter 3: Une validation humaine

[Watch from 0:28](/themes/agents-in-production/#t=28)

Dès 500 €, l'agent attend un manager, même des jours. Validé : l'agent reprend
là où il attendait.

## Chapter 4: Prêt pour la production

[Watch from 0:37](/themes/agents-in-production/#t=37)

Les appels en échec sont relancés, et une validation humaine peut attendre des
jours. Chaque décision est tracée, avec vos SDK d'IA habituels.

## Outro

[Watch from 0:48](/themes/agents-in-production/#t=48)

Temporal : vos agents IA, résilients en production.
