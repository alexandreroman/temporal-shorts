// ===================== OUTRO
// End card; above the title, the LLM orb pops in and looks up at it, as in durable-ai-agents' outro: the agent,
// resilient in production.
// The block keeps every name declared in this file local to this scene.
{
  scene({
    pre: 0.4, post: 2.6,
    // orb and end card, centered on y 515
    shift: [0, 51],
    subs: [{ text: "Temporal\u00a0: vos agents IA, résilients en production." }],
    build(root, s) {
      s.t = makeEndCard(root, 'Des agents IA résilients', "GRÂCE À L'EXÉCUTION DURABLE DE TEMPORAL");
      s.llm = makeLLM(root, 120, '');
    },
    update(t, c, s) {
      placeEndCard(s.t, t);
      const p = backPop(t, 0.1, 0.7);
      place(s.llm.root, 960, 286, p.s, p.o);
      llmState(s.llm, { lookY: 0.4 });
    }
  });
}
