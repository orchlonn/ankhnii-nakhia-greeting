import { prepare, seeded } from "./canvas";

/** The still part of the sky: stars, snowy ridges and the first light of the year. */

const DUSK: [string, number][] = [
  ["#050920", 0],
  ["#0b1648", 0.34],
  ["#1c3388", 0.62],
  ["#51508a", 0.76],
  ["#b98a72", 0.85],
  ["#f0c27a", 0.93],
];

type Ridge = {
  base: number;
  height: number;
  frequency: number;
  top: string;
  bottom: string;
  rim: string;
  seed: number;
  snow: boolean;
};

const RIDGES: Ridge[] = [
  { base: 0.83, height: 0.13, frequency: 3.1, top: "#6d6ba0", bottom: "#4a5296", rim: "rgba(255,226,170,.75)", seed: 3, snow: true },
  { base: 0.9, height: 0.1, frequency: 4.3, top: "#2f4391", bottom: "#1d2f78", rim: "rgba(255,214,150,.4)", seed: 11, snow: true },
  { base: 0.97, height: 0.07, frequency: 6.1, top: "#14235f", bottom: "#070d2c", rim: "rgba(190,205,255,.28)", seed: 23, snow: false },
];

function noise(seed: number) {
  const values = Array.from({ length: 64 }, (_, i) => {
    const s = Math.sin((i + 1) * 127.1 + seed * 311.7) * 43758.5453;
    return s - Math.floor(s);
  });
  const at = (i: number) => values[((i % 64) + 64) % 64];
  return (x: number) => {
    const i = Math.floor(x);
    const f = x - i;
    const u = f * (0.7 + 0.9 * f - 0.6 * f * f);
    return at(i) * (1 - u) + at(i + 1) * u;
  };
}

export function paintSky(canvas: HTMLCanvasElement, w: number, h: number, density: number) {
  const g = prepare(canvas, w, h, density);
  const random = seeded(2027);

  const dusk = g.createLinearGradient(0, 0, 0, h);
  for (const [color, stop] of DUSK) dusk.addColorStop(stop, color);
  g.fillStyle = dusk;
  g.fillRect(0, 0, w, h);

  const dot = (x: number, y: number, r: number, alpha: number, color: string) => {
    g.globalAlpha = Math.max(0, alpha);
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
  };
  const area = w * h;
  // The band of the Milky Way, then the brighter stars over it.
  for (let i = 0; i < area / 900; i++) {
    const t = random();
    const spread = (random() + random() + random() - 1.5) * 0.22;
    dot((t * 1.3 - 0.15) * w, (0.62 - t * 0.62 + spread) * h, 0.35 + random() * 0.45, 0.1 + random() * 0.35, "#cdd8ff");
  }
  for (let i = 0; i < area / 4200; i++) {
    const y = Math.pow(random(), 1.5);
    dot(random() * w, y * h * 0.78, 0.4 + random() * random() * 1.3, (0.35 + random() * 0.6) * (1 - y * 0.7), random() < 0.25 ? "#ffe7b0" : "#fff");
  }
  g.globalAlpha = 1;

  const dawn = g.createRadialGradient(w / 2, h * 0.9, 0, w / 2, h * 0.9, Math.max(w * 0.4, h * 0.36));
  dawn.addColorStop(0, "rgba(255,226,160,.8)");
  dawn.addColorStop(0.3, "rgba(246,186,110,.35)");
  dawn.addColorStop(1, "rgba(246,186,110,0)");
  g.fillStyle = dawn;
  g.fillRect(0, 0, w, h);

  const unit = Math.min(700, Math.max(420, w * 0.6));
  for (const { base, height, frequency, top, bottom, rim, seed, snow } of RIDGES) {
    const n = noise(seed);
    const crest = (x: number) => {
      const q = (x / unit) * frequency;
      const peaks = (1 - Math.abs(2 * n(q) - 1)) * 0.6 + (1 - Math.abs(2 * n(q * 2.3 + 9) - 1)) * 0.24;
      return h * base - h * height * (peaks + n(q * 5.3 + 3) * 0.14 + n(q * 13) * 0.06 - 0.36);
    };
    const points: [number, number][] = [];
    for (let x = -4; x <= w + 4; x += 2) points.push([x, crest(x)]);

    const slope = g.createLinearGradient(0, h * (base - height * 0.6), 0, h * (base + height * 0.7));
    slope.addColorStop(0, top);
    slope.addColorStop(1, bottom);
    g.fillStyle = slope;
    g.beginPath();
    g.moveTo(-4, h);
    for (const [x, y] of points) g.lineTo(x, y);
    g.lineTo(w + 4, h);
    g.fill();

    g.strokeStyle = rim;
    g.lineWidth = 1.3;
    g.beginPath();
    for (const [x, y] of points) g.lineTo(x, y);
    g.stroke();

    if (!snow) continue;
    // Snow lies above a wandering line and thins out towards it.
    const line = (x: number) => {
      const q = (x / unit) * frequency;
      return h * (base - height * 0.3) + (n(q * 6.5 + 5) - 0.5) * h * height * 0.62 + (n(q * 23) - 0.5) * h * height * 0.3;
    };
    const white = g.createLinearGradient(0, h * (base - height), 0, h * (base - height * 0.1));
    white.addColorStop(0, "rgba(255,244,226,.72)");
    white.addColorStop(1, "rgba(206,214,255,.2)");
    g.fillStyle = white;
    g.beginPath();
    for (const [x, y] of points) g.lineTo(x, y);
    for (let i = points.length - 1; i >= 0; i--) {
      const [x, y] = points[i];
      g.lineTo(x, Math.max(y, line(x)));
    }
    g.fill();
  }
}
