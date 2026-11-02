// ===================== INTRO
// Title on the left; on the right, the agentic loop (Réfléchir, Agir, Observer). The title slams in with a jolt of
// the camera and a violet glow, the loop pops in and its token races round it: the agent works, in a demo. As the
// subtitle asks "Mais en production ?", the loop breaks: it glitches, then turns red with the token frozen, the orb
// puzzled ("?"), "prod ?" red in the title, a red flash and a camera jolt. The loop then reboots, its token setting
// off again from THINK, and the scene zooms through into chapter 1 (setCamera), which answers the question.
// The title card at rest, as the subtitle ends, is the theme's social.png: the loop is calm again by then.
// The block keeps every name declared in this file local to this scene.
{
  // the title block: titleFont 100 (as human-in-the-loop and ai-agent-security), lowered from the default 116 px at
  // which its second line would run into the loop; its fixed even box round its natural 995.7 x 377 px rests on whole
  // pixels at x 120-1116, y 326-704, 166 px clear of the loop
  const TITLE = { x: 618, y: 515, font: 100, box: [996, 378] };
  // the title's slam: it falls from SLAM.scale times its size onto the stage from SLAM.at, landing SLAM.d seconds
  // later with a jolt of the camera (SLAM.jolt px) and a violet glow round its letters
  const SLAM = { at: 0.25, d: 0.4, scale: 1.16, jolt: 6 };
  // the loop: its center, radius and node size; it spans x 1282-1796 and y 263-769 (THINK's orb to the ACT and
  // OBSERVE labels), centered on y 515 with the title
  const LOOP = { cx: 1540, cy: 548, r: 220, node: 130 };
  // the token's race in the demo: it sets off from THINK at RACE.at and speeds up over RACE.ramp seconds to a steady
  // speed, at which it runs RACE.laps laps and stops at RACE.stopDeg as "Mais" is read: on the arc from OBSERVE back
  // to THINK, where no node hides it (about 590 degrees per second)
  const RACE = { at: 1.5, ramp: 0.4, laps: 2, stopDeg: 210 };
  // the token's cruise after the reboot, in degrees per second of the ambient clock
  const CRUISE_SPEED = 150;
  // the break, in seconds from the moment "Mais" is read: the loop glitches (the 0.35 s of crashGlitch), breaks at
  // GLITCH_D (flash, jolt, red loop, frozen token), holds broken, and reboots at REBOOT, its "?" fading out over
  // REBOOT_D, gone just before the subtitle ends (1.61 s after "Mais"); the token then sets off again from THINK, so
  // that it runs between THINK and ACT, clear of both, as the subtitle ends
  const GLITCH_D = 0.35;
  const REBOOT = 1.3;
  const REBOOT_D = 0.25;

  // How far the racing token has gone round the loop dt seconds after it set off, in degrees, at a top speed in
  // degrees per second: a steady speed-up (constant acceleration) over the ramp, then the top speed
  const raceTravel = (dt, speed) => {
    if (dt <= 0) return 0;
    if (dt < RACE.ramp) return speed * dt * dt / (2 * RACE.ramp);
    return speed * (dt - RACE.ramp / 2);
  };
  // The top speed at which the token, setting off from THINK, stops at RACE.stopDeg after RACE.laps laps, raceD
  // seconds later
  const raceSpeed = raceD => (RACE.laps * 360 + RACE.stopDeg - LOOP_DEG.think) / (raceD - RACE.ramp / 2);

  // The token's color: neon while it runs, red while the loop is broken
  const setTokenColor = (token, rgb) => {
    token.style.background = `rgb(${rgb})`;
    token.style.boxShadow = glowShadow(rgb, 1, { blur: 22, spread: 6, alpha: 0.45 });
  };

  const SUBTITLE = 'Votre agent IA marche en démo. Mais en production\u202f?';
  // seconds after c[0] when "Mais" is read, at 16 characters per second plus 0.3 s
  const BREAK_WORD_AT = SUBTITLE.indexOf('Mais') / 16 + 0.3;

  scene({
    // the title card holds on its own before the subtitle
    pre: 1.3,
    // the rebooted loop holds, calm, before the zoom-through into chapter 1
    subs: [{ text: SUBTITLE, after: 0.7 }],
    build(stage, s) {
      const root = s.cam = makeCamera(stage);
      s.svg = svgLayer(root);
      // no kicker: the logo, the title and the tagline; "prod ?" in a span of its own, which flickers red as the loop
      // breaks (relative, so its jitter leaves the layout alone)
      s.t = makeTitleBlock(root, null,
        'Votre agent IA<br>est-il prêt pour la <span style="position:relative">prod\u202f?</span>',
        "L'EXÉCUTION DURABLE AVEC TEMPORAL", { titleFont: TITLE.font, titleLineHeight: 1.04, box: TITLE.box });
      s.prod = s.t.querySelector('span');
      s.loop = makeAgentLoop(root, s.svg, LOOP.cx, LOOP.cy, LOOP.r, {
        node: LOOP.node, labels: ['Réfléchir', 'Agir', 'Observer'], centerLabel: 'Boucle<br>agentique',
        // RÉFLÉCHIR, 132 px wide, ends 23 px left of the orb rather than touching it
        thinkLabelDx: -24,
      });
      s.heads = { slate: s.loop.arcs[0]._marker, red: arrowHead(s.svg, C.red) };
      // the flash covers the stage, outside the camera
      s.flash = makeFlash(stage);
    },
    update(t, c, s) {
      const landAt = SLAM.at + SLAM.d;
      const wordAt = c[0] + BREAK_WORD_AT;
      const breakAt = wordAt + GLITCH_D;
      const rebootAt = wordAt + REBOOT;

      // the camera zooms in with the fade-in and through into chapter 1 at the end; the slam and the break jolt it
      const [lx, ly] = shake(t, landAt, SLAM.jolt, 0.25);
      const [bx, by] = shake(t, breakAt, 10, 0.6);
      setCamera(s.cam, t, this.dur, { dx: lx + bx, dy: ly + by });
      placeFlash(s.flash, t, breakAt, 0.3);

      // the title slams in: it falls from a larger size, fully opaque halfway, and glows violet as it lands
      const slam = P(t, SLAM.at, SLAM.d, easeIn);
      place(s.t, TITLE.x, TITLE.y, lerp(SLAM.scale, 1, slam), clamp(slam * 2));
      const glow = t >= landAt ? 1 - P(t, landAt, 0.6, easeOut) : 0;
      s.t.style.textShadow = glowShadow(RGB.violet, glow, { blur: 36, alpha: 0.7 });

      // the break: crashGlitch() flickers and jitters over the GLITCH_D seconds before breakAt; the loop then stays
      // red until the reboot
      const glitch = crashGlitch(t, breakAt);
      const broken = t >= breakAt && t < rebootAt;
      const red = glitch.red || broken;

      // the token: it races from RACE.at to the moment "Mais" is read, freezes there (jittering in the glitch), and
      // sets off again from THINK at the reboot, cruising on the ambient clock
      let deg = null;
      if (t >= rebootAt) {
        deg = LOOP_DEG.think + (Math.max(0, G - rebootAt) * CRUISE_SPEED) % 360;
      } else if (t >= RACE.at) {
        const travel = raceTravel(Math.min(t, wordAt) - RACE.at, raceSpeed(wordAt - RACE.at));
        deg = LOOP_DEG.think + travel % 360;
      }

      s.loop.arcs.forEach(arc => {
        arc.setAttribute('stroke', red ? C.red : C.slate);
        arc._marker = red ? s.heads.red : s.heads.slate;
      });
      placeAgentLoop(s.loop, t, 0.4, { deg, centerAt: 1.2, dx: glitch.dx });
      // frozen while broken: no comet behind the token, which turns red
      setTokenColor(s.loop.token, red ? RGB.red : RGB.neon);
      if (t >= wordAt && t < rebootAt) s.loop.comet.forEach(spark => place(spark, 0, 0, 1, 0));
      s.loop.act.style.borderColor = red ? C.red : C.neon;
      s.loop.observe.style.borderColor = red ? C.red : C.uv;
      // THINK is puzzled from the break, a "?" over the orb, which fades out over REBOOT_D at the reboot; this
      // overrides the state placeAgentLoop() gave it
      const puzzled = P(t, breakAt, 0.15) * (1 - P(t, rebootAt, REBOOT_D));
      if (puzzled > 0) llmState(s.loop.think, { q: puzzled, look: 0.5 });

      // "prod ?" in the title flickers and jitters with the loop, then stays red until the reboot
      s.prod.style.color = red ? C.red : '';
      s.prod.style.left = glitch.dx ? glitch.dx + 'px' : '';
    }
  });
}
