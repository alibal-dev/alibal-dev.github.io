import { clamp, mix, Point, smooth, span } from '../intro.renderer';

export type Emblem = 'api' | 'db' | 'ui' | 'stack' | 'blocks' | 'empty';
type Faces = [top: string, front: string, side: string];
interface Particle { target: Point; from: number; lift: number; bend: number; delay: number; time: number }
interface Target { kind: Emblem; box: DOMRect }

const UI: Faces = ['#FF8FAC', '#E2325F', '#A81D43'];
const API: Faces = ['#A897FA', '#6E54E0', '#4C36B4'];
const DB: Faces = ['#7CC9F2', '#2389C4', '#176596'];
const WHITE: Faces = ['#E9EBF0', '#D5D9E1', '#A8AEBB'];
const PADS: Record<'dark' | 'light', Faces> = {
  dark: ['#2C4560', '#203650', '#1A2D44'],
  light: ['#D3DDE9', '#B9C6D6', '#A5B4C6'],
};

/** Bölüm geçişinin zaman çizelgesi (saniye). Açılıştaki sıranın kısa hâli. */
export const PASSAGE = { typed: 0.5, squeeze: 0.62, fly: 0.84, hit: 1.3, burst: 1.5, reveal: 2.2, landed: 2.42, end: 2.75 };

/** İstek yazılır, ışığa dönüşür, katmana çarpar; dönen parçacıklar bölüm başlığını kurar. */
export class PassageRenderer {
  private readonly c: CanvasRenderingContext2D;
  private w = 0;
  private h = 0;
  private base = { x: 0, y: 0 };
  private targets: Target[] = [];
  private title = new DOMRect();
  private particles: Particle[] = [];
  private dot = 2;
  private css = { ui: '', api: '', db: '', ink: '' };
  private pad = PADS.dark;
  /** Simgenin yüksekliği: 1 ayakta, 0 platforma inmiş. */
  lift = 1;
  /** Çizilen simgenin payı; birden çok simge sırayla iner ve kalkar. */
  private rise = 1;

  constructor(private readonly canvas: HTMLCanvasElement, private readonly host: HTMLElement, private readonly heading: HTMLElement, private readonly request: string) {
    this.c = canvas.getContext('2d')!;
  }

  measure(): void {
    const box = this.canvas.getBoundingClientRect();
    this.w = box.width;
    this.h = box.height;
    this.base = { x: box.left, y: box.top };
    const ratio = Math.min(2, devicePixelRatio || 1);
    this.canvas.width = this.w * ratio;
    this.canvas.height = this.h * ratio;
    this.c.setTransform(ratio, 0, 0, ratio, 0, 0);
    const local = (r: DOMRect) => new DOMRect(r.left - box.left, r.top - box.top, r.width, r.height);
    this.targets = [...this.host.querySelectorAll<HTMLElement>('[data-emblem]')].map((el) => ({ kind: el.dataset['emblem'] as Emblem, box: local(el.getBoundingClientRect()) }));
    this.title = local(this.heading.getBoundingClientRect());
    const css = getComputedStyle(this.host);
    const read = (name: string) => css.getPropertyValue(name).trim();
    this.css = { ui: read('--ui'), api: read('--api'), db: read('--db'), ink: read('--ink') };
    this.pad = PADS[document.documentElement.dataset['theme'] === 'light' ? 'light' : 'dark'];
  }

  /** Başlığın harflerini noktalara böler. Yalnızca oynatmadan hemen önce gerekir. */
  prepare(): void {
    this.particles = this.sample();
  }

  draw(t: number): void {
    this.c.clearRect(0, 0, this.w, this.h);
    this.targets.forEach((target, i) => {
      const at = PASSAGE.hit + i * 0.09;
      this.rise = clamp(this.lift * (1 + (this.targets.length - 1) * 0.35) - i * 0.35);
      this.emblem(target, t, at);
      const color = this.targets.length > 1 ? [this.css.db, this.css.api, this.css.ui][i] : this.css.api;
      this.ripple(this.top(target), target.box.width * 0.62, color, span(t, at, at + 0.9));
    });
    if (t >= PASSAGE.end) return;
    if (t < PASSAGE.fly) this.type(t);
    if (t >= PASSAGE.squeeze) this.targets.forEach((target, i) => this.light(target, t, PASSAGE.hit + i * 0.09));
    if (t >= PASSAGE.burst) this.swarm(t);
  }

  /** İsteğin yazıldığı ve ışığın çıktığı yer. */
  private get start(): Point {
    return { x: this.title.left + 4, y: this.title.top + this.title.height / 2 };
  }

  private type(t: number): void {
    const { c, start } = this;
    const size = Math.min(30, Math.max(19, this.w * 0.026));
    const typed = this.request.slice(0, Math.ceil(clamp(t / PASSAGE.typed) * this.request.length));
    const k = span(t, PASSAGE.squeeze, PASSAGE.fly) ** 2;
    c.font = `600 ${size}px "JetBrains Mono Variable", Consolas, monospace`;
    c.textBaseline = 'middle';
    c.save();
    c.translate(start.x, start.y);
    c.scale(1 - k, 1 - k * 0.8);
    c.globalAlpha = 1 - k * 0.6;
    c.fillStyle = this.css.ui;
    c.fillText(typed.slice(0, 3), 0, 0);
    c.fillStyle = this.css.ink;
    c.fillText(typed.slice(3), c.measureText('GET').width, 0);
    if (!k) c.fillRect(c.measureText(typed).width + 4, -size * 0.55, 3, size * 1.1);
    c.restore();
    c.textBaseline = 'alphabetic';
  }

  private light(target: Target, t: number, hit: number): void {
    if (t > hit) return;
    const { c, start } = this;
    const end = this.top(target);
    const at = (time: number): Point => {
      const k = span(time, PASSAGE.fly, hit);
      const p = mix(start, end, k);
      return { x: p.x, y: p.y - Math.sin(k * Math.PI) * Math.min(80, Math.abs(end.x - start.x) * 0.2 + 24) };
    };
    c.fillStyle = this.css.api;
    for (let i = 12; i > 0; i--) {
      const past = t - i * 0.011;
      if (past < PASSAGE.fly) continue;
      const p = at(past);
      c.globalAlpha = 0.5 * (1 - i / 13);
      c.beginPath();
      c.arc(p.x, p.y, 5 * (1 - i / 16), 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
    const { x, y } = at(t);
    const k = span(t, PASSAGE.squeeze, PASSAGE.fly);
    const halo = c.createRadialGradient(x, y, 0, x, y, 32 * k + 0.1);
    halo.addColorStop(0, '#ffffffcc');
    halo.addColorStop(0.3, '#ae9cff77');
    halo.addColorStop(1, '#ae9cff00');
    c.fillStyle = halo;
    c.fillRect(x - 32, y - 32, 64, 64);
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(x, y, 5.5 * k, 0, Math.PI * 2);
    c.fill();
  }

  private ripple({ x, y }: Point, reach: number, color: string, t: number): void {
    if (!t || t === 1) return;
    const { c } = this;
    c.strokeStyle = color;
    for (const lag of [0, 0.22]) {
      const k = clamp((t - lag) / (1 - lag));
      if (!k) continue;
      const grow = 1 - (1 - k) ** 3;
      c.globalAlpha = 1 - k;
      c.lineWidth = 2.5 * (1 - k) + 0.5;
      c.beginPath();
      c.ellipse(x, y, reach * grow, reach * 0.42 * grow, 0.1, 0, Math.PI * 2);
      c.stroke();
    }
    c.globalAlpha = 1;
  }

  private swarm(t: number): void {
    const { c, css } = this;
    c.globalAlpha = 1 - span(t, PASSAGE.landed, PASSAGE.end);
    for (const p of this.particles) {
      const raw = (t - PASSAGE.burst - p.delay) / p.time;
      if (raw < 0) continue;
      const k = smooth(clamp(raw));
      const from = this.top(this.targets[p.from]);
      const side = Math.sin(k * Math.PI);
      const { x, y } = mix(from, p.target, k);
      c.fillStyle = k > 0.92 ? css.ink : k < 0.33 ? css.db : k < 0.66 ? css.api : css.ui;
      const size = this.dot * (1.15 + side * 0.4);
      c.fillRect(x + side * p.bend - size / 2, y - side * p.lift - size / 2, size, size);
    }
    c.globalAlpha = 1;
  }

  private sample(): Particle[] {
    const css = getComputedStyle(this.heading);
    const size = parseFloat(css.fontSize);
    this.dot = Math.max(1.6, size / 26);
    const { left, top, width, height } = this.title;
    const [w, h] = [Math.ceil(width), Math.ceil(height)];
    const node = this.heading.firstChild;
    if (!node || !w || !h || !this.targets.length) return [];
    const sheet = document.createElement('canvas');
    sheet.width = w;
    sheet.height = h;
    const ink = sheet.getContext('2d', { willReadFrequently: true })!;
    ink.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
    if ('letterSpacing' in ink) ink.letterSpacing = css.letterSpacing;
    const m = ink.measureText('A');
    const range = document.createRange();
    for (const word of node.textContent!.matchAll(/\S+/g)) {
      range.setStart(node, word.index);
      range.setEnd(node, word.index + word[0].length);
      const r = range.getBoundingClientRect();
      ink.fillText(word[0], r.left - this.base.x - left, (r.top + r.bottom) / 2 - this.base.y - top + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2);
    }
    const { data } = ink.getImageData(0, 0, w, h);
    const found: Particle[] = [];
    for (let y = 0; y < h; y += this.dot) {
      for (let x = 0; x < w; x += this.dot) {
        if (data[(Math.floor(y) * w + Math.floor(x)) * 4 + 3] < 128) continue;
        found.push({
          target: { x: left + x, y: top + y },
          from: found.length % this.targets.length,
          lift: 20 + Math.random() * 60,
          bend: (Math.random() - 0.5) * 60,
          delay: Math.random() * 0.25,
          time: 0.52 + Math.random() * 0.14,
        });
      }
    }
    return found;
  }

  /* --- izometrik parça: açılıştaki sahneyle aynı açı ve renkler --- */
  private p({ box }: Target, x: number, y: number, z: number): [number, number] {
    const u = box.width / 6.1;
    return [box.left + (2.2 + x * 0.94 - y * 0.6) * u, box.top + (2.6 + x * 0.16 + y * 0.33 - z) * u];
  }
  private top(target: Target): Point {
    const [x, y] = this.p(target, 2, 1.8, 0.3);
    return { x, y };
  }
  private poly(points: [number, number][], fill: string): void {
    const { c } = this;
    c.beginPath();
    points.forEach(([x, y]) => c.lineTo(x, y));
    c.closePath();
    c.fillStyle = c.strokeStyle = fill;
    c.lineWidth = 0.6;
    c.fill();
    c.stroke();
  }
  private box(s: Target, x: number, y: number, z: number, w: number, d: number, h: number, [top, front, side]: Faces): void {
    const t = z + h;
    this.poly([this.p(s, x, y, t), this.p(s, x + w, y, t), this.p(s, x + w, y + d, t), this.p(s, x, y + d, t)], top);
    this.face(s, x, y + d, z, w, h, front);
    this.poly([this.p(s, x + w, y, t), this.p(s, x + w, y + d, t), this.p(s, x + w, y + d, z), this.p(s, x + w, y, z)], side);
  }
  private face(s: Target, x: number, y: number, z: number, w: number, h: number, fill: string): void {
    this.poly([this.p(s, x, y, z + h), this.p(s, x + w, y, z + h), this.p(s, x + w, y, z), this.p(s, x, y, z)], fill);
  }
  private disc(s: Target, z: number, r: number, fill: string): void {
    this.poly(Array.from({ length: 36 }, (_, i) => this.p(s, 2 + Math.cos((i / 18) * Math.PI) * r, 1.8 + Math.sin((i / 18) * Math.PI) * r, z)), fill);
  }

  private emblem(s: Target, t: number, hit: number): void {
    // Hafifçe taşıp yerine oturan yükselme; parçalar sırayla kalkar.
    const up = (part: number) => {
      const k = clamp((t - hit - part * 0.08) / 0.42);
      return k && (1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2) * this.rise;
    };
    const base = smooth(span(t, PASSAGE.squeeze, PASSAGE.fly + 0.2));
    if (!base) return;
    this.box(s, 2 - 2 * base, 1.8 - 1.8 * base, 0, 4 * base, 3.6 * base, 0.3, this.pad);
    const part = (i: number, paint: (k: number) => void) => {
      const k = up(i);
      if (k) paint(k);
    };
    if (s.kind === 'api' || s.kind === 'stack') {
      const faces = s.kind === 'api' ? [API, API, API] : [DB, API, UI];
      for (let i = 0; i < 3; i++) {
        part(i, (k) => {
          const z = 0.3 + i * 0.68 * k;
          this.box(s, 0.6, 0.75, z, 2.8, 2.1, 0.56 * k, faces[i]);
          if (s.kind === 'api') for (let n = 0; n < 4; n++) this.face(s, 0.85 + n * 0.26, 2.85, z + 0.16 * k, 0.13, 0.24 * k, API[2]);
        });
      }
    } else if (s.kind === 'db') {
      for (let i = 0; i < 3; i++) {
        part(i, (k) => {
          const z = 0.3 + i * 0.66 * k;
          for (let n = 0; n <= 14; n++) this.disc(s, z + n * 0.038 * k, 1.4, DB[1]);
          this.disc(s, z + 0.54 * k, 1.4, DB[0]);
        });
      }
    } else if (s.kind === 'ui') {
      part(0, (k) => {
        this.box(s, 0.45, 1.5, 0.3, 3.1, 0.3, 2.3 * k, WHITE);
        this.face(s, 0.45, 1.8, 0.3 + 1.9 * k, 3.1, 0.4 * k, UI[1]);
      });
      for (let i = 0; i < 4; i++) part(i + 1, (k) => this.face(s, 0.7, 1.8, 0.3 + (1.7 - (i + 1) * 0.36) * this.rise, (i ? 2.5 : 1.4) * (k / (this.rise || 1)), 0.2 * this.rise, i === 1 ? UI[0] : '#B9BFCA'));
    } else if (s.kind === 'blocks') {
      [[0.5, 0.5, DB, 1.3], [2.2, 0.5, API, 1.9], [0.5, 2.05, UI, 0.8], [2.2, 2.05, DB, 1.1]].forEach(([x, y, faces, h], i) =>
        part(i, (k) => this.box(s, x as number, y as number, 0.3, 1.25, 1.1, (h as number) * k, faces as Faces)),
      );
    }
  }
}
