import { prepare } from "./canvas";

/** Line work in the manner of banknotes: the card's frame and its rosettes. */

const TAU = Math.PI * 2;

const GOLD: [string, number][] = [
  ["rgb(185,133,50)", 0],
  ["rgb(250,226,160)", 0.18],
  ["rgb(205,156,70)", 0.36],
  ["rgb(255,247,215)", 0.5],
  ["rgb(205,156,70)", 0.66],
  ["rgb(250,226,160)", 0.84],
  ["rgb(185,133,50)", 1],
];

function braid(
  g: CanvasRenderingContext2D,
  inner: number,
  outer: number,
  waves: number,
  strands: number,
) {
  for (let k = 0; k < strands; k++) {
    g.beginPath();
    for (let i = 0; i <= 720; i++) {
      const t = (i / 720) * TAU;
      const r =
        (inner + outer) / 2 +
        ((outer - inner) / 2) * Math.sin(waves * t + (k * TAU) / strands);
      g.lineTo(Math.cos(t) * r, Math.sin(t) * r);
    }
    g.stroke();
  }
}

type Ring = [inner: number, outer: number, waves: number, strands: number, opacity: number];

const ROSETTES: Ring[][] = [
  [
    [0.1, 0.34, 10, 6, 0.34],
    [0.5, 0.74, 24, 8, 0.24],
    [0.72, 0.99, 36, 8, 0.15],
  ],
  [
    [0.26, 0.54, 16, 8, 0.26],
    [0.6, 0.88, 30, 8, 0.15],
  ],
];

export function drawRosette(
  canvas: HTMLCanvasElement,
  index: number,
  size: number,
  density: number,
) {
  const g = prepare(canvas, size, size, density);
  g.translate(size / 2, size / 2);
  g.lineWidth = 0.8;
  g.strokeStyle = "#f0cf80";
  for (const [inner, outer, waves, strands, opacity] of ROSETTES[index]) {
    g.globalAlpha = opacity;
    braid(g, (inner * size) / 2, (outer * size) / 2, waves, strands);
  }
}

export function drawFrame(
  canvas: HTMLCanvasElement,
  w: number,
  h: number,
  density: number,
) {
  const g = prepare(canvas, w, h, density);
  const gold = g.createLinearGradient(0, 0, w, h);
  for (const [color, stop] of GOLD) gold.addColorStop(stop, color);
  g.strokeStyle = gold;

  const box = (inset: number, line: number) => {
    g.lineWidth = line;
    g.strokeRect(inset, inset, w - 2 * inset, h - 2 * inset);
  };
  box(9.5, 1.6);
  box(32.5, 1);
  box(35.5, 0.6);

  const middle = 21;
  const corner = 28;
  g.lineWidth = 0.8;
  const side = (x: number, y: number, length: number, turn: number) => {
    g.save();
    g.translate(x, y);
    g.rotate(turn);
    const waves = Math.max(3, Math.round(length / 30));
    for (const flip of [1, -1]) {
      for (let k = 0; k < 4; k++) {
        g.beginPath();
        for (let i = 0; i <= length; i += 1.5) {
          g.lineTo(i, flip * 7 * Math.sin((TAU * waves * i) / length + k * 0.42));
        }
        g.stroke();
      }
    }
    g.restore();
  };
  side(corner, middle, w - 2 * corner, 0);
  side(corner, h - middle, w - 2 * corner, 0);
  side(middle, corner, h - 2 * corner, Math.PI / 2);
  side(w - middle, corner, h - 2 * corner, Math.PI / 2);

  const c = middle + 3;
  for (const [x, y] of [[c, c], [w - c, c], [c, h - c], [w - c, h - c]]) {
    g.save();
    g.translate(x, y);
    g.fillStyle = "#14276f";
    g.beginPath();
    g.arc(0, 0, 20, 0, TAU);
    g.fill();
    g.lineWidth = 1.4;
    g.stroke();
    g.lineWidth = 0.7;
    braid(g, 3, 17.5, 8, 5);
    g.fillStyle = "#fdf0c4";
    g.beginPath();
    g.arc(0, 0, 2.4, 0, TAU);
    g.fill();
    g.restore();
  }
}
