import { Component, computed, output, signal } from '@angular/core';
import { activity, hoursUntil } from './rules';

const ISOTOPES = [
  { name: 'F-18', halfLife: 1.83, text: 'Yarı ömrü yaklaşık 110 dakika' },
  { name: 'Tc-99m', halfLife: 6.01, text: 'Yarı ömrü yaklaşık 6 saat' },
];
const START = 1000;
const TARGET = 200;
const HOURS = 14;
const [W, H] = [480, 190];
const time = (hours: number) => `${Math.floor(hours)} sa ${String(Math.round((hours % 1) * 60) % 60).padStart(2, '0')} dk`;

@Component({
  selector: 'app-nuclear-scene',
  template: `
    <fieldset class="seg" style="--count: 2" [style.--n]="index()"><legend class="sr">İzotop</legend><i aria-hidden="true"></i>
      @for (iso of isotopes; track iso.name) {<label><input type="radio" name="isotope" [checked]="$index === index()" (change)="pick($index)" />{{ iso.name }}</label>}
    </fieldset>
    <div class="plot">
      <svg [attr.viewBox]="'0 0 ' + w + ' ' + h" role="img" [attr.aria-label]="isotopes[index()].name + ' aktivitesinin zamanla azalışı'">
        <line class="goal" x1="0" [attr.x2]="w" [attr.y1]="goal" [attr.y2]="goal" />
        <path class="area" [style.d]="'path(&quot;' + area() + '&quot;)'" [attr.d]="area()" />
        <path class="curve" [style.d]="'path(&quot;' + curve() + '&quot;)'" [attr.d]="curve()" />
        <line class="now" [attr.x1]="x()" [attr.x2]="x()" y1="0" [attr.y2]="h" />
        <circle [attr.cx]="x()" [attr.cy]="y()" r="8" />
      </svg>
      <div class="vial" aria-hidden="true" [style.--v]="value() / 1000"><i></i></div>
    </div>
    <label class="range"><span>Geçen süre<b>{{ clock() }}</b></span>
      <input type="range" min="0" [max]="hours" step="0.25" [value]="passed()" (input)="move($event)" /></label>
    <div class="card" role="status"><strong>{{ value().toFixed(0) }} MBq kaldı</strong><p>{{ isotopes[index()].text }}. 1000 MBq, {{ until() }} sonra 200 MBq’e iner.</p></div>
  `,
  styleUrl: './scene.css',
  styles: `
    .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    .seg { max-width: 260px; }
    .seg label { min-height: 40px; }
    .plot { display: grid; grid-template-columns: 1fr 54px; gap: 20px; align-items: end; }
    svg { display: block; width: 100%; overflow: visible; border-bottom: 2px solid var(--rule); }
    path { transition: d .6s var(--ease); }
    .curve { fill: none; stroke: var(--api); stroke-width: 4; stroke-linecap: round; }
    .area { fill: var(--api); opacity: .14; }
    .goal { stroke: var(--mute); stroke-width: 2; stroke-dasharray: 6 6; }
    .now { stroke: var(--rule); stroke-width: 2; }
    circle { fill: var(--bg); stroke: var(--api); stroke-width: 4; transition: cy .5s var(--ease); }
    .vial { position: relative; height: 120px; border: 3px solid var(--mute); border-top-width: 10px; border-radius: 6px 6px 14px 14px; overflow: hidden; }
    .vial i { position: absolute; inset: 0; background: var(--api); opacity: calc(.08 + var(--v) * .92); box-shadow: inset 0 0 18px #ffffff80; transition: opacity .4s; }
  `,
})
export class NuclearScene {
  readonly marks = output<string[]>();
  protected readonly isotopes = ISOTOPES;
  protected readonly hours = HOURS;
  protected readonly w = W;
  protected readonly h = H;
  protected readonly goal = H - (TARGET / START) * H;
  protected readonly index = signal(0);
  protected readonly passed = signal(2);
  private readonly halfLife = computed(() => ISOTOPES[this.index()].halfLife);
  protected readonly value = computed(() => activity(START, this.halfLife(), this.passed()));
  protected readonly x = computed(() => (this.passed() / HOURS) * W);
  protected readonly y = computed(() => H - (this.value() / START) * H);
  protected readonly clock = computed(() => time(this.passed()));
  protected readonly until = computed(() => time(hoursUntil(START, TARGET, this.halfLife())));
  protected readonly curve = computed(() =>
    Array.from({ length: 57 }, (_, i) => {
      const hours = (i / 56) * HOURS;
      return `${i ? 'L' : 'M'}${((hours / HOURS) * W).toFixed(1)} ${(H - (activity(START, this.halfLife(), hours) / START) * H).toFixed(1)}`;
    }).join(' '),
  );
  protected readonly area = computed(() => `${this.curve()} L${W} ${H} L0 ${H} Z`);

  protected pick(index: number): void {
    this.index.set(index);
    this.marks.emit(['Math.log2']);
  }

  protected move(event: Event): void {
    this.passed.set(Number((event.target as HTMLInputElement).value));
    this.marks.emit(['start * 2 **']);
  }
}
