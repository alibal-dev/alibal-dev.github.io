import { afterNextRender, Component, DestroyRef, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n } from '../core/i18n';
import { TicketDemo } from './ticket-demo';

/** Ana sayfanın dışında duran arayüz denemesi. */
@Component({
  selector: 'app-design-page',
  imports: [RouterLink, TicketDemo],
  host: { class: 'wrap' },
  template: `
    <a class="back" [routerLink]="i18n.home" fragment="labs">{{ t('Teknik denemelere dön') }}</a>
    <h1>{{ t('Tasarım Denemeleri') }}</h1>
    <p class="lead">{{ t('Küçük animasyonların bir işlemi nasıl daha anlaşılır yapabileceğini göstermeyi hedefliyorum.') }}</p>
    <app-ticket-demo />
  `,
  styles: `
    :host { display: block; padding-block: clamp(36px, 5vw, 64px) clamp(84px, 11vw, 124px); }
    .back { display: inline-block; padding: 10px 0; margin-bottom: 18px; }
    h1 { font-size: clamp(34px, 4.6vw, 54px); }
  `,
})
export class DesignPage {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      document.documentElement.dataset['section'] = 'design';
      destroy.onDestroy(() => (document.documentElement.dataset['section'] = ''));
    });
  }
}
