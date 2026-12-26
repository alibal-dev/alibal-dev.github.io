import { Component, computed, inject, output, signal } from '@angular/core';
import { I18n, Text } from '../../core/i18n';
import { approve, deliver, StockRequest } from './rules';

const START: StockRequest = { amount: 40, delivered: 0, status: 'manager' };
const PEOPLE: Text[] = ['Talep eden', 'Birim amiri', 'Depo', 'Teslim'];

@Component({
  selector: 'app-request-scene',
  template: `
    <ol class="people">
      @for (name of people; track name) {<li [class.ok]="$index < place()" [class.now]="$index === place()" [class.no]="request().status === 'rejected' && $index === place()"><i aria-hidden="true">{{ request().status === 'rejected' && $index === place() ? '✕' : $index < place() ? '✓' : $index + 1 }}</i>{{ t(name) }}</li>}
    </ol>
    <div>
      <p class="top"><strong>{{ t('Tek kullanımlık önlük') }}</strong><b>{{ request().delivered }} / {{ request().amount }}</b></p>
      <div class="cells" aria-hidden="true">@for (n of cells; track n) {<i [class.on]="n < request().delivered" [style.--i]="n % 25"></i>}</div>
      <p class="hint">{{ t('Depoda {n} adet var.', { n: depot() }) }}</p>
    </div>
    <div class="card" role="status">@for (t of [text()]; track t) {<p animate.enter="in">{{ t }}</p>}</div>
    <div class="acts">
      @switch (request().status) {
        @case ('manager') {<button class="btn" type="button" (click)="ok()">{{ t('Amir onaylasın') }}</button><button class="btn" type="button" (click)="reject()">{{ t('Reddet') }}</button>}
        @case ('depot') {<button class="btn" type="button" (click)="ok()">{{ t('Depo onaylasın') }}</button><button class="btn" type="button" (click)="reject()">{{ t('Reddet') }}</button>}
        @case ('approved') {
          @if (depot()) {<button class="btn" type="button" (click)="give()">{{ t('Eldekini teslim et') }}</button>} @else {<button class="btn" type="button" (click)="depot.set(30)">{{ t('Depoya 30 adet gelsin') }}</button>}
        }
        @default {<button class="btn" type="button" (click)="reset()">{{ t('Yeni talep') }}</button>}
      }
    </div>
  `,
  styleUrl: './scene.css',
  styles: `
    .people { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; padding: 0; list-style: none; color: var(--mute); font-size: 15px; text-align: center; }
    .people li { position: relative; display: grid; justify-items: center; gap: 8px; }
    .people li + li::before { content: ''; position: absolute; top: 20px; right: calc(50% + 26px); width: calc(100% - 44px); height: 3px; background: var(--rule); }
    .people li + li::after { content: ''; position: absolute; top: 20px; right: calc(50% + 26px); width: calc(100% - 44px); height: 3px; background: var(--api); transform: scaleX(0); transform-origin: 0; transition: transform .5s var(--ease); }
    .people :is(.ok, .now)::after { transform: none !important; }
    .people i { display: grid; place-items: center; width: 42px; height: 42px; border: 3px solid var(--rule); border-radius: 50%; font-style: normal; font-weight: 640; transition: background .3s .25s, color .3s .25s, border-color .3s .25s, scale .4s cubic-bezier(.2, 1.6, .4, 1) .25s; }
    .people .ok i { border-color: var(--api); background: var(--api); color: var(--bg); }
    .people .now { color: var(--ink); font-weight: 600; }
    .people .now i { border-color: var(--api); scale: 1.12; }
    .people .no i { border-color: var(--ui); background: var(--ui); color: var(--bg); }
    .top { display: flex; justify-content: space-between; }
    .top b { font-variant-numeric: tabular-nums; }
    .cells { display: grid; grid-template-columns: repeat(20, 1fr); gap: 4px; margin: 10px 0 8px; }
    .cells i { aspect-ratio: 1; border-radius: 3px; background: var(--soft); transition: background .25s, scale .4s cubic-bezier(.2, 1.8, .4, 1); transition-delay: calc(var(--i) * 22ms); }
    .cells .on { background: var(--db); scale: 1.08; }
    @media (max-width: 600px) { .people { font-size: 13px; } }
  `,
})
export class RequestScene {
  protected readonly t = inject(I18n).t;
  readonly marks = output<string[]>();
  protected readonly people = PEOPLE;
  protected readonly cells = Array.from({ length: START.amount }, (_, i) => i);
  protected readonly request = signal(START);
  protected readonly depot = signal(25);
  private readonly stoppedAt = signal(1);
  protected readonly place = computed(() => ({ manager: 1, depot: 2, approved: 3, done: 4, rejected: this.stoppedAt() })[this.request().status]);
  protected readonly text = computed(() => {
    const { status, amount, delivered } = this.request();
    if (status === 'manager') return this.t('Talep önce birim amirinin onayına düşer.');
    if (status === 'depot') return this.t('Amir onayladı. Depo kararı ancak şimdi verilebilir.');
    if (status === 'done') return this.t('Tüm miktar teslim edildi, talep kapandı.');
    if (status === 'rejected') return this.t('Talep reddedildi, sonraki adımlara geçmez.');
    return delivered ? this.t('Eldeki yetmedi. {n} adet bekliyor, talep açık kalır.', { n: amount - delivered }) : this.t('Onaylandı. Depo elindekini teslim edebilir.');
  });

  protected ok(): void {
    this.marks.emit(this.request().status === 'manager' ? ["=== 'manager'", "status: 'depot'"] : ["=== 'depot'", "status: 'approved' }"]);
    this.request.update(approve);
  }

  protected reject(): void {
    this.stoppedAt.set(this.place());
    this.marks.emit([]);
    this.request.update((r) => ({ ...r, status: 'rejected' }));
  }

  protected give(): void {
    const before = this.request().delivered;
    this.request.update((r) => deliver(r, this.depot()));
    this.depot.update((n) => n - (this.request().delivered - before));
    this.marks.emit(['const missing', 'const delivered', 'delivered === request.amount']);
  }

  protected reset(): void {
    this.request.set(START);
    this.depot.set(25);
    this.marks.emit([]);
  }
}
