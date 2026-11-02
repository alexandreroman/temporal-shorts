// ===================== INTRO
// Title on the left; on the right, the agent as a living orb (the LLM orb) with its four tools (the ticket, the
// order, the payment, the e-mail of the running example) orbiting it as small node orbs on a faint thread of light,
// in the visual language of the theme ("le fil de l'exécution", shared.js). The title slams in with a jolt of the
// camera and a violet glow; the orb pops in, the orbit draws round it and the tools pop onto it. As the subtitle
// says the agent works in a demo, a comet of light runs round the orbit, each tool flaring as it passes, the orb
// thinking and following it with its eyes. As "Mais en production ?" is said, the orbit breaks: it glitches red,
// then snaps in four places in shards, the tools are knocked out of their orbit and stall, red, the orb turns red
// and puzzled ("?"), "prod ?" red in the title, with a red flash and a camera jolt. It then reboots: the breaks
// close, the orbit flares violet, the tools glide back into orbit and the comet sets off again from the top; the
// calm title card, as the subtitle ends, is the theme's social.png. The scene zooms through into chapter 1
// (setCamera), which answers the question.
// The block keeps every name declared in this file local to this scene.
{
  // the title block: titleFont 100 (as human-in-the-loop and ai-agent-security), lowered from the default 116 px at
  // which its second line would run into the orbit; its fixed even box round its natural 995.7 x 377 px rests on
  // whole pixels at x 120-1116, y 330-708, 4 px under the middle of the frame so that its ink (the logo's top to the
  // tagline's baseline, y 331-699) centers on y 515, as the orbit does
  const TITLE = { x: 618, y: 519, font: 100, box: [996, 378] };
  // the title's slam: it falls from SLAM.scale times its size onto the stage from SLAM.at, landing SLAM.d seconds
  // later with a jolt of the camera (SLAM.jolt px) and a violet glow round its letters
  const SLAM = { at: 0.25, d: 0.4, scale: 1.16, jolt: 6 };
  // the agent's orb: its center, level with the title's middle, and its size; it pops in at ORB.at. Its x sets the
  // tools' path 120 px from the frame's right edge, as the title is from its left: the composition spans x 120-1800,
  // symmetric about x 960
  const ORB = { x: 1554, y: 515, size: 136, at: 0.55 };
  // the orbit: its radius, drawn clockwise from its top from ORBIT.drawAt over ORBIT.drawD seconds; the tools, `tool`
  // px orbs with `icon` px icons, pop onto it from ORBIT.popAt, ORBIT.popStep seconds apart, and turn round the orb at
  // ORBIT.speed radians per second of the ambient clock. They span x 1308-1800 and y 269-761, 192 px clear of the
  // title.
  const ORBIT = { r: 210, drawAt: 0.75, drawD: 0.6, tool: 72, icon: 32, popAt: 1.0, popStep: 0.1, speed: 0.22 };
  // the angle of the first tool as the subtitle ends: the four tools then sit on the diagonals, clear of the orbit's
  // top, bottom and sides, in the frame of the theme's social image
  const REST_ANGLE = Math.PI / 4;
  // the comet that runs round the orbit while the agent works: it sets off from the top COMET.after seconds after
  // c[0], at COMET.speed radians per second; its tail is three arcs, each [length in radians, opacity], the shorter
  // the brighter; a tool flares while the comet is within COMET.reach radians of it
  const COMET = {
    after: 0.1, speed: Math.PI, reach: 0.35,
    tail: [[1.1, 0.16], [0.6, 0.4], [0.24, 1]],
  };
  // the break, in seconds: the orbit glitches over the 0.35 s of crashGlitch() in the voice's pause before "Mais"
  // and snaps as "Mais" is said (breakAt), with GAP px gaps between the tools; the tools are knocked KICK px out and
  // stall; the orbit reboots REBOOT seconds after the snap, the tools gliding back into orbit over REBOOT_D seconds,
  // the comet setting off again from the top COMET_RESTART seconds after the reboot; all calm as the subtitle ends
  // (the theme's social.png) and during its `after` hold
  const GLITCH_D = 0.35;
  const GAP = 44;
  const KICK = 36;
  const REBOOT = 0.45;
  const REBOOT_D = 0.4;
  const COMET_RESTART = 0.15;
  // where the orb looks once rebooted: at the title, the question it is asked
  const REST_LOOK = -0.6;

  const SUBTITLE = 'Votre agent IA marche en démo. Mais en production\u202f?';
  // when the voice says "Mais": seconds into its clip, and the clip's duration then (spokenAt(), shared.js)
  const BREAK_WORD = { at: 2.14, dur: 2.839 };

  // the orbit's SVG path: a full circle round the orb, clockwise from its top, so that s px along it is at the angle
  // -90 degrees + s / r (screen angles, clockwise from 3 o'clock)
  const orbitD = (cx, cy, r) => `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${r} ${r} 0 1 1 ${cx} ${cy - r}`;
  // how far along the orbit's path the angle a is, in px, between 0 and its length
  const lengthAt = a => {
    const turn = 2 * Math.PI;
    return (((a + Math.PI / 2) % turn) + turn) % turn * ORBIT.r;
  };
  // the angle a brought between -pi and pi
  const wrapAngle = a => Math.atan2(Math.sin(a), Math.cos(a));
  // the point at angle a on a circle of radius r round the orb, in whole pixels
  const onOrbit = (a, r = ORBIT.r) => [Math.round(ORB.x + r * Math.cos(a)), Math.round(ORB.y + r * Math.sin(a))];
  // a positive remainder of x by m
  const mod = (x, m) => ((x % m) + m) % m;

  // A tool of the agent: a small node orb, as the step nodes of chapter 1 (solid, so the orbit passes under it), with
  // its icon
  const makeTool = (root, icon) => {
    const { tool: size } = ORBIT;
    const e = E(root, ICON(icon, ORBIT.icon, C.ink, 1.8), '', {
      width: size + 'px', height: size + 'px', borderRadius: '50%', background: C.bg, border: `2px solid ${C.line}`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    });
    e.icon = e.querySelector('svg');
    return e;
  };
  // the ring of a tool at rest: a faint violet, so the tools read on the title card
  const TOOL_RING = `rgba(${RGB.violet},.4)`;
  // A tool's look: at rest (white on a faint violet ring), flared by the comet (k from 0 to 1: a violet ring and
  // glow), or broken (red)
  const setToolLook = (e, { flare = 0, red = false }) => {
    const ring = red ? C.red : flare > 0.3 ? C.violet : TOOL_RING;
    e.style.borderColor = ring;
    e.icon.setAttribute('stroke', red ? C.red : C.ink);
    e.style.boxShadow = red ? glowShadow(RGB.red, 0.8, { blur: 26, spread: 2, alpha: 0.6 })
      : glowShadow(RGB.violet, flare, { blur: 30, spread: 4, alpha: 0.6 });
  };
  // A red layer over a part of the LLM orb (its glow or its body), inserted right after it so that the eyes stay
  // on top: the orb turns red as its opacity rises
  const addRedLayer = (part, inset, background) => {
    const layer = document.createElement('div');
    Object.assign(layer.style, { position: 'absolute', inset, borderRadius: '50%', background, opacity: 0 });
    part.insertAdjacentElement('afterend', layer);
    return layer;
  };

  scene({
    // the title card holds on its own before the subtitle
    pre: 0.8,
    // the rebooted orbit holds, calm, before the zoom-through into chapter 1
    subs: [{ text: SUBTITLE, say: `[serious] ${SUBTITLE}`, after: 0.1 }],
    build(stage, s) {
      const root = s.cam = makeCamera(stage);
      // the orbit: its faint track, the violet flare of the reboot, then the comet's glow and tail
      s.svg = svgLayer(root);
      const d = orbitD(ORB.x, ORB.y, ORBIT.r);
      s.track = path(s.svg, d, `rgba(${RGB.ink},.16)`, 3, false);
      s.L = s.track._L;
      s.svg.querySelector('defs').insertAdjacentHTML('beforeend',
        '<filter id="intro-orbit-blur" filterUnits="userSpaceOnUse" x="-200" y="-200" width="2320" height="1480">'
        + '<feGaussianBlur stdDeviation="7"/></filter>');
      s.flare = path(s.svg, d, C.violet, 4, false);
      s.flare.style.filter = `drop-shadow(0 0 10px rgba(${RGB.violet},.8))`;
      s.cometGlow = path(s.svg, d, C.violet, 14, false);
      s.cometGlow.setAttribute('filter', 'url(#intro-orbit-blur)');
      s.tail = COMET.tail.map(() => path(s.svg, d, C.violet, 4, false));
      s.head = E(root, '', '', { width: '14px', height: '14px', borderRadius: '50%', background: C.ink });
      // the tools, the orb on top
      s.tools = TICKET_STEPS.map(step => makeTool(root, step.icon));
      s.llm = makeLLM(root, ORB.size, '');
      // the red layers keep the inset of the parts they cover (styles.css)
      s.redGlow = addRedLayer(s.llm.root.querySelector('.llm-glow'), '-40%',
        `radial-gradient(circle, rgba(${RGB.red},.4) 0%, rgba(${RGB.red},.12) 40%, rgba(${RGB.red},0) 68%)`);
      s.redBody = addRedLayer(s.llm.root.querySelector('.llm-body'), '0',
        'radial-gradient(circle at 32% 28%, #FFB3B5 0%, #FF5A5F 45%, #C9303A 100%)');
      // no kicker: the logo, the title and the tagline; "prod ?" in a span of its own, which flickers red as the orbit
      // breaks (relative, so its jitter leaves the layout alone)
      s.t = makeTitleBlock(root, null,
        'Votre agent IA<br>est-il prêt pour la <span style="position:relative">prod\u202f?</span>',
        "L'EXÉCUTION DURABLE AVEC TEMPORAL", { titleFont: TITLE.font, titleLineHeight: 1.04, box: TITLE.box });
      s.prod = s.t.querySelector('span');
      // the snap's shards, five per break (three violet, two red), and the reboot's ripples from the orb
      s.shards = [0, 1, 2, 3].map(() => [...makeShards(root, 3, RGB.violet), ...makeShards(root, 2, RGB.red)]);
      s.rings = makeRipples(root, 2, RGB.violet);
      // the flash covers the stage, outside the camera
      s.flash = makeFlash(stage);
    },
    update(t, c, s) {
      const { L } = s;
      const landAt = SLAM.at + SLAM.d;
      const breakAt = c[0] + spokenAt(this.subs[0], BREAK_WORD.at, BREAK_WORD.dur);
      const glitchAt = breakAt - GLITCH_D;
      const rebootAt = breakAt + REBOOT;
      const cometAt = c[0] + COMET.after;
      const restartAt = rebootAt + COMET_RESTART;
      const subEnd = this.subs[0].end - this.start;
      // the ambient clock, local to the scene: equal to t in a render, running on while the player holds
      const g = G - this.start;

      // the camera zooms in with the fade-in and through into chapter 1 at the end; the slam and the snap jolt it
      const [lx, ly] = shake(t, landAt, SLAM.jolt, 0.25);
      const [bx, by] = shake(t, breakAt, 12, 0.5);
      setCamera(s.cam, t, this.dur, { dx: lx + bx, dy: ly + by });
      placeFlash(s.flash, t, breakAt, 0.35);

      // the title slams in: it falls from a larger size, fully opaque halfway, and glows violet as it lands
      const slam = P(t, SLAM.at, SLAM.d, easeIn);
      place(s.t, TITLE.x, TITLE.y, lerp(SLAM.scale, 1, slam), clamp(slam * 2));
      const glow = t >= landAt ? 1 - P(t, landAt, 0.6, easeOut) : 0;
      s.t.style.textShadow = glowShadow(RGB.violet, glow, { blur: 36, alpha: 0.7 });

      // the break: crashGlitch() flickers and jitters over the GLITCH_D seconds before breakAt; the orbit then stays
      // broken until the reboot, and turns back from red over the first half of REBOOT_D
      const glitch = crashGlitch(t, breakAt);
      const broken = t >= breakAt && t < rebootAt;
      const red = glitch.red || broken;
      const back = P(t, rebootAt, REBOOT_D);
      const redFade = t >= rebootAt ? 1 - P(t, rebootAt, REBOOT_D / 2) : red ? 1 : 0;

      // the comet: it runs from cometAt, freezes as the glitch starts (red on its red steps), vanishes at the snap and
      // sets off again from the top at restartAt
      let cometA = null;
      if (t >= restartAt) cometA = -Math.PI / 2 + COMET.speed * (g - restartAt);
      else if (t >= cometAt && t < breakAt) {
        // frozen from the moment the glitch starts
        const ran = Math.min(g, g - t + glitchAt) - cometAt;
        cometA = -Math.PI / 2 + COMET.speed * ran;
      }
      const cometO = cometA === null ? 0
        : t >= restartAt ? P(t, restartAt, 0.2) : P(t, cometAt, 0.2);
      const cometColor = glitch.red ? C.red : C.violet;
      if (cometA !== null) {
        const headLen = lengthAt(cometA);
        COMET.tail.forEach(([len, o], i) => {
          const arc = len * ORBIT.r;
          const tail = s.tail[i];
          tail.setAttribute('stroke-dasharray', `${arc} ${L - arc}`);
          tail.setAttribute('stroke-dashoffset', mod(arc - headLen, L));
          tail.setAttribute('stroke', cometColor);
          tail.style.opacity = o * cometO;
        });
        const glowArc = COMET.tail[1][0] * ORBIT.r;
        s.cometGlow.setAttribute('stroke-dasharray', `${glowArc} ${L - glowArc}`);
        s.cometGlow.setAttribute('stroke-dashoffset', mod(glowArc - headLen, L));
        s.cometGlow.setAttribute('stroke', cometColor);
        s.cometGlow.style.opacity = 0.7 * cometO;
        const [hx, hy] = onOrbit(cometA);
        place(s.head, hx + glitch.dx, hy, 1, cometO);
        s.head.style.boxShadow = glowShadow(glitch.red ? RGB.red : RGB.violet, 1, { blur: 22, spread: 6, alpha: 0.9 });
      } else {
        s.tail.forEach(tail => { tail.style.opacity = 0; });
        s.cometGlow.style.opacity = 0;
        place(s.head, 0, 0, 1, 0);
      }

      // the tools turn round the orb on the ambient clock, on the diagonals as the subtitle ends; at the snap they
      // stall where they were, knocked out of the orbit, and glide back into it at the reboot
      const angleAt = time => REST_ANGLE + ORBIT.speed * (time - subEnd);
      const frozenA = angleAt(g - t + breakAt);
      const kick = t >= breakAt ? easeOut(P(t, breakAt, 0.3, linear)) * (1 - back) : 0;
      s.tools.forEach((tool, k) => {
        const quarter = k * Math.PI / 2;
        const liveA = angleAt(g) + quarter;
        const stallA = frozenA + quarter;
        const a = t < breakAt ? liveA : lerp(stallA, stallA + wrapAngle(liveA - stallA), back);
        const [x, y] = onOrbit(a, ORBIT.r + KICK * kick);
        const tilt = (hash(k + 17) * 2 - 1) * 16 * kick;
        const pop = backPop(t, ORBIT.popAt + k * ORBIT.popStep);
        const flare = cometA === null ? 0 : Math.max(0, 1 - Math.abs(wrapAngle(cometA - a)) / COMET.reach) * cometO;
        setToolLook(tool, { flare, red: red || (t >= rebootAt && back < 0.5) });
        place(tool, x + glitch.dx, y, pop.s, pop.o, tilt);
      });

      // the orbit's track: drawn from its top; red while broken, with four gaps between the stalled tools, which
      // close at the reboot as it flares violet and fades back to its faint line
      const drawn = P(t, ORBIT.drawAt, ORBIT.drawD);
      const gap = GAP * P(t, breakAt, 0.1) * (1 - P(t, rebootAt, REBOOT_D / 2));
      if (gap > 0) {
        const quarterL = L / 4;
        const gapCenter = mod(lengthAt(frozenA + Math.PI / 4), quarterL);
        s.track.setAttribute('stroke-dasharray', `${quarterL - gap} ${gap}`);
        s.track.setAttribute('stroke-dashoffset', mod(quarterL - gap / 2 - gapCenter, quarterL));
      } else {
        s.track.setAttribute('stroke-dasharray', drawn < 1 ? `${drawn * L} ${2 * L}` : 'none');
        s.track.setAttribute('stroke-dashoffset', 0);
      }
      const trackColor = redFade > 0 ? `rgba(${RGB.red},${(0.7 * redFade).toFixed(3)})` : `rgba(${RGB.ink},.16)`;
      s.track.setAttribute('stroke', trackColor);
      s.track.style.opacity = drawn > 0 ? 1 : 0;
      s.flare.style.opacity = t >= rebootAt ? 0.9 * (1 - P(t, rebootAt + 0.1, 0.45)) : 0;

      // the snap's shards burst from the four gaps
      s.shards.forEach((shards, k) => {
        const [x, y] = onOrbit(frozenA + Math.PI / 4 + k * Math.PI / 2);
        placeShards(shards, t, breakAt, x, y, { d: 0.75, reach: 150, seed: 7 * k + 3 });
      });

      // the orb: it pops in and works, thinking while the comet runs and following it with its eyes; red and puzzled
      // from the snap, with a red "?", it jolts; at the reboot it turns back, with violet ripples, and looks at the
      // title
      const pop = backPop(t, ORB.at, 0.5);
      const jolt = swell(t, breakAt, 0.12);
      place(s.llm.root, ORB.x + glitch.dx, ORB.y, pop.s * jolt, pop.o);
      s.redGlow.style.opacity = redFade;
      s.redBody.style.opacity = redFade;
      const puzzled = P(t, breakAt, 0.15) * (1 - P(t, rebootAt, REBOOT_D / 2));
      const working = t < glitchAt && cometA !== null;
      const look = working ? Math.cos(cometA) : lerp(0, REST_LOOK, P(t, rebootAt + 0.1, 0.4));
      const lookY = working ? 0.6 * Math.sin(cometA) : 0;
      llmState(s.llm, { think: P(t, cometAt + 0.2, 0.25) * (1 - P(t, glitchAt, 0.1)), q: puzzled, look, lookY });
      s.llm.q.style.color = C.red;
      placeRipples(s.rings, t, rebootAt, ORB.x, ORB.y, ORB.size, ORBIT.r * 2 + 40, { d: 0.6, step: 0.12 });

      // "prod ?" in the title flickers and jitters with the orbit, then stays red until the reboot
      s.prod.style.color = red ? C.red : '';
      s.prod.style.left = glitch.dx ? glitch.dx + 'px' : '';
    }
  });
}
