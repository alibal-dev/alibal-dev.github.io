import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { site } from '../content/portfolio.tr';
import { I18n, Text } from '../core/i18n';
import { Passage } from './passage/passage';
import { Emblem } from './passage/passage.renderer';

/** Projelerin girişi: ışık üçe bölünür, her biri bir projenin katmanına iner. */
@Component({
  selector: 'app-project-index',
  imports: [RouterLink, Passage],
  template: `
    <app-passage [name]="t('Öne çıkan projeler')" path="/projects" fold="project">
      <ul>
        @for (p of projects; track $index) {
          <li>
            <span class="slot" [attr.data-emblem]="p.emblem"></span>
            @if (p.id) {<a [routerLink]="i18n.home" [fragment]="p.id"><strong>{{ p.name }}</strong><span>{{ t(p.kind) }}</span></a>}
            @else {<div class="empty"><strong>{{ p.name }}</strong><span>{{ t(p.kind) }}</span></div>}
          </li>
        }
      </ul>
    </app-passage>
  `,
  styles: `
    :host { display: block; }
    ul { display: grid; grid-template-columns: repeat(3, 160px); gap: 20px; margin: 0; padding: 0; list-style: none; }
    .slot { display: block; width: 150px; aspect-ratio: 6.1 / 4.9; margin-bottom: 10px; }
    a, .empty { display: grid; gap: 2px; text-decoration: none; }
    .empty strong { color: var(--mute); }
    a:hover strong { text-decoration: underline; text-decoration-thickness: 2px; }
    strong { font-size: 17px; font-weight: 620; letter-spacing: -.015em; line-height: 1.3; }
    a span, .empty span { color: var(--mute); font-size: 15px; }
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
export class ProjectIndex {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  private readonly all: { id: string; name: string; kind: Text; emblem: Emblem }[] = [
    { id: 'platform', name: this.i18n.content.platform.title, kind: 'Kişisel proje', emblem: 'blocks' },
    { id: 'orders', name: this.t('Sipariş yönetimi'), kind: 'Planlanıyor', emblem: 'ui' },
    { id: '', name: this.t('Sıradaki proje'), kind: 'Hazırlık aşamasında', emblem: 'empty' },
  ];
  protected readonly projects = this.all.filter((p) => p.id !== 'orders' || site.showPlannedProject);
}
