import { Component, computed, inject, output, signal } from '@angular/core';
import { I18n, Text } from '../../core/i18n';
import { calibrate, calibrationState, CalibrationState, daysLeft, Device } from './rules';

const LABELS: Record<CalibrationState, Text> = { valid: 'Geçerli', soon: 'Yaklaşıyor', overdue: 'Gecikti' };

@Component({
  selector: 'app-device-scene',
  template: `
    <label class="range"><span>{{ t('Tarihi ileri al') }}<b>{{ today() ? t('{n} gün sonra', { n: today() }) : t('Bugün') }}</b></span>
      <input type="range" min="0" max="240" step="5" [value]="today()" (input)="move($event)" /></label>
    <ul>
      @for (d of rows(); track d.device.name) {
        <li [class]="d.state">
          <div class="name"><strong>{{ d.name }}</strong><span>{{ d.left < 0 ? t('{n} gün gecikti', { n: -d.left }) : t('{n} gün kaldı', { n: d.left }) }}</span></div>
          <div class="bar" aria-hidden="true"><i [style.--v]="d.share"></i></div>
          <div class="end"><em>{{ t(labels[d.state]) }}</em>@if (d.state !== 'valid') {<button class="btn" type="button" animate.enter="in" (click)="fix($index)" [attr.aria-label]="t('{name} cihazını kalibre et', { name: d.name })">{{ t('Kalibre et') }}</button>}</div>
        </li>
      }
    </ul>
    <p class="hint">{{ t('Kalibrasyonu yaklaşan cihaz otuz gün kala işaretlenir.') }}</p>
  `,
  styleUrl: './scene.css',
  styles: `
    ul { display: grid; padding: 0; list-style: none; }
    li { --c: var(--db); display: grid; grid-template-columns: 150px 1fr 170px; align-items: center; gap: 18px; height: 72px; border-top: 1px solid var(--rule); }
    li:last-child { border-bottom: 1px solid var(--rule); }
    .soon { --c: var(--focus); }
    .overdue { --c: var(--ui); }
    .name { display: grid; line-height: 1.35; }
    .name span { color: var(--mute); font-size: 15px; font-variant-numeric: tabular-nums; }
    .bar { height: 10px; border-radius: 5px; background: var(--soft); overflow: hidden; }
    .bar i { display: block; height: 100%; border-radius: 5px; background: var(--c); transform: scaleX(var(--v)); transform-origin: 0; transition: transform .5s var(--ease), background .3s; }
    .end { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
    em { color: var(--c); font-size: 15px; font-style: normal; font-weight: 620; transition: color .3s; }
    .btn { min-height: 36px; padding: 0 11px; font-size: 14.5px; }
    .overdue .bar { animation: shake .4s; }
    @keyframes shake { 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }
    @media (max-width: 600px) { li { grid-template-columns: 1fr auto; gap: 8px 12px; height: 92px; align-content: center; } .bar { grid-column: 1 / -1; grid-row: 2; } }
  `,
})
export class DeviceScene {
  protected readonly t = inject(I18n).t;
  readonly marks = output<string[]>();
  protected readonly labels = LABELS;
  protected readonly today = signal(0);
  private readonly devices = signal<Device[]>([
    { name: 'Ultrason', last: -140, period: 180 },
    { name: 'Defibrilatör', last: -20, period: 120 },
    { name: 'Röntgen', last: -190, period: 365 },
    { name: 'MR', last: -155, period: 180 },
  ]);
  protected readonly rows = computed(() =>
    this.devices().map((device) => {
      const left = daysLeft(device, this.today());
      return { device, name: this.t(device.name as Text), left, state: calibrationState(left), share: Math.max(0, Math.min(1, left / device.period)) };
    }),
  );

  protected move(event: Event): void {
    this.today.set(Number((event.target as HTMLInputElement).value));
    const states = this.rows().map((r) => r.state);
    this.marks.emit(['device.last + device.period', states.includes('overdue') ? 'left < 0' : 'left <= 30']);
  }

  protected fix(index: number): void {
    this.devices.update((all) => all.map((d, i) => (i === index ? calibrate(d, this.today()) : d)));
    this.marks.emit(['last: today']);
  }
}
