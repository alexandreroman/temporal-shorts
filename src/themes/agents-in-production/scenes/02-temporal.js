// ===================== 2. L'EXÉCUTION DURABLE AVEC TEMPORAL
// Stub: the ticket's four steps as placeholder tiles, until the chapter is built.
// The block keeps every name declared in this file local to this scene.
{
  scene({
    chapter: 2, title: "L'exécution durable avec Temporal",
    subs: [
      { text: "Avec <b>Temporal</b>, chaque étape est sauvegardée dans l'<b>Event History</b>." },
      { text: "Après un crash, l'agent reprend là où il s'était arrêté : rien n'est refait ni refacturé." },
    ],
    build(root, s) {
      s.tiles = TICKET_STEPS.map(step => iconTile(root, step.icon, step.label, USE_CASE_ROW.w, USE_CASE_ROW.h));
    },
    update(t, c, s) {
      s.tiles.forEach((e, i) => place(e, useCaseX(i), USE_CASE_ROW.y, 1, P(t, 0.1 + i * 0.1, 0.4)));
    }
  });
}
