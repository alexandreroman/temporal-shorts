// ===================== 4. DÉJÀ EN PRODUCTION
// Stub: the three company names as text, until the chapter is built.
// The block keeps every name declared in this file local to this scene.
{
  const COMPANIES = ['OpenAI', 'Cursor', 'Lovable'];
  scene({
    chapter: 4, title: 'Déjà en production',
    subs: [
      { text: "OpenAI fait tourner Codex sur Temporal, et Cursor et Lovable s'y appuient aussi." },
    ],
    build(root, s) {
      s.names = COMPANIES.map(name => E(root, name, '', { fontSize: '96px', letterSpacing: '-2px' }));
    },
    update(t, c, s) {
      s.names.forEach((e, i) => place(e, 960, 335 + i * 180, 1, P(t, 0.1 + i * 0.15, 0.4)));
    }
  });
}
