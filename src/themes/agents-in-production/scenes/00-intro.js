// ===================== INTRO
// Title on the left; on the right, the agentic loop (Réfléchir, Agir, Observer) with its token running round it on
// the ambient clock: the agent at work, the question being whether it holds up in production.
// The block keeps every name declared in this file local to this scene.
{
  // the title block: titleFont 100 (as human-in-the-loop and ai-agent-security), lowered from the default 116 px at
  // which its second line would run into the loop; its fixed even box round its natural 995.7 x 377 px rests on whole
  // pixels at x 120-1116, y 326-704, 166 px clear of the loop
  const TITLE = { x: 618, y: 515, font: 100, box: [996, 378] };
  // the loop: its center, radius and node size; it spans x 1282-1796 and y 263-769 (THINK's orb to the ACT and
  // OBSERVE labels), centered on y 515 with the title
  const LOOP = { cx: 1540, cy: 548, r: 220, node: 130 };
  // the token's speed round the loop, in degrees per second of the ambient clock
  const TOKEN_SPEED = 110;

  scene({
    pre: 1.0,
    subs: [
      { text: "Votre agent IA marche en démo. Mais en production\u202f?" },
    ],
    build(root, s) {
      s.svg = svgLayer(root);
      // no kicker: the logo, the title and the tagline
      s.t = makeTitleBlock(root, null, 'Votre agent IA<br>est-il prêt pour la prod\u202f?',
        "L'EXÉCUTION DURABLE AVEC TEMPORAL", { titleFont: TITLE.font, titleLineHeight: 1.04, box: TITLE.box });
      s.loop = makeAgentLoop(root, s.svg, LOOP.cx, LOOP.cy, LOOP.r, {
        node: LOOP.node, labels: ['Réfléchir', 'Agir', 'Observer'], centerLabel: 'Boucle<br>agentique',
        // RÉFLÉCHIR, 132 px wide, ends 23 px left of the orb rather than touching it
        thinkLabelDx: -24,
      });
    },
    update(t, c, s) {
      rise(s.t, TITLE.x, TITLE.y, P(t, 0.15, 0.9));
      // the token starts at THINK once the loop has drawn, then turns on the ambient clock
      const deg = t >= 1.6 ? -90 + (Math.max(0, G - 1.6) * TOKEN_SPEED) % 360 : null;
      placeAgentLoop(s.loop, t, 0.4, { deg, centerAt: 1.2 });
    }
  });
}
