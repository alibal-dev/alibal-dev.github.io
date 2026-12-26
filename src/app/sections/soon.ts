import { Component, inject, input } from '@angular/core';
import { I18n, Text } from '../core/i18n';

/** İçeriği henüz yazılmamış yerler. İçerik hazır olunca yerine gerçek bileşen konur. */
@Component({
  selector: 'app-soon',
  template: `@if (name(); as n) {<h3>{{ t(n) }}</h3>}@if (text(); as x) {<p>{{ t(x) }}</p>}<span>{{ t('Hazırlık aşamasında') }}</span>`,
  styles: `
    :host { display: grid; align-content: start; gap: 6px; padding: 26px 28px; border: 2px dashed var(--rule); border-radius: 10px; }
    h3 { font-size: 23px; }
    p { color: var(--mute); }
    span { justify-self: start; margin-top: 8px; font-size: 15px; font-weight: 600; color: var(--mute); }
  `,
})
export class Soon {
  readonly name = input<Text>();
  readonly text = input<Text>();
  protected readonly t = inject(I18n).t;
}
