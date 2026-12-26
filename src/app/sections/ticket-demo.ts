import { Component, computed, inject, signal } from '@angular/core';
import { I18n } from '../core/i18n';
import { Reveal } from '../core/reveal';
import { RollingNumber } from './rolling-number';

const HOLD_MS = 900;
const LIMIT = 4;
const SOLD = new Set(['A3', 'A4', 'B6', 'C1', 'C2', 'C7', 'D5']);

@Component({
  selector: 'app-ticket-demo',
  imports: [Reveal, RollingNumber],
  template: `
    <div class="grid" appReveal>
      <div>
        <h2>{{ t('Koltuk Seçimi ve Bilet') }}</h2>
        <p class="mute">{{ t('En fazla dört koltuk seç, sonra düğmeyi basılı tutarak onayla.') }}</p>
        <div class="hall">
          <p class="scene" aria-hidden="true">{{ t('Sahne') }}</p>
          @for (row of rows; track row.name) {
            <div class="row" role="group" [attr.aria-label]="t('{row} sırası, {price} TL', { row: row.name, price: row.price })">
              <span aria-hidden="true">{{ row.name }}</span>
              @for (seat of row.seats; track seat.id) {
                <button type="button" [class.aisle]="$index === 3" [disabled]="seat.sold || !!ticket() || (full() && !isPicked(seat.id))" [class.sold]="seat.sold"
                  [attr.aria-pressed]="isPicked(seat.id)" [attr.aria-label]="t(seat.sold ? 'Koltuk {id}, dolu' : 'Koltuk {id}', { id: seat.id })" (click)="toggle(seat.id)">{{ $index + 1 }}</button>
              }
              <span class="cost">{{ row.price }} TL</span>
            </div>
          }
        </div>
        <div class="pay">
          <p class="total"><app-rolling-number [value]="total()" /> TL</p>
          @if (ticket()) {
            <button class="act" type="button" (click)="reset()"><span class="labels"><span [class.now]="!ticket() && !holding()">{{ t('Basılı tut, onayla') }}</span><span [class.now]="holding()">{{ t('Bırakma…') }}</span><span [class.now]="!!ticket()">{{ t('Yeni bilet') }}</span></span></button>
          } @else {
            <button class="act hold" type="button" [class.holding]="holding()" [disabled]="!picked().length"
              (pointerdown)="start()" (pointerup)="cancel()" (pointerleave)="cancel()" (pointercancel)="cancel()" (contextmenu)="$event.preventDefault()"
              (keydown.enter)="key($event)" (keydown.space)="key($event)" (keyup)="cancel()" (blur)="cancel()" (click)="assistive($event)">
              <span class="labels"><span [class.now]="!ticket() && !holding()">{{ t('Basılı tut, onayla') }}</span><span [class.now]="holding()">{{ t('Bırakma…') }}</span><span [class.now]="!!ticket()">{{ t('Yeni bilet') }}</span></span>
            </button>
          }
        </div>
      </div>
      <div class="printer" role="status">
        <div class="slot" aria-hidden="true"></div>
        <div class="paper">
          @if (ticket(); as printed) {
            <div class="ticket" animate.enter="print">
              <div class="main"><p>{{ t('14 Temmuz, 21.00') }}</p><h3>{{ t('Yaz Konseri') }}</h3><p>{{ t('Açık Hava Sahnesi') }}</p><div class="code" aria-hidden="true"></div></div>
              <div class="stub"><p>{{ t('Koltuk') }}</p><strong>{{ printed.seats }}</strong><p>{{ printed.total }} TL</p></div>
            </div>
          } @else {
            <p class="mute empty">{{ t('Biletin burada basılacak.') }}</p>
          }
        </div>
      </div>
    </div>
  `,
  styleUrl: './ticket-demo.css',
})
export class TicketDemo {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly rows = ['A', 'B', 'C', 'D'].map((name, i) => ({
    name,
    price: i < 2 ? 650 : 450,
    seats: Array.from({ length: 8 }, (_, n) => ({ id: `${name}${n + 1}`, sold: SOLD.has(`${name}${n + 1}`) })),
  }));
  protected readonly picked = signal<string[]>([]);
  protected readonly full = computed(() => this.picked().length >= LIMIT);
  protected readonly total = computed(() =>
    this.picked().reduce((sum, id) => sum + this.rows.find((r) => r.name === id[0])!.price, 0),
  );
  protected readonly holding = signal(false);
  protected readonly ticket = signal<{ seats: string; total: string } | null>(null);
  private timer?: ReturnType<typeof setTimeout>;
  private keyed = false;

  protected isPicked(id: string): boolean {
    return this.picked().includes(id);
  }

  protected toggle(id: string): void {
    this.picked.update((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id].sort()));
  }

  protected start(): void {
    if (this.holding()) return;
    this.holding.set(true);
    this.timer = setTimeout(() => this.confirm(), HOLD_MS);
  }

  protected cancel(): void {
    clearTimeout(this.timer);
    this.holding.set(false);
  }

  protected key(event: Event): void {
    event.preventDefault();
    this.keyed = true;
    this.start();
  }

  /** Ekran okuyucunun gönderdiği tıklamada basılı tutma beklenmez. */
  protected assistive(event: MouseEvent): void {
    if (event.detail === 0 && !this.keyed) this.confirm();
    this.keyed = false;
  }

  protected reset(): void {
    this.ticket.set(null);
    this.picked.set([]);
  }

  private confirm(): void {
    this.cancel();
    this.ticket.set({ seats: this.picked().join(' '), total: this.i18n.number(this.total()) });
  }
}
