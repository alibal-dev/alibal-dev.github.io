import { Component, computed, inject, input } from '@angular/core';
import { I18n } from '../core/i18n';

/** Rakamları sayaç gibi döndürür. Ekran okuyucu tek bir sayı duyar. */
@Component({
  selector: 'app-rolling-number',
  template: `<span class="sr">{{ text() }}</span><span aria-hidden="true" class="reel">@for (c of cells(); track c.key) {@if (c.digit !== null) {<span class="slot"><span class="strip" [style.--d]="c.digit">@for (n of digits; track n) {<b>{{ n }}</b>}</span></span>} @else {<b>{{ c.char }}</b>}}</span>`,
  styles: `
    .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    .reel { display: inline-flex; line-height: 1.2; font-variant-numeric: tabular-nums; }
    .slot { height: 1.2em; overflow: hidden; }
    .strip { display: block; transform: translateY(calc(var(--d) * -1.2em)); transition: transform .6s cubic-bezier(.3, 1.3, .5, 1); }
    b { display: block; height: 1.2em; font-weight: inherit; }
  `,
})
export class RollingNumber {
  private readonly i18n = inject(I18n);
  readonly value = input.required<number>();
  protected readonly digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  protected readonly text = computed(() => this.i18n.number(this.value()));
  /** Anahtarlar sağdan sayılır, böylece basamak eklenince birler yerinde kalır. */
  protected readonly cells = computed(() =>
    [...this.text()].map((char, i, all) => ({ key: all.length - i, char, digit: /\d/.test(char) ? +char : null })),
  );
}
