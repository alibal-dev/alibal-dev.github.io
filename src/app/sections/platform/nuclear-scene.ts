import { Component, computed, DestroyRef, inject, output, signal } from '@angular/core';
import { I18n, Text } from '../../core/i18n';
import { reducedMotion } from '../../core/browser';
import { activity, hoursUntil } from './rules';

const ISOTOPES: { name: string; halfLife: number; text: Text }[] = [
  { name: 'F-18', halfLife: 1.83, text: 'Yarı ömrü yaklaşık 110 dakika' },
  { name: 'Tc-99m', halfLife: 6.01, text: 'Yarı ömrü yaklaşık 6 saat' },
];
const START = 1000;
const TARGET = 200;
const HOURS = 14;
const [W, H] = [480, 190];

@Component({
  selector: 'app-nuclear-scene',
  template: `
    <fieldset class="seg" style="--count: 2" [style.--n]="index()"><legend class="sr">{{ t('İzotop') }}</legend><i aria-hidden="true"></i>
      @for (iso of isotopes; track iso.name) {<label><input type="radio" name="isotope" [checked]="$index === index()" (change)="pick($index)" />{{ iso.name }}</label>}
    </fieldset>
    <p class="top"><span>{{ t('Geçen süre') }}</span><b>{{ clock() }}</b></p>
    <div class="plot">
      <div>
      <svg [attr.viewBox]="'0 0 ' + w + ' ' + h" role="img" [attr.aria-label]="t('{name} aktivitesinin zamanla azalışı', { name: isotopes[index()].name })">
        <line class="goal" x1="0" [attr.x2]="w" [attr.y1]="goal" [attr.y2]="goal" />
        <path class="area" [attr.d]="area()" />
        <path class="curve" [attr.d]="curve()" />
        <line class="now" [attr.x1]="x()" [attr.x2]="x()" y1="0" [attr.y2]="h" />
        <circle [attr.cx]="x()" [attr.cy]="y()" r="8" />
      </svg>
      <input type="range" min="0" [attr.max]="hours" step="0.25" [value]="passed()" [attr.aria-valuetext]="clock()" [attr.aria-label]="t('Geçen süre')" (input)="move($event)" />
      <p class="ends" aria-hidden="true"><span>0</span><span>{{ t('{n} saat', { n: hours }) }}</span></p>
      </div>
      <div class="vial" aria-hidden="true" [style.--v]="value() / 1000"><i></i></div>
    </div>
    <div class="card" role="status"><strong>{{ t('{n} MBq kaldı', { n: value().toFixed(0) }) }}</strong><p>{{ t(isotopes[index()].text) }}. {{ t('1000 MBq, {time} sonra 200 MBq’e iner.', { time: until() }) }}</p></div>
  `,
  styleUrl: './scene.css',
  styles: `
    .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    .seg { max-width: 260px; }
    .seg label { min-height: 40px; }
    .plot { display: grid; grid-template-columns: 1fr 54px; gap: 20px; align-items: start; }
    svg { display: block; width: 100%; overflow: visible; border-bottom: 2px solid var(--rule); }
    .curve { fill: none; stroke: var(--api); stroke-width: 4; stroke-linecap: round; }
    .area { fill: var(--api); opacity: .14; }
    .goal { stroke: var(--mute); stroke-width: 2; stroke-dasharray: 6 6; }
    .now { stroke: var(--rule); stroke-width: 2; }
    circle { fill: var(--bg); stroke: var(--api); stroke-width: 4; }
    /* Tutamacın merkezi grafikteki çizgiyle aynı hizada: iki yandan yarım tutamaç taşar. */
    input[type='range'] { --t: 24px; appearance: none; display: block; width: calc(100% + var(--t)); height: 44px; margin: 0 calc(var(--t) / -2); background: linear-gradient(var(--rule), var(--rule)) center / calc(100% - var(--t)) 4px no-repeat; cursor: grab; touch-action: pan-y; }
    input[type='range']:active { cursor: grabbing; }
    input::-webkit-slider-thumb { appearance: none; width: var(--t); height: var(--t); border: 0; border-radius: 7px; background: var(--api); }
    input::-moz-range-thumb { width: var(--t); height: var(--t); border: 0; border-radius: 7px; background: var(--api); }
    .top, .ends { display: flex; justify-content: space-between; }
    .top { margin-bottom: -10px; }
    .top b { font-weight: 640; font-variant-numeric: tabular-nums; }
    .ends { margin-top: -8px; color: var(--mute); font-size: 14px; }
    .vial { position: relative; height: 120px; border: 3px solid var(--mute); border-top-width: 10px; border-radius: 6px 6px 14px 14px; overflow: hidden; }
    .vial i { position: absolute; inset: 0; background: var(--api); opacity: calc(.08 + var(--v) * .92); box-shadow: inset 0 0 18px #ffffff80; transition: opacity .4s; }
  `,
})
export class NuclearScene {
  protected readonly t = inject(I18n).t;
  readonly marks = output<string[]>();
  protected readonly isotopes = ISOTOPES;
  protected readonly hours = HOURS;
  protected readonly w = W;
  protected readonly h = H;
  protected readonly goal = H - (TARGET / START) * H;
  protected readonly index = signal(0);
  protected readonly passed = signal(2);
  /** İzotop değişince eski değerden yenisine kayar; eğri, nokta ve şişe birlikte hareket eder. */
  private readonly halfLife = signal(ISOTOPES[0].halfLife);
  private frame = 0;
  protected readonly value = computed(() => activity(START, this.halfLife(), this.passed()));
  protected readonly x = computed(() => (this.passed() / HOURS) * W);
  protected readonly y = computed(() => H - (this.value() / START) * H);
  protected readonly clock = computed(() => this.time(this.passed()));
  protected readonly until = computed(() => this.time(hoursUntil(START, TARGET, ISOTOPES[this.index()].halfLife)));
  protected readonly curve = computed(() =>
    Array.from({ length: 57 }, (_, i) => {
      const hours = (i / 56) * HOURS;
      return `${i ? 'L' : 'M'}${((hours / HOURS) * W).toFixed(1)} ${(H - (activity(START, this.halfLife(), hours) / START) * H).toFixed(1)}`;
    }).join(' '),
  );
  protected readonly area = computed(() => `${this.curve()} L${W} ${H} L0 ${H} Z`);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.frame && cancelAnimationFrame(this.frame));
  }

  protected pick(index: number): void {
    this.index.set(index);
    this.glide(ISOTOPES[index].halfLife);
    this.marks.emit(['Math.log2']);
  }

  private time(hours: number): string {
    const minutes = Math.round(hours * 60);
    return this.t('{h} sa {m} dk', { h: Math.floor(minutes / 60), m: String(minutes % 60).padStart(2, '0') });
  }

  private glide(to: number): void {
    if (this.frame) cancelAnimationFrame(this.frame);
    if (reducedMotion()) return this.halfLife.set(to);
    const from = this.halfLife();
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / 600));
      this.halfLife.set(from + (to - from) * (1 - (1 - t) ** 3));
      this.frame = t < 1 ? requestAnimationFrame(step) : 0;
    };
    this.frame = requestAnimationFrame(step);
  }

  protected move(event: Event): void {
    this.passed.set(Number((event.target as HTMLInputElement).value));
    this.marks.emit(['start * 2 **']);
  }
}
