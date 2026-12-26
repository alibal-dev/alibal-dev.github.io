import { Component } from '@angular/core';
import { DesignLab } from './design-lab';
import { InfoNote } from './info-note';
import { TicketDemo } from './ticket-demo';

@Component({
  selector: 'app-design-page',
  imports: [InfoNote, DesignLab, TicketDemo],
  template: `
    <div class="wrap page">
      <h1>Tasarım denemeleri</h1>
      <p class="lead">Düzen, tipografi ve animasyon üzerine iki küçük çalışma. İkisi de aynı kurgusal konseri kullanıyor.</p>
      <app-info-note label="Bu tasarımlarda ne hedefleniyor?">
        <p>İlk çalışmada aynı içeriğin yalnızca CSS ile ne kadar farklı görünebileceğini, ikincisinde küçük animasyonların bir işlemi nasıl daha anlaşılır yapabileceğini göstermeyi hedefliyorum.</p>
        <p><strong>Not:</strong> Bunlar geçici örnekler. İleride kaldırılacak, yerlerine gerçek projelerden arayüz çalışmaları gelecek.</p>
      </app-info-note>
      <section class="section"><app-design-lab /><app-ticket-demo /></section>
    </div>
  `,
  styles: `
    .page { padding-block: clamp(48px, 7vw, 84px) clamp(84px, 11vw, 124px); }
    h1 { font-size: clamp(40px, 6.4vw, 76px); }
    .section { padding-top: clamp(48px, 6vw, 72px); }
  `,
})
export class DesignPage {}
