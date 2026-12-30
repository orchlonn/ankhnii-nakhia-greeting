import { drawFrame, drawRosette } from "./engraving";
import { Fireworks, type Firework } from "./fireworks";
import { paintSky } from "./sky";

/**
 * Runs the card: paints it, opens the envelope and answers the pointer.
 *
 * The scene owns one attribute, `data-phase` on the stage, and CSS draws each
 * phase from it. The opening itself uses the Web Animations API, because the
 * card travels between two places that are only known once laid out. It
 * animates nothing but `transform`, `translate` and `opacity`.
 */
export type Scene = {
  /** Shows the opened card at once, without the envelope. */
  show(): void;
  /** Puts the card back into its sealed envelope. */
  seal(): void;
  destroy(): void;
};

const VOLLEY: [x: number, y: number, kind: Firework, delay: number][] = [
  [0.18, 0.2, "crown", 0],
  [0.82, 0.16, "crown", 420],
  [0.5, 0.1, "peony", 380],
  [0.1, 0.34, "ring", 500],
  [0.9, 0.36, "peony", 300],
  [0.32, 0.12, "crown", 520],
  [0.7, 0.1, "crown", 300],
];

const EASE = {
  inOut: "cubic-bezier(0.77, 0, 0.175, 1)",
  out: "cubic-bezier(0.23, 1, 0.32, 1)",
  flap: "cubic-bezier(0.6, 0.05, 0.4, 0.95)",
  // Wax and envelope fall away under gravity, so they speed up.
  fall: "cubic-bezier(0.5, 0.03, 0.85, 0.5)",
};

export function createScene(stage: HTMLElement): Scene {
  const part = <T extends Element = HTMLElement>(name: string) =>
    stage.querySelector<T>(`[data-part="${name}"]`)!;

  const sky = part<HTMLCanvasElement>("sky");
  const card = part("card");
  const slot = part("slot");
  const counter = part("counter");
  const flapLayer = part("flap-layer");
  const foil = part<SVGLinearGradientElement>("foil");
  const envelopes = [...stage.querySelectorAll<HTMLElement>("[data-envelope]")];
  const fireworks = new Fireworks(part("back"), part("front"));
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  let animations: Animation[] = [];
  let run = 0; // Goes up whenever an opening is cut short.
  let width = 0;
  let height = 0;
  let frame = 0;
  let hintTimer = 0;
  const tilt = { x: 0, y: 0, toX: 0, toY: 0 };
  let sweepEnd = 0;
  let lastStep = 0;

  const phase = () => stage.dataset.phase;
  const animate = (el: Element, keyframes: Keyframe[], options: KeyframeAnimationOptions) => {
    const animation = el.animate(keyframes, { fill: "both", ...options });
    animations.push(animation);
    return animation.finished.catch(() => {});
  };
  const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

  function reset(next: "sealed" | "open") {
    run++;
    stage.dataset.phase = next;
    for (const animation of animations) animation.cancel();
    animations = [];
    slot.style.clipPath = "";
    delete flapLayer.dataset.open;
    delete stage.dataset.hint;
    clearTimeout(hintTimer);
    cancelAnimationFrame(frame);
    frame = 0;
    sweepEnd = 0;
    tilt.x = tilt.y = tilt.toX = tilt.toY = 0;
    card.style.transform = "";
    foil.removeAttribute("gradientTransform");
  }

  function seal() {
    reset("sealed");
    fireworks.clear();
    scrollTo(0, 0);
  }

  function show() {
    if (phase() !== "open") reset("open");
  }

  function arrive() {
    const roomBelow = card.getBoundingClientRect().bottom < innerHeight - 46;
    reset("open");
    card.focus({ preventScroll: true });
    if (calm.matches) return;
    fireworks.keepGoing(9000);
    sweepEnd = performance.now() + 2600;
    move();
    if (roomBelow) {
      stage.dataset.hint = "";
      hintTimer = window.setTimeout(() => delete stage.dataset.hint, 9000);
    }
    void volley();
  }

  async function volley() {
    const me = run;
    for (const [x, y, kind, delay] of VOLLEY) {
      await wait(delay);
      if (me !== run) return;
      fireworks.launch(x, y, kind);
    }
  }

  async function open() {
    if (phase() !== "sealed") return;
    if (calm.matches) return arrive();
    const me = ++run;
    const stopped = () => me !== run;

    // Read every position first, then write.
    scrollTo(0, 0);
    const lifts = envelopes.map((el) => getComputedStyle(el).translate);
    const E = envelopes[0].getBoundingClientRect();
    const lift = parseFloat(lifts[0].split(" ")[1] ?? "0");
    const envelopeTop = E.top - lift; // where it rests once it stops floating
    const S = slot.getBoundingClientRect();
    const C = card.getBoundingClientRect();
    const wax = part("seal").getBoundingClientRect();

    const scale = (E.width * 0.9) / C.width;
    const x = E.left + E.width * 0.05 - C.left;
    const inside = envelopeTop + E.height * 0.05 - C.top;
    const raised = envelopeTop - E.height * 0.52 - C.top;
    const at = (tx: number, ty: number, s: number) => `translate(${tx}px, ${ty}px) scale(${s})`;

    stage.dataset.phase = "opening";
    // The card is taller than the envelope: cut it off at the envelope's foot.
    slot.style.clipPath = `inset(-3000px -3000px ${S.bottom - envelopeTop - E.height + 2}px -3000px)`;
    envelopes.forEach((el, i) =>
      animate(el, [{ translate: lifts[i] }, { translate: "0 0" }], { duration: 300, easing: EASE.out }),
    );
    animate(card, [{ transform: at(x, inside, scale) }, { transform: at(x, inside, scale) }], { duration: 1 });

    await animate(
      part("seal"),
      [{ transform: "scale(1)" }, { transform: "scale(0.93)" }, { transform: "scale(1)" }],
      { duration: 220, easing: "ease-in-out" },
    );
    if (stopped()) return;

    // The wax cracks.
    fireworks.glitter(wax.left + wax.width / 2, wax.top + wax.height / 2, 70, 6.5);
    animate(part("wax-whole"), [{ opacity: 0 }, { opacity: 0 }], { duration: 1 });
    for (const [name, side] of [["wax-left", -1], ["wax-right", 1]] as const) {
      animate(
        part(name),
        [
          { transform: "none", opacity: 1 },
          { transform: `translate(${side * 9}%, 2%) rotate(${side * 7}deg)`, opacity: 1, offset: 0.25 },
          { transform: `translate(${side * 54}%, 115%) rotate(${side * 52}deg)`, opacity: 0 },
        ],
        { duration: 760, easing: EASE.fall },
      );
    }
    animate(part("flap-shadow"), [{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: 200 });
    await wait(260);
    if (stopped()) return;

    // The flap turns over. Half way it is edge-on, and slips behind the card.
    const turned = animate(
      part("flap"),
      [{ transform: "rotateX(0deg)" }, { transform: "rotateX(180deg)" }],
      { duration: 820, easing: EASE.flap },
    );
    await wait(410);
    if (stopped()) return;
    flapLayer.dataset.open = "";
    await Promise.race([turned, wait(300)]);
    if (stopped()) return;

    await animate(
      card,
      [{ transform: at(x, inside, scale) }, { transform: at(x, raised, scale) }],
      { duration: 820, easing: "cubic-bezier(0.3, 0.1, 0.3, 1)" },
    );
    if (stopped()) return;

    // The envelope drops away. The slot, whose edge cuts the card off, falls
    // with it, and the counter undoes that fall for the card inside.
    const depth = innerHeight - envelopeTop + E.height * 0.75;
    const drop = { duration: 900, easing: EASE.fall };
    const fallen = [{ transform: "none" }, { transform: `translateY(${depth}px)` }];
    for (const el of envelopes) animate(el, fallen, drop);
    animate(slot, fallen, drop);
    animate(counter, [{ transform: "none" }, { transform: `translateY(${-depth}px)` }], drop);
    fireworks.launch(0.16, 0.2, "crown");
    fireworks.launch(0.86, 0.15, "crown");
    await animate(
      card,
      [{ transform: at(x, raised, scale) }, { transform: at(0, 0, 1) }],
      { duration: 1300, delay: 120, easing: EASE.inOut },
    );
    if (stopped()) return;
    arrive();
  }

  /** Eases the card towards the pointer, and stops once it gets there. */
  function move() {
    if (frame) return;
    lastStep = performance.now();
    frame = requestAnimationFrame(step);
  }
  function step(now: number) {
    frame = 0;
    // The same pace on 60 Hz and 120 Hz screens.
    const ease = 1 - Math.pow(0.92, Math.max(0, now - lastStep) / 16.7);
    tilt.x += (tilt.toX - tilt.x) * ease;
    tilt.y += (tilt.toY - tilt.y) * ease;
    const sweep = Math.max(0, (sweepEnd - now) / 2600);
    card.style.transform = `rotateY(${(tilt.x * 9).toFixed(3)}deg) rotateX(${(-tilt.y * 7).toFixed(3)}deg)`;
    const shine = tilt.x * 900 + tilt.y * 300 - sweep * sweep * 2600;
    foil.setAttribute("gradientTransform", `translate(${shine.toFixed(1)} 0)`);
    if (sweep || Math.abs(tilt.toX - tilt.x) + Math.abs(tilt.toY - tilt.y) > 0.0008) {
      lastStep = now;
      frame = requestAnimationFrame(step);
    }
  }

  function onPointerMove(event: PointerEvent) {
    if (event.pointerType === "touch" || phase() !== "open" || calm.matches) return;
    tilt.toX = event.clientX / width - 0.5;
    tilt.toY = event.clientY / height - 0.5;
    move();
  }

  function onClick(event: MouseEvent) {
    if (phase() === "sealed") return void open();
    if (phase() !== "open" || calm.matches) return;
    delete stage.dataset.hint;
    if (card.contains(event.target as Node)) fireworks.glitter(event.clientX, event.clientY);
    else fireworks.burst(event.clientX, event.clientY);
  }

  function onCalmChange() {
    if (calm.matches) {
      fireworks.stop();
      fireworks.clear();
      fireworks.still();
      if (phase() === "opening") arrive();
    } else fireworks.start();
  }

  const density = () => Math.min(2, devicePixelRatio || 1);
  let engraved = { w: 0, h: 0 };
  const sizes = new ResizeObserver((entries) => {
    for (const { target, borderBoxSize } of entries) {
      const w = Math.round(borderBoxSize[0].inlineSize);
      const h = Math.round(borderBoxSize[0].blockSize);
      if (!w || !h) continue;
      if (target === card) {
        if (engraved.w === w && engraved.h === h) continue;
        drawFrame(part("frame"), w, h, density());
        if (engraved.w !== w) {
          drawRosette(part("rosette-1"), 0, w * 1.12, density());
          drawRosette(part("rosette-2"), 1, w * 1.12, density());
        }
        engraved = { w, h };
      } else {
        const turned = width !== 0 && phase() === "opening";
        width = w;
        height = h;
        paintSky(sky, w, h, density());
        fireworks.resize(w, h);
        if (calm.matches) fireworks.still();
        else fireworks.start();
        // Every position measured for the opening is now wrong: finish it.
        if (turned) arrive();
      }
    }
  });
  sizes.observe(sky);
  sizes.observe(card);

  addEventListener("pointermove", onPointerMove, { passive: true });
  stage.addEventListener("click", onClick);
  calm.addEventListener("change", onCalmChange);

  return {
    show,
    seal,
    destroy() {
      reset("sealed");
      sizes.disconnect();
      fireworks.stop();
      removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("click", onClick);
      calm.removeEventListener("change", onCalmChange);
    },
  };
}
