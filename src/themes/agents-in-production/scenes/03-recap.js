// ===================== 3. PRÊT POUR LA PRODUCTION
// Stub: the four recap tiles, unlit, until the chapter is built.
// The block keeps every name declared in this file local to this scene.
{
  const BENEFITS = [
    ['retry', 'Relances automatiques', 'LLM saturé, outil en panne'],
    ['user', 'Validation humaine', 'une validation attend 3 jours'],
    ['eye', 'Visibilité totale', "chaque décision dans l'Event History"],
    ['code', "Vos SDK d'IA", 'OpenAI Agents SDK, Pydantic AI'],
  ];
  scene({
    chapter: 3, title: 'Prêt pour la production',
    subs: [
      { text: "Les appels en échec sont relancés, et une validation humaine peut attendre des jours." },
      { text: "Chaque décision est tracée, avec les SDK d'IA que vous utilisez déjà." },
    ],
    build(root, s) {
      s.tiles = BENEFITS.map(([icon, label, example]) =>
        useCaseTile(root, icon, label, example, USE_CASE_ROW.w, USE_CASE_ROW.h, 2));
    },
    update(t, c, s) {
      s.tiles.forEach((e, i) => place(e, useCaseX(i), USE_CASE_ROW.y, 1, P(t, 0.1 + i * 0.1, 0.4)));
    }
  });
}
