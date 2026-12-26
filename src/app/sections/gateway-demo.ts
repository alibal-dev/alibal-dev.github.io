import { afterNextRender, Component, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';
import { I18n, Text } from '../core/i18n';
import { reducedMotion } from '../core/browser';
import { Reveal } from '../core/reveal';
import { FeatureId, GatewaySim, Outcome, paths, servers, ServiceId } from './gateway.sim';

interface Point { x: number; y: number }
interface Packet { client: number; service: ServiceId; validToken: boolean; leg: 'in' | 'forward' | 'back'; t: number; outcome?: Outcome; streamed?: boolean }
interface LogLine { id: number; path: string; status: number; note: string }

const FEATURES: { id: FeatureId; name: Text; text: Text }[] = [
  { id: 'auth', name: 'JWT doğrulama', text: 'Oturumu geçersiz istekler servislere ulaşmaz.' },
  { id: 'limit', name: 'İstek sınırlandırma', text: 'Bir istemci bütün kapasiteyi tüketemez.' },
  { id: 'balance', name: 'Yük dengeleme', text: 'Sipariş istekleri iki sunucuya paylaştırılır.' },
  { id: 'health', name: 'Sağlık kontrolü', text: 'Duran sunucu fark edilir, istekler diğerine gider.' },
  { id: 'stream', name: 'Akışlı yanıt', text: 'Yapay zekâ yanıtı hazır oldukça parça parça gelir.' },
];
const CLIENTS: { name: Text; every: number }[] = [
  { name: 'Web', every: 1.1 },
  { name: 'Mobil', every: 1.5 },
  { name: 'Yoğun istemci', every: 0.68 },
];
const SERVICES: ServiceId[] = ['orders', 'orders', 'ai', 'users'];

@Component({
  selector: 'app-gateway-demo',
  imports: [Reveal],
  template: `
    <h2 appReveal>{{ t('API gateway') }}</h2>
    <p class="lead" appReveal>{{ t('Gateway, istemcilerle servisler arasındaki ortak giriş noktasıdır. Özellikleri açıp kapat, bir sunucuyu durdur, trafiğin nasıl değiştiğini izle.') }}</p>
    <div class="board" appReveal>
      <fieldset>
        <legend class="sr">{{ t('Gateway özellikleri') }}</legend>
        @for (f of features; track f.id) {
          <label class="feature">
            <input type="checkbox" role="switch" [checked]="on()[f.id]" (change)="toggle(f.id)" />
            <span><strong>{{ t(f.name) }}</strong>{{ t(f.text) }}</span>
          </label>
        }
      </fieldset>
      <div class="right">
        <div class="net" #net>
          <canvas #canvas aria-hidden="true"></canvas>
          <div class="col">
            @for (c of clients; track c.name) {<div class="node client">{{ t(c.name) }}</div>}
          </div>
          <div class="col mid"><div class="node gate"><strong>{{ t('Gateway') }}</strong><span>{{ t('adrese göre yönlendirir') }}</span></div></div>
          <div class="col">
            @for (s of servers; track s.id) {
              <button type="button" class="node server" [class.down]="down().has(s.id)" [attr.aria-pressed]="down().has(s.id)" [attr.aria-label]="t('{name} sunucusunu durdur', { name: t(s.name) })" (click)="power(s.id)">
                <strong>{{ t(s.name) }}</strong><span>{{ down().has(s.id) ? t('Durdu, başlat') : t('Çalışıyor, durdur') }}</span>
              </button>
            }
          </div>
        </div>
        <div class="log">
          <div class="row"><strong>{{ t('Son istekler') }}</strong><button class="btn" type="button" (click)="play()">{{ running() ? t('Duraklat') : t('Oynat') }}</button></div>
          <ol>
            @for (line of log(); track line.id) {
              <li animate.enter="line-in"><code>{{ line.path }}</code><b [class.bad]="line.status !== 200">{{ line.status }}</b><span>{{ line.note }}</span></li>
            } @empty {<li><span class="none">{{ t('Henüz istek yok.') }}</span></li>}
          </ol>
        </div>
      </div>
    </div>
    <p class="mute sm note">{{ t('Genel bir simülasyon. Çalıştığım şirketteki yapıyı göstermez.') }}</p>
  `,
  styleUrl: './gateway-demo.css',
})
export class GatewayDemo {
  protected readonly t = inject(I18n).t;
  protected readonly features = FEATURES;
  protected readonly clients = CLIENTS;
  protected readonly servers = servers;
  protected readonly on = signal<Record<FeatureId, boolean>>({ auth: true, limit: true, balance: true, health: true, stream: true });
  protected readonly down = signal<ReadonlySet<string>>(new Set());
  protected readonly running = signal(true);
  protected readonly log = signal<LogLine[]>([]);

  private readonly net = viewChild.required<ElementRef<HTMLElement>>('net');
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly sim = new GatewaySim();
  private packets: Packet[] = [];
  private due = CLIENTS.map((c, i) => 0.2 + i * 0.3 + c.every * 0.2);
  private sent = 0;
  private lines = 0;
  private time = 0;
  private visible = false;
  private frame = 0;
  private last = 0;
  private c: CanvasRenderingContext2D | null = null;
  private at: { clients: Point[]; gate: Point; servers: Point[] } = { clients: [], gate: { x: 0, y: 0 }, servers: [] };
  private colors = { rule: '', ok: '', bad: '', stream: '', text: '' };

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      if (typeof ResizeObserver === 'undefined') return;
      this.c = this.canvas().nativeElement.getContext('2d');
      if (!this.c) return;
      if (reducedMotion()) this.running.set(false);
      const size = new ResizeObserver(() => this.measure());
      size.observe(this.net().nativeElement);
      const theme = new MutationObserver(() => this.measure());
      theme.observe(document.documentElement, { attributeFilter: ['data-theme'] });
      const seen = new IntersectionObserver(([entry]) => {
        this.visible = entry.isIntersecting;
        this.start();
      });
      seen.observe(this.net().nativeElement);
      destroy.onDestroy(() => {
        size.disconnect();
        theme.disconnect();
        seen.disconnect();
        cancelAnimationFrame(this.frame);
      });
    });
  }

  protected toggle(id: FeatureId): void {
    this.on.update((all) => ({ ...all, [id]: !all[id] }));
  }

  protected power(id: string): void {
    this.down.update((all) => {
      const next = new Set(all);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  protected play(): void {
    this.running.update((on) => !on);
    this.start();
  }

  private start(): void {
    if (this.frame || !this.running() || !this.visible || !this.c) return;
    this.last = performance.now();
    const step = (now: number) => {
      this.tick(Math.min(0.05, (now - this.last) / 1000));
      this.last = now;
      this.draw();
      this.frame = this.running() && this.visible ? requestAnimationFrame(step) : 0;
    };
    this.frame = requestAnimationFrame(step);
  }

  private tick(dt: number): void {
    this.time += dt;
    CLIENTS.forEach((client, i) => {
      this.due[i] -= dt;
      if (this.due[i] > 0) return;
      this.due[i] = client.every * (0.7 + Math.random() * 0.6);
      this.sent++;
      this.packets.push({ client: i, service: SERVICES[Math.floor(Math.random() * SERVICES.length)], validToken: this.sent % 11 !== 0, leg: 'in', t: 0 });
    });
    for (const p of this.packets) {
      const slow = p.leg === 'back' && p.streamed ? 1.9 : p.leg === 'back' ? 1.1 : 0.7;
      p.t += dt / slow;
      if (p.t < 1) continue;
      if (p.leg === 'in') {
        p.outcome = this.sim.decide({ client: p.client, service: p.service, validToken: p.validToken, time: this.time }, { features: this.on(), down: this.down() });
        p.leg = p.outcome.server ? 'forward' : 'back';
        p.t = 0;
        this.note(p);
      } else if (p.leg === 'forward') {
        p.leg = 'back';
        p.t = 0;
        p.streamed = p.service === 'ai' && p.outcome!.status === 200 && this.on().stream;
      }
    }
    this.packets = this.packets.filter((p) => p.t < 1);
  }

  private note(p: Packet): void {
    const { status, server, note } = p.outcome!;
    const line = { id: ++this.lines, path: paths[p.service], status, note: this.t(note, { server: server ? this.t(server.name) : '' }) };
    this.log.update((all) => [line, ...all].slice(0, 5));
  }

  private measure(): void {
    if (!this.c) return;
    const box = this.net().nativeElement;
    const el = this.canvas().nativeElement;
    const base = box.getBoundingClientRect();
    const ratio = Math.min(2, devicePixelRatio || 1);
    el.width = base.width * ratio;
    el.height = base.height * ratio;
    this.c.setTransform(ratio, 0, 0, ratio, 0, 0);
    const centers = (selector: string) =>
      [...box.querySelectorAll(selector)].map((node) => {
        const r = node.getBoundingClientRect();
        return { x: r.x - base.x + r.width / 2, y: r.y - base.y + r.height / 2 };
      });
    this.at = { clients: centers('.client'), gate: centers('.gate')[0], servers: centers('.server') };
    const css = getComputedStyle(box);
    const read = (name: string) => css.getPropertyValue(name).trim();
    this.colors = { rule: read('--wire'), ok: read('--api'), bad: read('--ui'), stream: read('--db'), text: read('--ink') };
    this.draw();
  }

  private draw(): void {
    const { c, at, colors } = this;
    if (!c || !at.gate) return;
    c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    c.lineWidth = 2;
    c.strokeStyle = colors.rule;
    c.beginPath();
    for (const end of [...at.clients, ...at.servers]) {
      c.moveTo(at.gate.x, at.gate.y);
      c.lineTo(end.x, end.y);
    }
    c.stroke();

    for (const p of this.packets) {
      const client = at.clients[p.client];
      const server = p.outcome?.server ? at.servers[servers.indexOf(p.outcome.server)] : null;
      const failed = p.outcome && p.outcome.status !== 200;
      if (p.leg === 'in') this.dot(client, at.gate, p.t, 6, p.validToken ? colors.ok : colors.bad, !p.validToken);
      else if (p.leg === 'forward') this.dot(at.gate, server!, p.t, 6, p.validToken ? colors.ok : colors.bad, !p.validToken);
      else {
        // Yanıt, sunucudan geldiyse yolun yarısını gateway'e kadar yürür.
        const whole = server && p.outcome!.status !== 502;
        const along = (t: number, size: number, color: string) => {
          if (t < 0 || t > 1) return;
          if (whole && t < 0.5) this.dot(server, at.gate, t * 2, size, color, false);
          else this.dot(at.gate, client, whole ? t * 2 - 1 : t, size, color, false);
        };
        if (p.streamed) for (let i = 0; i < 6; i++) along(p.t * 1.35 - i * 0.07, 3.5, colors.stream);
        else along(p.t, 5, failed ? colors.bad : colors.stream);
        if (failed) {
          const x = at.gate.x + (client.x - at.gate.x) * p.t;
          const y = at.gate.y + (client.y - at.gate.y) * p.t;
          c.font = '600 14px "JetBrains Mono Variable", Consolas, monospace';
          c.fillStyle = colors.bad;
          c.fillText(String(p.outcome!.status), x + 9, y - 9);
        }
      }
    }
  }

  private dot(a: Point, b: Point, t: number, size: number, color: string, hollow: boolean): void {
    const c = this.c!;
    c.beginPath();
    c.arc(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, size, 0, Math.PI * 2);
    c.lineWidth = 2.5;
    c.fillStyle = c.strokeStyle = color;
    if (hollow) c.stroke();
    else c.fill();
  }
}
