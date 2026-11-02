// ===================== 1. CE QUI CASSE EN PRODUCTION
// Stub: the ticket's four steps as placeholder tiles, until the chapter is built.
// The block keeps every name declared in this file local to this scene.
{
  scene({
    chapter: 1, title: 'Ce qui casse en production',
    subs: [
      { text: "Un agent enchaîne les étapes : appels au <b>LLM</b>, appels d'outils." },
      { text: "Un crash, une API saturée : le contexte est perdu, l'agent repart de zéro." },
      { text: "Les appels au LLM sont refacturés, et Léa est remboursée deux fois." },
    ],
    build(root, s) {
      s.tiles = TICKET_STEPS.map(step => iconTile(root, step.icon, step.label, USE_CASE_ROW.w, USE_CASE_ROW.h));
    },
    update(t, c, s) {
      s.tiles.forEach((e, i) => place(e, useCaseX(i), USE_CASE_ROW.y, 1, P(t, 0.1 + i * 0.1, 0.4)));
    }
  });
}
