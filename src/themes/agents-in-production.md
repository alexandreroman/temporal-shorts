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

[Watch from 0:18](/themes/agents-in-production/#t=18)

Dans l'interface de Temporal, chaque décision est traçable : entrée, résultat,
heure.

## Chapter 3: Prêt pour la production

[Watch from 0:26](/themes/agents-in-production/#t=26)

Les appels en échec sont relancés, et une validation humaine peut attendre des
jours. Chaque décision est tracée, avec vos SDK d'IA habituels.

## Outro

[Watch from 0:37](/themes/agents-in-production/#t=37)

Temporal : vos agents IA, résilients en production.
