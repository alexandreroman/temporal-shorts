# Agents IA en production avec Temporal

Comment Temporal enregistre chaque étape d'un agent IA comme un événement pour
qu'il reprenne après un crash sans rien refaire ni gaspiller de token, fait de
l'Event History sa piste d'audit dans l'interface de Temporal, et le laisse
attendre une validation humaine aussi longtemps qu'il faut, sans perdre son
contexte.

[Voir la vidéo](/themes/agents-in-production/?lang=fr)

Votre agent IA marche en démo. Mais en production ?

## Chapitre 1 : L'exécution durable avec Temporal

[Voir à partir de 0:06](/themes/agents-in-production/?lang=fr#t=6)

Temporal enregistre chaque étape de l'agent comme un événement dans l'Event
History. Si l'agent tombe en pleine exécution, son contexte reste dans ces
événements. Une autre instance les rejoue pour se remettre à niveau, puis
poursuit le traitement. Le contexte étant sauvegardé, aucun token n'est gaspillé
à la reprise.

## Chapitre 2 : Un agent auditable

[Voir à partir de 0:31](/themes/agents-in-production/?lang=fr#t=31)

Dans l'interface de Temporal, on retrace chaque décision de l'agent, étape par
étape. Chaque appel au LLM y est enregistré : on comprend pourquoi l'agent a
pris sa décision.

## Chapitre 3 : Une validation humaine

[Voir à partir de 0:46](/themes/agents-in-production/?lang=fr#t=46)

Une validation humaine peut prendre des jours : avec Temporal, l'agent l'attend
sans rien bloquer. Grâce à un timer durable, même redémarré des jours plus tard,
l'agent garde son contexte.

## Conclusion

[Voir à partir de 1:04](/themes/agents-in-production/?lang=fr#t=64)

En production, les agents IA ont besoin d'exécution durable. Utilisez Temporal
pour rendre vos agents IA résilients.
