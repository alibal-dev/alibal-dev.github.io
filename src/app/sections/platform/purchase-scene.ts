import { afterNextRender, Component, computed, DestroyRef, ElementRef, inject, output, signal } from '@angular/core';
import { I18n, Text } from '../../core/i18n';
import { onceVisible, reducedMotion } from '../../core/browser';
import { bestQuote, Quote, receive, Stock, withdraw } from './rules';

const STAGES: Text[] = ['Stok', 'Uyarı', 'Talep', 'Onay', 'Teklif', 'Sipariş', 'Teslim'];
const PAUSE = [900, 1900, 1700, 1700, 4200, 2000];
const ORDER = 160;
const START: Stock = { level: 74, limit: 50, alert: false };

@Component({
  selector: 'app-purchase-scene',
  template: `
    <div class="stock">
      <p><strong>{{ t('Enjektör 5 cc') }}</strong><b [class.low]="stock().level < stock().limit">{{ t('{n} adet', { n: stock().level }) }}</b></p>
      <div class="level"><i [class.low]="stock().level < stock().limit" [style.--v]="stock().level / 220"></i><s [style.--v]="stock().limit / 220"></s></div>
    </div>
    <ol class="path" [style.--at]="stage()">
      @for (name of stages; track name) {<li [class.past]="$index <= stage()" [class.now]="$index === stage()">{{ t(name) }}</li>}
      <i aria-hidden="true"></i>
    </ol>
    <div class="view" role="status">
      @switch (stage()) {
        @case (0) {<div animate.enter="in"><p>{{ t('Stok eşiğin üzerinde. Depodan 36 adet çıkınca süreç başlar.') }}</p></div>}
        @case (1) {<div class="card alert" animate.enter="ring"><strong>{{ t('Kritik stok') }}</strong><p>{{ t('{n} adet kaldı, eşik {limit}.', { n: stock().level, limit: stock().limit }) }}</p></div>}
        @case (2) {<div class="card" animate.enter="in"><strong>{{ t('Dış talep oluşturuldu') }}</strong><p>{{ t('{n} adet enjektör isteniyor.', { n: order }) }}</p></div>}
        @case (3) {<div class="card" animate.enter="in"><strong>{{ t('Satın alma onayladı') }}</strong><p>{{ t('Kalem teklif toplamaya hazır.') }}</p><em animate.enter="stamp">{{ t('Onaylandı') }}</em></div>}
        @case (4) {
          <div animate.enter="in">
            <label class="urgent"><input type="checkbox" [checked]="urgent()" (change)="setUrgent()" />{{ t('Acil, hızlı gelen öne çıksın') }}</label>
            <div class="quotes">
              @for (q of quotes; track q.supplier) {
                <button type="button" [class.best]="q === best()" [style.--i]="$index" (click)="choose(q)"><strong>{{ q.supplier }}</strong><span>{{ price(q) }}</span><span>{{ days(q) }}</span></button>
              }
            </div>
          </div>
        }
        @case (5) {<div class="card" animate.enter="in"><strong>{{ t('{name} siparişi yolda', { name: picked().supplier }) }}</strong><p>{{ t('{n} adet, {days} içinde.', { n: order, days: days(picked()) }) }}</p><div class="road" aria-hidden="true"><i></i></div></div>}
        @case (6) {<div class="card" animate.enter="in"><strong>{{ t('Teslim alındı') }}</strong><p>{{ t('Stok {n} adede çıktı, uyarı kapandı.', { n: stock().level }) }}</p></div>}
      }
    </div>
    <div class="acts">
      @if (stage() === 6) {<button class="btn" type="button" (click)="replay()">{{ t('Baştan oynat') }}</button>}
      @else {<button class="btn" type="button" (click)="next()">{{ stage() === 0 ? t('36 adet çıkış yap') : stage() === 4 ? t('Önerileni seç') : t('Sonraki adım') }}</button>}
    </div>
  `,
  styleUrls: ['./scene.css', './purchase-scene.css'],
})
export class PurchaseScene {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  readonly marks = output<string[]>();
  protected readonly stages = STAGES;
  protected readonly order = ORDER;
  protected readonly quotes: Quote[] = [
    { supplier: this.t('Tedarikçi A'), price: 4.1, days: 3 },
    { supplier: this.t('Tedarikçi B'), price: 3.85, days: 7 },
    { supplier: this.t('Tedarikçi C'), price: 4.4, days: 1 },
  ];
  protected readonly stage = signal(0);
  protected readonly stock = signal(START);
  protected readonly urgent = signal(false);
  protected readonly best = computed(() => bestQuote(this.quotes, this.urgent()));
  protected readonly picked = signal(this.quotes[0]);
  private timer = 0;

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      if (!reducedMotion()) destroy.onDestroy(onceVisible(host, () => this.plan(), 0.5));
    });
    destroy.onDestroy(() => clearTimeout(this.timer));
  }

  protected price(quote: Quote): string {
    return `${this.i18n.number(quote.price, 2)} ₺`;
  }

  protected days({ days }: Quote): string {
    return days === 1 ? this.t('1 gün') : this.t('{n} gün', { n: days });
  }

  protected next(): void {
    this.go(this.stage() + 1);
  }

  protected choose(quote: Quote): void {
    this.go(5, quote);
  }

  protected setUrgent(): void {
    clearTimeout(this.timer);
    this.urgent.update((on) => !on);
    this.marks.emit(['const score', 'reduce(']);
  }

  protected replay(): void {
    this.stock.set(START);
    this.stage.set(0);
    this.marks.emit([]);
    this.plan();
  }

  private go(stage: number, quote = this.best()): void {
    if (stage === 1) {
      this.stock.update((s) => withdraw(s, 36));
      this.marks.emit(['const level', 'const wasSafe', 'wasSafe &&']);
    } else if (stage === 4) this.marks.emit(['const score', 'reduce(']);
    else if (stage === 5) this.picked.set(quote);
    else if (stage === 6) {
      this.stock.update((s) => receive(s, ORDER));
      this.marks.emit(['stock.level + amount']);
    }
    this.stage.set(stage);
    this.plan();
  }

  private plan(): void {
    clearTimeout(this.timer);
    if (reducedMotion() || this.stage() >= PAUSE.length) return;
    this.timer = window.setTimeout(() => this.next(), PAUSE[this.stage()]);
  }
}
