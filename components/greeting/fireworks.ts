import { prepare, seeded } from "./canvas";

/**
 * Twinkling stars, drifting gold flecks and fireworks. CSS can't draw hundreds
 * of short-lived sparks, so this is the one part of the card that animates
 * from JavaScript. `back` sits behind the card and `front` over it.
 */

const INK = {
  gold: "#ffc95c",
  champagne: "#ffe9b8",
  rose: "#ff7f98",
  ice: "#9dbcff",
} as const;
type Ink = keyof typeof INK;

export type Firework = "crown" | "peony" | "ring";

type Glow = { x: number; y: number; life: number; ink: Ink; radius: number };
type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  fade: number;
  drag: number;
  gravity: number;
  ink: Ink;
  width: number;
  size: number;
  trail: number[];
  /** How many past positions the tail keeps. */
  tail: number;
  front: boolean;
};
type Shell = { fromX: number; toX: number; fromY: number; toY: number; t: number; kind?: Firework };

const between = (low: number, value: number, high: number) => Math.min(high, Math.max(low, value));

function glowSprite(color: string) {
  const r = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = r * 2;
  const g = canvas.getContext("2d")!;
  const light = g.createRadialGradient(r, r, 0, r, r, r);
  light.addColorStop(0, "#fff");
  light.addColorStop(0.16, `${color}ee`);
  light.addColorStop(0.45, `${color}44`);
  light.addColorStop(1, `${color}00`);
  g.fillStyle = light;
  g.fillRect(0, 0, r * 2, r * 2);
  return canvas;
}

export class Fireworks {
  private g!: CanvasRenderingContext2D;
  private f!: CanvasRenderingContext2D;
  private w = 0;
  private h = 0;
  private sprites: Record<Ink, HTMLCanvasElement>;
  private stars: { x: number; y: number; phase: number; size: number }[] = [];
  private flecks = Array.from({ length: 34 }, () => ({
    x: Math.random(),
    y: Math.random(),
    depth: 0.3 + Math.random() * 0.7,
    phase: Math.random() * 7,
  }));
  private glows: Glow[] = [];
  private sparks: Spark[] = [];
  private shells: Shell[] = [];
  private frontDirty = false;
  private frame = 0;
  private last = 0;
  private nextShell = Infinity;
  private slowness = 0;
  /** Drops on devices that can't keep up: fewer pixels and fewer sparks. */
  private quality = 1;

  constructor(
    private back: HTMLCanvasElement,
    private front: HTMLCanvasElement,
  ) {
    this.sprites = {
      gold: glowSprite(INK.gold),
      champagne: glowSprite(INK.champagne),
      rose: glowSprite(INK.rose),
      ice: glowSprite(INK.ice),
    };
  }

  resize(w: number, h: number) {
    this.w = w;
    this.h = h;
    // These layers are soft light in motion, so extra pixels buy nothing.
    const density = Math.min(this.quality < 1 ? 1 : 1.5, devicePixelRatio || 1);
    this.g = prepare(this.back, w, h, density);
    this.f = prepare(this.front, w, h, density);
    const random = seeded(12);
    this.stars = Array.from({ length: Math.round(12 + w / 70) }, () => ({
      x: random() * w,
      y: Math.pow(random(), 1.4) * h * 0.55,
      phase: random() * 7,
      size: 0.6 + random() * 0.9,
    }));
  }

  start() {
    if (this.frame) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  /** One still frame, for people who asked for less motion. */
  still() {
    this.draw(1000, 0);
  }

  clear() {
    this.glows = [];
    this.sparks = [];
    this.shells = [];
    this.nextShell = Infinity;
  }

  /** Sends up a rocket every few seconds from now on. */
  keepGoing(delay: number) {
    this.nextShell = performance.now() + delay;
  }

  /** A rocket to a point given as fractions of the sky. */
  launch(x = 0.1 + Math.random() * 0.8, y = 0.1 + Math.random() * 0.26, kind?: Firework) {
    this.shells.push({
      fromX: x * this.w + (Math.random() - 0.5) * 60,
      toX: x * this.w,
      fromY: this.h * 0.88,
      toY: y * this.h,
      t: 0,
      kind,
    });
  }

  burst(x: number, y: number, kind?: Firework) {
    const roll = Math.random();
    const type = kind ?? (roll < 0.55 ? "crown" : roll < 0.82 ? "peony" : "ring");
    const crown = type === "crown";
    const scale = between(0.7, Math.min(this.w, this.h * 1.3) / 900, 1.25);
    const inks: Ink[] = ["champagne", "rose", "ice", "gold"];
    const ink = crown ? "gold" : inks[Math.floor(Math.random() * inks.length)];
    const count = Math.round((crown ? 120 : type === "ring" ? 56 : 96) * this.quality);
    const tilt = Math.random() * Math.PI;
    const squash = 0.35 + Math.random() * 0.4;

    this.glows.push({ x, y, life: 1, ink, radius: 260 * scale });
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * 2 * Math.PI + Math.random() * 0.1;
      const speed =
        type === "ring" ? 6.4 : crown ? 7.2 * Math.sqrt(Math.random()) : 6.6 * Math.pow(Math.random(), 0.4);
      let vx = Math.cos(angle) * speed;
      let vy = Math.sin(angle) * speed;
      if (type === "ring") {
        vy *= squash;
        [vx, vy] = [vx * Math.cos(tilt) - vy * Math.sin(tilt), vx * Math.sin(tilt) + vy * Math.cos(tilt)];
      }
      this.sparks.push({
        x,
        y,
        vx: vx * scale,
        vy: vy * scale,
        life: 1,
        fade: (crown ? 0.0066 : 0.0125) * (0.8 + Math.random() * 0.5),
        drag: crown ? 0.962 : 0.955,
        gravity: crown ? 0.042 : 0.03,
        ink,
        width: crown ? 1.5 : 1.8,
        size: 0.62,
        trail: [],
        tail: crown ? 12 : 6,
        front: false,
      });
    }
  }

  /** A pinch of gold dust, thrown in front of the card. */
  glitter(x: number, y: number, count = 46, force = 5) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * 7;
      const speed = force * Math.sqrt(Math.random());
      this.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.4,
        life: 1,
        fade: 0.016 + Math.random() * 0.014,
        drag: 0.965,
        gravity: 0.09,
        ink: Math.random() < 0.7 ? "gold" : "champagne",
        width: 1.5,
        size: 0.5 + Math.random(),
        trail: [],
        tail: 4,
        front: true,
      });
    }
  }

  private tick = (now: number) => {
    this.frame = requestAnimationFrame(this.tick);
    const elapsed = now - this.last;
    this.last = now;
    // Gaps over 100 ms are a hidden tab or one hiccup, not a slow device.
    if (elapsed < 100 && this.quality === 1) {
      this.slowness = between(0, this.slowness + (elapsed > 24 ? 1 : -0.5), 40);
      if (this.slowness === 40) {
        this.quality = 0.6;
        this.resize(this.w, this.h);
      }
    }
    this.draw(now, Math.min(3, elapsed / 16.7));
  };

  /** `step` is the time passed, in frames of a 60 Hz screen. */
  private draw(now: number, step: number) {
    const { g, f, w, h, sprites } = this;
    g.clearRect(0, 0, w, h);
    if (this.frontDirty) {
      f.clearRect(0, 0, w, h);
      this.frontDirty = false;
    }
    g.globalCompositeOperation = "lighter";

    for (const s of this.stars) {
      const a = Math.pow(0.5 + 0.5 * Math.sin(now / 1300 + s.phase), 3);
      const r = 9 * s.size;
      g.globalAlpha = a * 0.8;
      g.drawImage(sprites.champagne, s.x - r, s.y - r, 2 * r, 2 * r);
      g.fillStyle = "#fff";
      g.globalAlpha = a * 0.7;
      g.fillRect(s.x - r, s.y - 0.3, 2 * r, 0.6);
      g.fillRect(s.x - 0.3, s.y - r, 0.6, 2 * r);
    }
    for (const p of this.flecks) {
      p.y += 0.00042 * p.depth * step;
      if (p.y > 1.02) p.y = -0.02;
      const x = p.x * w + Math.sin(now / 2600 + p.phase) * 22 * p.depth;
      const r = 6 * p.depth;
      g.globalAlpha = (0.2 + 0.8 * Math.pow(Math.abs(Math.sin(now / 800 + p.phase * 3)), 6)) * 0.75;
      g.drawImage(sprites.gold, x - r, p.y * h - r, 2 * r, 2 * r);
    }

    if (now > this.nextShell) {
      this.nextShell = now + 4200 + Math.random() * 3800;
      this.launch();
    }
    this.shells = this.shells.filter((s) => {
      s.t += 0.0155 * step;
      const rise = 1 - Math.pow(1 - Math.min(1, s.t), 2.4);
      const x = s.fromX + (s.toX - s.fromX) * rise;
      const y = s.fromY + (s.toY - s.fromY) * rise;
      g.globalAlpha = Math.max(0, 0.8 * (1 - s.t * 0.6));
      g.strokeStyle = "#ffdf96";
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - (s.toX - s.fromX) * 0.03, y + Math.max(0, 1 - s.t) * 46 + 3);
      g.stroke();
      if (s.t < 1) return true;
      this.burst(s.toX, s.toY, s.kind);
      return false;
    });

    this.glows = this.glows.filter((glow) => {
      glow.life -= 0.035 * step;
      if (glow.life <= 0) return false;
      const { x, y, radius: r } = glow;
      g.globalAlpha = glow.life * glow.life * 0.42;
      g.drawImage(sprites[glow.ink], x - r, y - r, 2 * r, 2 * r);
      return true;
    });

    f.globalCompositeOperation = "lighter";
    f.lineCap = g.lineCap = "round";
    this.sparks = this.sparks.filter((s) => {
      s.life -= s.fade * step;
      if (s.life <= 0) return false;
      if (s.front) this.frontDirty = true;
      const c = s.front ? f : g;
      const drag = Math.pow(s.drag, step);
      const { trail } = s;
      s.vx *= drag;
      s.vy = s.vy * drag + s.gravity * step;
      trail.push(s.x, s.y);
      if (trail.length > s.tail * 2) trail.splice(0, 2);
      s.x += s.vx * step;
      s.y += s.vy * step;

      const flicker = s.life < 0.35 && Math.random() < 0.45 ? 0.15 : 1;
      const alpha = Math.min(1, s.life * 1.5) * flicker;
      const middle = (trail.length >> 2) << 1;
      c.strokeStyle = INK[s.ink];
      c.lineWidth = s.width;
      c.globalAlpha = alpha * 0.28;
      c.beginPath();
      c.moveTo(trail[0], trail[1]);
      c.lineTo(trail[middle], trail[middle + 1]);
      c.lineTo(s.x, s.y);
      c.stroke();
      c.globalAlpha = alpha * 0.75;
      c.beginPath();
      c.moveTo(trail[middle], trail[middle + 1]);
      c.lineTo(s.x, s.y);
      c.stroke();
      const r = s.size * 7;
      c.globalAlpha = alpha;
      c.drawImage(sprites[s.ink], s.x - r, s.y - r, 2 * r, 2 * r);
      return true;
    });
    g.globalAlpha = f.globalAlpha = 1;
    g.globalCompositeOperation = f.globalCompositeOperation = "source-over";
  }
}
