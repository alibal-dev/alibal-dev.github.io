import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n, Text } from '../core/i18n';
import { Passage } from './passage/passage';
import { Emblem } from './passage/passage.renderer';

/** Denemelerin girişi: ışık üçe bölünür, her biri bir denemenin katmanına iner. */
@Component({
  selector: 'app-lab-index',
  imports: [RouterLink, Passage],
  template: `
    <app-passage [name]="t('Teknik Denemeler')" path="/labs" fold="labs">
      <ul>
        @for (p of labs; track p.id) {
          <li>
            <span class="slot" [attr.data-emblem]="p.emblem"></span>
            <a [routerLink]="i18n.home" [fragment]="p.id"><strong>{{ t(p.name) }}</strong><span>{{ t(p.kind) }}</span></a>
          </li>
        }
      </ul>
    </app-passage>
  `,
  styles: `
    :host { display: block; }
    ul { display: grid; grid-template-columns: repeat(3, 160px); gap: 20px; margin: 0; padding: 0; list-style: none; }
    .slot { display: block; width: 150px; aspect-ratio: 6.1 / 4.9; margin-bottom: 10px; }
    a { display: grid; gap: 2px; text-decoration: none; }
    a:hover strong { text-decoration: underline; text-decoration-thickness: 2px; }
    strong { font-size: 17px; font-weight: 620; letter-spacing: -.015em; line-height: 1.3; }
    a span { color: var(--mute); font-size: 15px; }
    /* Başlığın yanına sığmayınca altına iner. */
    @media (max-width: 1200px) {
      app-passage { --head: column; --head-align: flex-start; }
      ul { grid-template-columns: repeat(3, 1fr); width: 100%; margin-top: 20px; }
      strong { font-size: 19px; }
    }
    @media (max-width: 700px) {
      ul { grid-template-columns: minmax(0, 1fr); gap: 18px; }
      li { display: grid; grid-template-columns: 104px 1fr; align-items: center; gap: 18px; }
      .slot { width: 104px; margin: 0; }
    }
  `,
})
export class LabIndex {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly labs: { id: string; name: Text; kind: Text; emblem: Emblem }[] = [
    { id: 'gateway', name: 'API Gateway', kind: 'Simülasyon', emblem: 'api' },
    { id: 'code', name: 'Listenin Arkasındaki Kod', kind: 'Kod örneği', emblem: 'db' },
    { id: 'orders', name: 'Sipariş Yönetimi', kind: 'Arayüz taslağı', emblem: 'ui' },
  ];
}
