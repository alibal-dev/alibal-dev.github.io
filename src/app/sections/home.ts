import { afterNextRender, Component, DestroyRef, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import * as casesEn from '../content/cases.en';
import * as casesTr from '../content/cases.tr';
import { I18n, pages } from '../core/i18n';
import { ActiveSection } from '../core/active-section';
import { Reveal } from '../core/reveal';
import { CaseStudies } from './case-studies';
import { CodeLayers } from './code-layers';
import { Fold } from './fold';
import { GatewayDemo } from './gateway-demo';
import { Hero } from './hero';
import { LabIndex } from './lab-index';
import { OrderDemo } from './order-demo';
import { Passage } from './passage/passage';
import { Platform } from './platform/platform';
import { About, Contact, Experience } from './profile';

@Component({
  selector: 'app-home',
  imports: [RouterLink, Hero, Fold, Experience, Passage, CaseStudies, Platform, LabIndex, OrderDemo, CodeLayers, GatewayDemo, About, Contact, Reveal],
  template: `
    <app-hero />
    <section id="experience" class="wrap section"><app-experience /></section>
    <section id="about" class="wrap section"><app-about /></section>
    <section id="project" class="wrap section">
      <app-passage [name]="t('Öne Çıkan Projeler')" path="/projects" emblem="blocks" fold="project" />
      <app-fold name="project"><app-platform id="platform" class="next near" /></app-fold>
    </section>
    <section id="labs" class="wrap section">
      <app-lab-index />
      <app-fold name="labs">
      <app-gateway-demo id="gateway" class="next" />
      <app-code-layers id="code" class="next" />
      <app-order-demo id="orders" class="next" />
      <p class="more" appReveal><a [routerLink]="design">{{ t('Tasarım denemesi: koltuk seçimi ve bilet') }}</a></p>
      </app-fold>
    </section>
    <section id="cases" class="wrap section">
      <app-passage [name]="t('Çözdüğüm Problemler')" path="/case-studies" emblem="stack" fold="cases" />
      <p class="lead" appReveal>{{ casesIntro }}</p>
      <app-fold name="cases"><app-case-studies /></app-fold>
    </section>
    <app-contact id="contact" />
  `,
  styles: `
    :host { display: block; }
    .next { display: block; margin-top: clamp(84px, 11vw, 124px); }
    .near { margin-top: 44px; }
    .more { margin-top: 64px; font-size: 19px; font-weight: 580; }
  `,
})
export class Home {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly casesIntro = (this.i18n.lang === 'en' ? casesEn : casesTr).casesIntro;
  protected readonly design = pages.design[this.i18n.lang];

  constructor() {
    const active = inject(ActiveSection);
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') return;
      // Sayfanın tonu okunan bölüme göre değişir, renkler styles.css içinde.
      const show = (id: string) => {
        active.id.set(id);
        document.documentElement.dataset['section'] = id;
      };
      let reading = '';
      let end = false;
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) reading = e.target.id;
            else if (reading === e.target.id) reading = '';
          });
          show(end ? 'contact' : reading);
        },
        { rootMargin: '-45% 0px -50% 0px' },
      );
      ['experience', 'about', 'project', 'labs', 'cases', 'contact'].forEach((id) => io.observe(document.getElementById(id)!));
      // İletişim kısa olduğu için ekranın ortasına çıkmayabilir, tamamı görününce seçilir.
      const last = new IntersectionObserver(
        ([e]) => {
          end = e.intersectionRatio > 0.98;
          show(end ? 'contact' : reading);
        },
        { threshold: [0.97, 0.99, 1] },
      );
      last.observe(document.getElementById('contact')!);
      destroy.onDestroy(() => {
        io.disconnect();
        last.disconnect();
        show('');
      });
    });
  }
}
