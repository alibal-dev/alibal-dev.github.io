import { LayerId } from '../core/layer-store';

type Point = [number, number];
type Faces = [top: string, front: string, side: string];
type Leg = { time: number; from: number; to: number; lane: number; label: string; color?: Faces; hits?: number };

const PAD: Faces = ['#2C4560', '#203650', '#1A2D44'];
const TRACK: Faces = ['#3B5672', '#2B435D', '#243A53'];
const WHITE: Faces = ['#E9EBF0', '#D5D9E1', '#A8AEBB'];
const UI: Faces = ['#FF8FAC', '#E2325F', '#A81D43'];
const API: Faces = ['#A897FA', '#6E54E0', '#4C36B4'];
const DB: Faces = ['#7CC9F2', '#2389C4', '#176596'];
const LINE = '#B9BFCA';

/** İsteğin yolu: arayüz → API → veritabanı → API → arayüz. */
const LEGS: Leg[] = [
  { time: 1.15, from: 2, to: 7.5, lane: 3.3, label: 'GET /api/orders', color: UI, hits: 1 },
  { time: 0.45, from: 7.5, to: 7.5, lane: 3.3, label: '' },
  { time: 1.15, from: 7.5, to: 13, lane: 3.3, label: 'SELECT', color: API, hits: 2 },
  { time: 0.5, from: 13, to: 13, lane: 3.3, label: '' },
  { time: 1.15, from: 13, to: 7.5, lane: 3.95, label: 'rows', color: DB, hits: 1 },
  { time: 0.4, from: 7.5, to: 7.5, lane: 3.95, label: '' },
  { time: 1.15, from: 7.5, to: 2, lane: 3.95, label: '200 OK', color: API, hits: 0 },
  { time: 1.3, from: 2, to: 2, lane: 3.95, label: '' },
];
const LOOP = LEGS.reduce((sum, leg) => sum + leg.time, 0);
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const PLATFORMS: LayerId[] = ['angular', 'dotnet', 'sql'];
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);

function legAt(phase: number): [Leg, number] {
  let t = phase;
  for (const leg of LEGS) {
    if (t < leg.time) return [leg, t / leg.time];
    t -= leg.time;
  }
  return [LEGS[0], 0];
}

/** Canvas üzerinde küçük izometrik sahne. Angular'dan bağımsızdır. */
export class StackSceneRenderer {
  private readonly c: CanvasRenderingContext2D;
  private w = 1;
  private h = 1;
  private u = 1;
  private ox = 0;
  private oy = 0;
  private clock = 0;
  private starts = [0, 0.18, 0.36];
  private ready = 1.5;
  /** Çizilen katmanın yerden yükselme oranı. */
  private grow = 1;
  private spread = 0;
  private spreadTo = 0;
  private phase = 0;
  private rows = 2;
  private heat = [0, 0, 0];
  private lift = [0, 0, 0];
  private hovered = -1;
  private aim: Point = [0, 0];
  private tilt: Point = [0, 0];

  constructor(private readonly canvas: HTMLCanvasElement, private readonly rowsLabel: string) {
    this.c = canvas.getContext('2d')!;
  }

  resize(): void {
    const { width, height } = this.canvas.getBoundingClientRect();
    if (!width) return;
    const ratio = Math.min(2, devicePixelRatio || 1);
    this.canvas.width = width * ratio;
    this.canvas.height = height * ratio;
    this.c.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.w = width;
    this.h = height;
    this.u = width / 17.3;
    this.ox = this.u * 2.95;
    this.oy = height - this.u * 4.55;
    this.draw();
  }

  /** Hareket azaltma açıkken kurulmuş, durağan sahne. */
  settle(): void {
    this.clock = 9;
    this.phase = 0.7;
    this.draw();
  }

  /** Katmanların yükseleceği anları açılış animasyonuna göre ayarlar. */
  schedule(starts: number[], ready: number): void {
    this.starts = starts;
    this.ready = ready;
    this.clock = 0;
  }

  /** Kurulumu atlar, katmanlar yerinde durur. */
  finish(): void {
    this.clock = Math.max(this.clock, this.ready);
  }

  /** Sayfa kaydıkça katmanlar birbirinden ayrılır (0–1). */
  separate(amount: number): void {
    this.spreadTo = clamp(amount);
  }

  /** Bir katmanın zemininin ve tepesinin canvas içindeki yeri. */
  anchor(layer: number, z: number): { x: number; y: number } {
    const [x, y] = this.p([2, 7.5, 13][layer], 2, z);
    return { x, y };
  }

  send(): void {
    this.clock = Math.max(this.clock, this.ready + 0.05);
    this.phase = 0;
    if (this.rows >= 5) this.rows = 2;
    this.heat[0] = 0.7;
  }

  /** İmleci sahneye bildirir, üzerinde durulan katmanı döndürür. */
  point(x: number, y: number): LayerId | null {
    this.aim = [(x / this.w) * 2 - 1, (y / this.h) * 2 - 1];
    let best = -1;
    let distance = this.u * 2.7;
    [2, 7.5, 13].forEach((cx, i) => {
      const [px, py] = this.p(cx, 2, 1.4);
      const d = Math.hypot(px - x, (py - y) * 0.9);
      if (d < distance) [best, distance] = [i, d];
    });
    this.hovered = best;
    return PLATFORMS[best] ?? null;
  }

  leave(): void {
    this.aim = [0, 0];
    this.hovered = -1;
  }

  tick(dt: number): void {
    this.clock += dt;
    const k = 1 - Math.exp(-dt * 7);
    this.tilt = [this.tilt[0] + (this.aim[0] - this.tilt[0]) * k, this.tilt[1] + (this.aim[1] - this.tilt[1]) * k];
    this.lift = this.lift.map((v, i) => v + ((i === this.hovered ? 1 : 0) - v) * k);
    this.spread += (this.spreadTo - this.spread) * k;
    this.heat = this.heat.map((v) => Math.max(0, v - dt * 1.3));
    if (this.clock < this.ready) return;

    const [before] = legAt(this.phase);
    this.phase += dt;
    if (this.phase >= LOOP) {
      this.phase = 0;
      if (this.rows >= 5) this.rows = 2;
      return;
    }
    const [after] = legAt(this.phase);
    if (before !== after && before.hits !== undefined) {
      this.heat[before.hits] = 1;
      if (before.hits === 0) this.rows++;
    }
  }

  draw(): void {
    const { c, heat, clock } = this;
    c.clearRect(0, 0, this.w, this.h);
    const up = (i: number) => heat[i] * 0.14 + this.lift[i] * 0.3 + this.spread * 0.55;

    [4, 9.5].forEach((x, i) => {
      const t = clamp((clock - this.starts[i + 1] + 0.25) / 0.25);
      if (t) this.box(x, 2.95, 0.08, 1.5 * t, 1.35, 0.12, TRACK);
    });
    [2, 7.5, 13].forEach((x, i) => {
      const s = this.risen(i, 0, 0.4);
      if (s) this.box(x - 2 * s, 2.25 - 2.25 * s, 0, 4 * s, 4.5 * s, 0.32, PAD);
    });

    this.rise(0, 0, () => this.browser(0.32 + up(0)));
    for (let i = 0; i < 3; i++) {
      this.rise(1, i, () => {
        const z = 0.32 + i * 0.88 + up(1) * (i + 1) * 0.7;
        this.box(6, 0.9, z, 3, 1.9, 0.74, API);
        if (i === 1) this.write('.NET', 6.2, 2.8, z + 0.17, 0.56);
        else for (let k = 0; k < 5; k++) this.face(6.22 + k * 0.24, 2.8, z + 0.24, 0.12, 0.28, API[2]);
        for (let k = 0; k < 2; k++) {
          const blink = heat[1] > 0.1 && (k + i) % 2 === Math.floor(clock * 9) % 2;
          this.face(8.35 + k * 0.26, 2.8, z + 0.3, 0.15, 0.15, blink ? '#fff' : API[0]);
        }
      });
    }
    for (let i = 0; i < 3; i++) {
      this.rise(2, i, () => {
        const z = 0.32 + i * 0.82 + up(2) * (i + 1) * 0.7;
        for (let k = 0; k <= 22; k++) this.disc(z + k * 0.03, 1.38, DB[1]);
        this.disc(z + 0.68, 1.38, DB[0]);
        if (i === 1) this.write('SQL', 12.45, 3.22, z + 0.16, 0.5);
        if (i === 2) {
          this.disc(z + 0.685, 1.02, DB[1]);
          this.disc(z + 0.69, 0.95, heat[2] > 0.1 ? '#fff' : DB[0]);
        }
      });
    }
    if (clock > this.ready) this.packet();
  }

  private browser(z: number): void {
    const y = 1.5;
    this.box(0.35, 1.2, z, 3.3, 0.3, 2.75, WHITE);
    this.face(0.35, y, z + 2.35, 3.3, 0.4, UI[1]);
    for (let i = 0; i < 3; i++) this.face(0.52 + i * 0.2, y, z + 2.49, 0.11, 0.11, '#fff');
    this.face(0.52, y, z + 0.18, 0.7, 2, LINE);
    for (let i = 0; i < 3; i++) this.face(0.62, y, z + 1.85 - i * 0.3, 0.5, 0.1, i ? WHITE[1] : UI[0]);
    this.face(1.4, y, z + 1.86, 1.1, 0.2, UI[2]);
    for (let i = 0; i < Math.min(5, this.rows); i++) {
      const fresh = i === this.rows - 1 && this.heat[0] > 0.05;
      this.face(1.4, y, z + 1.48 - i * 0.31, 2.05, 0.2, fresh ? UI[0] : LINE);
      this.face(1.48, y, z + 1.54 - i * 0.31, 0.5, 0.08, UI[1]);
    }
  }

  private packet(): void {
    const { c, u } = this;
    const [leg, t] = legAt(this.phase);
    if (!leg.color) return;
    const at = (n: number) => leg.from + (leg.to - leg.from) * ease(Math.max(0, n));
    const hop = Math.sin(t * Math.PI) * 0.22;
    for (let k = 5; k > 0; k--) {
      c.globalAlpha = 0.09 * (6 - k);
      this.box(at(t - k * 0.03) - 0.16, leg.lane - 0.16, 0.34, 0.32, 0.32, 0.05, [leg.color[0], leg.color[0], leg.color[0]]);
    }
    c.globalAlpha = 1;
    this.box(at(t) - 0.2, leg.lane - 0.2, 0.36 + hop, 0.4, 0.4, 0.4, leg.color);

    const [x, y] = this.p(at(t), leg.lane, -0.62);
    const size = Math.max(12, u * 0.28);
    c.font = `600 ${size}px "JetBrains Mono Variable", Consolas, monospace`;
    const label = leg.label === 'rows' ? this.rowsLabel : leg.label;
    const width = c.measureText(label).width + size * 1.3;
    const left = Math.min(this.w - width - 2, Math.max(2, x - width / 2));
    c.fillStyle = '#F1F2F4';
    c.beginPath();
    c.roundRect(left, y - size, width, size * 1.9, size * 0.5);
    c.fill();
    c.fillStyle = '#142539';
    c.textBaseline = 'middle';
    c.fillText(label, left + size * 0.65, y);
    c.textBaseline = 'alphabetic';
  }

  /* --- çizim yardımcıları --- */
  private get ax(): Point {
    return [0.94, 0.16 + this.tilt[0] * 0.022];
  }
  private get ay(): Point {
    return [-0.6 - this.tilt[0] * 0.05, 0.33 + this.tilt[1] * 0.03];
  }
  private p(x: number, y: number, z = 0): Point {
    if (z > 0.32) z = 0.32 + (z - 0.32) * this.grow;
    const [a, b] = [this.ax, this.ay];
    return [this.ox + (x * a[0] + y * b[0]) * this.u, this.oy + (x * a[1] + y * b[1] - z) * this.u];
  }
  private poly(points: Point[], fill: string): void {
    const { c } = this;
    c.beginPath();
    points.forEach(([x, y]) => c.lineTo(x, y));
    c.closePath();
    c.fillStyle = c.strokeStyle = fill;
    c.lineWidth = 0.6;
    c.fill();
    c.stroke();
  }
  private box(x: number, y: number, z: number, w: number, d: number, h: number, [top, front, side]: Faces): void {
    const t = z + h;
    this.poly([this.p(x, y, t), this.p(x + w, y, t), this.p(x + w, y + d, t), this.p(x, y + d, t)], top);
    this.face(x, y + d, z, w, h, front);
    this.poly([this.p(x + w, y, t), this.p(x + w, y + d, t), this.p(x + w, y + d, z), this.p(x + w, y, z)], side);
  }
  private face(x: number, y: number, z: number, w: number, h: number, fill: string): void {
    this.poly([this.p(x, y, z + h), this.p(x + w, y, z + h), this.p(x + w, y, z), this.p(x, y, z)], fill);
  }
  private disc(z: number, r: number, fill: string): void {
    this.poly(
      Array.from({ length: 40 }, (_, i) => {
        const a = (i / 40) * Math.PI * 2;
        return this.p(13 + Math.cos(a) * r, 1.9 + Math.sin(a) * r, z);
      }),
      fill,
    );
  }
  private write(text: string, x: number, y: number, z: number, size: number): void {
    const { c } = this;
    const [px, py] = this.p(x, y, z);
    c.save();
    c.transform(this.ax[0], this.ax[1], 0, this.grow, px, py);
    c.font = `700 ${size * this.u}px "Onest Variable", "Segoe UI", sans-serif`;
    c.fillStyle = '#fff';
    c.fillText(text, 0, 0);
    c.restore();
  }
  /** 0'dan 1'e, hafifçe taşıp yerine oturan yükselme. */
  private risen(layer: number, part: number, time: number): number {
    const t = clamp((this.clock - this.starts[layer] - part * 0.09) / time);
    return t && 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
  }
  private rise(layer: number, part: number, paint: () => void): void {
    this.grow = this.risen(layer, part, 0.7);
    if (this.grow) paint();
    this.grow = 1;
  }
}
