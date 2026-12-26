import { Component, inject } from '@angular/core';
import { I18n } from '../core/i18n';
import { Reveal } from '../core/reveal';
import { Fold } from './fold';
import { InfoNote } from './info-note';
import { Passage } from './passage/passage';
import { TicketDemo } from './ticket-demo';

@Component({
  selector: 'app-design-section',
  imports: [Reveal, Fold, Passage, InfoNote, TicketDemo],
  template: `
    <app-passage [name]="t('Tasarım denemeleri')" path="/design" emblem="ui" fold="design" />
    <p class="lead" appReveal>{{ t('Arayüz ve animasyon üzerine küçük bir çalışma.') }}</p>
    <app-fold name="design">
    <app-info-note [label]="t('Bu tasarımda ne hedefleniyor?')">
      <p>{{ t('Küçük animasyonların bir işlemi nasıl daha anlaşılır yapabileceğini göstermeyi hedefliyorum.') }}</p>
      <p><strong>{{ t('Not:') }}</strong> {{ t('Bu geçici bir örnek. İleride kaldırılacak, yerine gerçek projelerden arayüz çalışmaları gelecek.') }}</p>
    </app-info-note>
    <app-ticket-demo />
    </app-fold>
  `,
  styles: `:host { display: block; }`,
})
export class DesignSection {
  protected readonly t = inject(I18n).t;
}
