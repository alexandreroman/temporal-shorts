# Agents IA en production avec Temporal

Les agents IA en production face aux crashs, aux API saturées, aux
remboursements en double et aux appels LLM refacturés, et comment l'exécution
durable de Temporal les rend fiables.

[Watch the video](/themes/agents-in-production/)

Votre agent IA marche en démo. Mais en production ?

## Chapter 1: Ce qui casse en production

[Watch from 0:06](/themes/agents-in-production/#t=6)

Un agent enchaîne les étapes : appels au LLM et aux outils. Un crash, une API
saturée : le contexte est perdu, l'agent repart de zéro. Les appels au LLM sont
refacturés et Léa est remboursée deux fois.

## Chapter 2: L'exécution durable avec Temporal

[Watch from 0:22](/themes/agents-in-production/#t=22)

Avec Temporal, chaque étape est sauvegardée dans l'Event History. Après un
crash, l'agent reprend là où il s'était arrêté : rien n'est refait ni refacturé.

## Chapter 3: Prêt pour la production

[Watch from 0:34](/themes/agents-in-production/#t=34)

Les appels en échec sont relancés, et une validation humaine peut attendre des
jours. Chaque décision est tracée, avec vos SDK d'IA habituels.

Source: [Documentation Temporal, Durable AI](https://docs.temporal.io/ai)

## Chapter 4: Déjà en production

[Watch from 0:46](/themes/agents-in-production/#t=46)

OpenAI fait tourner Codex sur Temporal ; Cursor et Lovable s'y appuient aussi.

Sources: [Blog Temporal, mai 2025](https://temporal.io/blog/improving-java-sdk-codex-openai), [Communiqué Temporal, septembre 2026](https://temporal.io/news/temporal-raises-550m-at-a-12-55b-valuation)

## Outro

[Watch from 0:52](/themes/agents-in-production/#t=52)

Temporal : vos agents IA, fiables en production.
