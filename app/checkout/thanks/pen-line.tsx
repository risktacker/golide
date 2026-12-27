import w from "./welcome.module.css";

// One pen-drawn line over all the cards together (owner 2026-12-27, approved from the drawing): along their tops, down the two outer sides, lifted off
// three quarters of the way up from the bottom. It swells and thins as a pen does. Units are the cards' own (a card is 186 wide), so it fits at any size.
type Card = { x: number; y: number; turn: number; size: number };
type Point = [number, number];
const W = 186, H = W * 16 / 9, STEP = W * 0.9032, GAP = 9;
const FAN: Card[] = [{ x: -2 * STEP, y: 38, turn: -8, size: 1 }, { x: -STEP, y: 12, turn: -4, size: 1 }, { x: 0, y: 0, turn: 0, size: 1.12 }, { x: STEP, y: 12, turn: 4, size: 1 }, { x: 2 * STEP, y: 38, turn: 8, size: 1 }];
const place = (c: Card, x: number, y: number): Point => { const a = c.turn * Math.PI / 180; return [c.x + x * Math.cos(a) - y * Math.sin(a), c.y + x * Math.sin(a) + y * Math.cos(a)]; };
const far = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);

function top(c: Card): Point[] {
  const x1 = W * c.size / 2 + GAP, y1 = H * c.size / 2 + GAP, r = 20 * c.size + GAP, end = -y1 + GAP + H * c.size / 4, p: Point[] = [];
  const turn = (cx: number, from: number) => { for (let i = 0; i <= 16; i++) { const a = from + i / 16 * Math.PI / 2; p.push(place(c, cx + r * Math.cos(a), -y1 + r + r * Math.sin(a))); } };
  for (let y = end; y > -y1 + r; y -= 2) p.push(place(c, -x1, y));
  turn(-x1 + r, Math.PI);
  for (let x = -x1 + r; x < x1 - r; x += 2) p.push(place(c, x, -y1));
  turn(x1 - r, 1.5 * Math.PI);
  for (let y = -y1 + r; y < end; y += 2) p.push(place(c, x1, y));
  return p;
}
const under = (c: Card, [px, py]: Point) => { const a = -c.turn * Math.PI / 180, dx = px - c.x, dy = py - c.y; return Math.abs(dx * Math.cos(a) - dy * Math.sin(a)) < W * c.size / 2 + GAP - 0.5 && Math.abs(dx * Math.sin(a) + dy * Math.cos(a)) < H * c.size / 2 + GAP - 0.5; };

function draw(cards: Card[]): string {
  let line: Point[] = [];
  cards.forEach((c, i) => top(c).forEach((q) => { if (!cards.some((o, j) => j !== i && under(o, q)) && (!line.length || far(line[line.length - 1], q) < 60)) line.push(q); }));
  const even: Point[] = [line[0]]; let need = 3;
  for (let i = 1; i < line.length; i++) { let a = line[i - 1], d = far(a, line[i]); while (d >= need) { const k = need / d; a = [a[0] + (line[i][0] - a[0]) * k, a[1] + (line[i][1] - a[1]) * k]; even.push(a); d = far(a, line[i]); need = 3; } need -= d; }
  line = even;
  for (let n = 0; n < 5; n++) line = line.map((q, i) => i && i < line.length - 1 ? [(line[i - 1][0] + 2 * q[0] + line[i + 1][0]) / 4, (line[i - 1][1] + 2 * q[1] + line[i + 1][1]) / 4] : q);
  const last = line.length - 1, left: Point[] = [], right: Point[] = [];
  line.forEach(([x, y], i) => {
    const a = line[Math.max(0, i - 2)], b = line[Math.min(last, i + 2)], n = far(a, b) || 1, dx = (b[0] - a[0]) / n, dy = (b[1] - a[1]) / n, s = i * 3 * 0.6;
    const hand = 1.1 * Math.sin(s * 0.021) + 0.7 * Math.sin(s * 0.057 + 1.3), nib = 0.45 + 0.85 * Math.abs(dx * 0.82 + dy * 0.57), press = 1 + 0.38 * Math.sin(s * 0.016 + 0.6) + 0.16 * Math.sin(s * 0.049);
    const half = 2.1 * nib * press * Math.min(1, Math.pow(Math.min(i, last - i) * 3 / 180, 0.75)), cx = x - dy * hand, cy = y + dx * hand;
    left.push([cx - dy * half, cy + dx * half]); right.push([cx + dy * half, cy - dx * half]);
  });
  return `M${[...left, ...right.reverse()].map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("L")}Z`;
}
const ALL = draw(FAN), PHONE = draw(FAN.slice(1, 4));

export default function PenLine() {
  return <>{[[ALL, w.five, 1000], [PHONE, w.three, 620]].map(([d, name, wide]) => <svg key={String(name)} className={`${w.pen} ${name}`} viewBox={`${-Number(wide) / 2} -240 ${wide} 480`} style={{ "--wide": Number(wide) / W } as React.CSSProperties} aria-hidden="true" focusable="false">
    <path className={w.trace} d={String(d)} /><path d={String(d)} /></svg>)}</>;
}
