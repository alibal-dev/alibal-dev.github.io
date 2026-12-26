export type Point = { x: number; y: number };
interface Particle { target: Point; c1: Point; c2: Point; delay: number; time: number }

export interface IntroStage {
  host: HTMLElement;
  letters: HTMLElement[];
  /** Işığın değdiği yerler: Angular, .NET, SQL. */
  hits: Point[];
  /** Yanıtın çıktığı ve ulaştığı yerler. */
  source: Point;
  screen: Point;
}

const REQUEST = 'GET /alibal-dev';
const COLORS = ['#FF7A9C', '#AE9CFF', '#6CC3F5'];
const INK = '#F3F6F9';

/** Açılışın zaman çizelgesi (saniye). Sahne de aynı saati kullanır. */
export const INTRO = { type: 0.25, squeeze: 1.75, fall: 2.15, hits: [2.65, 3.2, 3.75], burst: 4.25, reveal: 5.2, landed: 6.1, end: 7.3 };

export const clamp = (t: number) => Math.min(1, Math.max(0, t));
export const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from));
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const mix = (a: Point, b: Point, t: number): Point => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

/** Sayfayı bir isteğin yanıtı olarak kuran tek seferlik açılış. */
export class IntroRenderer {
  private readonly c: CanvasRenderingContext2D;
  private readonly w: number;
  private readonly h: number;
  private readonly dot: number;
  private readonly particles: Particle[];

  constructor(canvas: HTMLCanvasElement, private readonly stage: IntroStage) {
    this.c = canvas.getContext('2d')!;
    this.w = stage.host.clientWidth;
    this.h = stage.host.clientHeight;
    const ratio = Math.min(2, devicePixelRatio || 1);
    canvas.width = this.w * ratio;
    canvas.height = this.h * ratio;
    this.c.setTransform(ratio, 0, 0, ratio, 0, 0);
    const size = parseFloat(getComputedStyle(stage.letters[0]).fontSize);
    this.dot = Math.max(2, size / 38);
    this.particles = this.sample();
  }

  draw(t: number): void {
    this.c.clearRect(0, 0, this.w, this.h);
    if (t < INTRO.fall) this.request(t);
    INTRO.hits.forEach((at, i) => this.ripple(this.stage.hits[i], COLORS[i], span(t, at, at + 1)));
    if (t >= INTRO.fall && t < INTRO.burst) this.light(t);
    this.ripple(this.stage.source, COLORS[2], span(t, INTRO.burst, INTRO.burst + 0.9));
    if (t >= INTRO.burst) this.swarm(t);
    this.status(t);
  }

  private get start(): Point {
    return { x: this.w / 2, y: Math.min(this.h, innerHeight - 68) * 0.44 };
  }

  private request(t: number): void {
    const { c, start } = this;
    const size = Math.min(46, Math.max(28, this.w * 0.036));
    const typed = REQUEST.slice(0, Math.ceil(span(t, INTRO.type, INTRO.squeeze - 0.35) * REQUEST.length));
    const k = span(t, INTRO.squeeze, INTRO.fall) ** 2;
    c.font = `600 ${size}px "JetBrains Mono Variable", Consolas, monospace`;
    c.textBaseline = 'middle';
    const width = c.measureText(REQUEST).width;
    c.save();
    c.translate(start.x, start.y);
    c.scale(1 - k, 1 - k * 0.8);
    c.globalAlpha = 1 - k * 0.6;
    c.fillStyle = COLORS[0];
    c.fillText(typed.slice(0, 3), -width / 2, 0);
    c.fillStyle = INK;
    c.fillText(typed.slice(3), -width / 2 + c.measureText('GET').width, 0);
    if (!k) c.fillRect(-width / 2 + c.measureText(typed).width + 4, -size * 0.55, 3, size * 1.1);
    c.restore();
    c.textBaseline = 'alphabetic';
    if (k) this.glow(start, k);
  }

  /** Işığın o andaki yeri: düşüş, iki sıçrayış, veritabanına giriş. */
  private at(t: number): Point {
    const { hits, source } = this.stage;
    const [a, b, d] = INTRO.hits;
    if (t < a) {
      const k = span(t, INTRO.fall, a);
      return { x: this.start.x + (hits[0].x - this.start.x) * k, y: this.start.y + (hits[0].y - this.start.y) * k * k };
    }
    if (t < d) {
      const second = t >= b;
      const k = second ? span(t, b, d) : span(t, a, b);
      const p = mix(hits[second ? 1 : 0], hits[second ? 2 : 1], k);
      return { x: p.x, y: p.y - Math.sin(k * Math.PI) * Math.abs(hits[1].x - hits[0].x) * 0.42 };
    }
    return mix(hits[2], source, smooth(span(t, d, INTRO.burst)));
  }

  private light(t: number): void {
    for (let i = 14; i > 0; i--) {
      const past = t - i * 0.011;
      if (past < INTRO.fall) continue;
      const p = this.at(past);
      this.c.globalAlpha = 0.5 * (1 - i / 15);
      this.c.fillStyle = INK;
      this.c.beginPath();
      this.c.arc(p.x, p.y, 6 * (1 - i / 18), 0, Math.PI * 2);
      this.c.fill();
    }
    this.c.globalAlpha = 1;
    this.glow(this.at(t), 1);
  }

  private glow({ x, y }: Point, k: number): void {
    const { c } = this;
    const halo = c.createRadialGradient(x, y, 0, x, y, 42 * k);
    halo.addColorStop(0, '#ffffffcc');
    halo.addColorStop(0.25, '#ae9cff66');
    halo.addColorStop(1, '#ae9cff00');
    c.fillStyle = halo;
    c.fillRect(x - 42, y - 42, 84, 84);
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(x, y, 7 * k, 0, Math.PI * 2);
    c.fill();
  }

  private ripple({ x, y }: Point, color: string, t: number): void {
    if (!t || t === 1) return;
    const { c } = this;
    const reach = Math.max(70, this.w * 0.09);
    c.strokeStyle = color;
    for (const lag of [0, 0.22]) {
      const k = clamp((t - lag) / (1 - lag));
      if (!k) continue;
      c.globalAlpha = 1 - k;
      c.lineWidth = 3 * (1 - k) + 0.5;
      c.beginPath();
      c.ellipse(x, y, reach * (1 - (1 - k) ** 3), reach * 0.42 * (1 - (1 - k) ** 3), 0.1, 0, Math.PI * 2);
      c.stroke();
    }
    c.globalAlpha = 1;
  }

  private swarm(t: number): void {
    const { c } = this;
    const fade = 1 - span(t, INTRO.landed, INTRO.landed + 0.4);
    if (!fade) return;
    c.globalAlpha = fade;
    const from = this.stage.source;
    for (const p of this.particles) {
      const raw = (t - INTRO.burst - p.delay) / p.time;
      if (raw < 0) continue;
      const k = smooth(clamp(raw));
      const r = 1 - k;
      const [a, b, d, e] = [r * r * r, 3 * r * r * k, 3 * r * k * k, k * k * k];
      const x = a * from.x + b * p.c1.x + d * p.c2.x + e * p.target.x;
      const y = a * from.y + b * p.c1.y + d * p.c2.y + e * p.target.y;
      c.fillStyle = k > 0.94 ? INK : COLORS[k < 0.33 ? 2 : k < 0.66 ? 1 : 0];
      const size = this.dot * (1.15 + Math.sin(k * Math.PI) * 0.5);
      c.fillRect(x - size / 2, y - size / 2, size, size);
    }
    c.globalAlpha = 1;
  }

  private status(t: number): void {
    const show = span(t, INTRO.landed - 0.2, INTRO.landed + 0.05);
    const alpha = show * (1 - span(t, INTRO.end - 0.3, INTRO.end));
    if (!alpha) return;
    const { c } = this;
    const size = Math.max(14, this.w * 0.0125);
    c.save();
    c.globalAlpha = alpha;
    c.translate(this.stage.screen.x, this.stage.screen.y);
    c.scale(0.7 + 0.3 * show, 0.7 + 0.3 * show);
    c.font = `650 ${size}px "JetBrains Mono Variable", Consolas, monospace`;
    const width = c.measureText('200 OK').width + size * 1.4;
    c.fillStyle = INK;
    c.beginPath();
    c.roundRect(-width / 2, -size, width, size * 2, size * 0.5);
    c.fill();
    c.fillStyle = '#142539';
    c.textBaseline = 'middle';
    c.fillText('200 OK', -width / 2 + size * 0.7, 1);
    c.restore();
  }

  /** Başlıktaki harfleri noktalara böler; her nokta bir parçacığın hedefidir. */
  private sample(): Particle[] {
    const { host, letters, hits, source, screen } = this.stage;
    const base = host.getBoundingClientRect();
    const sheet = document.createElement('canvas');
    sheet.width = this.w;
    sheet.height = this.h;
    const ink = sheet.getContext('2d', { willReadFrequently: true })!;
    const css = getComputedStyle(letters[0]);
    ink.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
    let [left, top, right, bottom] = [this.w, this.h, 0, 0];
    for (const letter of letters) {
      const r = letter.getBoundingClientRect();
      const m = ink.measureText(letter.textContent!);
      const middle = (r.top + r.bottom) / 2 - base.top;
      ink.fillText(letter.textContent!, r.left - base.left, middle + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2);
      left = Math.min(left, r.left - base.left - 4);
      top = Math.min(top, r.top - base.top - 10);
      right = Math.max(right, r.right - base.left + 10);
      bottom = Math.max(bottom, r.bottom - base.top + 10);
    }
    const [x0, y0] = [Math.max(0, Math.floor(left)), Math.max(0, Math.floor(top))];
    const [w, h] = [Math.ceil(right) - x0, Math.ceil(bottom) - y0];
    const { data } = ink.getImageData(x0, y0, w, h);
    const spread = () => (Math.random() - 0.5) * hits[1].y * 0.22;
    const found: Particle[] = [];
    for (let y = 0; y < h; y += this.dot) {
      for (let x = 0; x < w; x += this.dot) {
        if (data[(Math.floor(y) * w + Math.floor(x)) * 4 + 3] < 128) continue;
        found.push({
          target: { x: x0 + x, y: y0 + y },
          c1: { x: hits[1].x + spread(), y: Math.min(source.y, screen.y) - 60 + spread() },
          c2: { x: screen.x + spread(), y: screen.y + spread() * 1.6 },
          delay: Math.random() * 0.5,
          time: 1 + Math.random() * 0.3,
        });
      }
    }
    return found;
  }
}
