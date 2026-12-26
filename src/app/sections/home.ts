import { afterNextRender, Component, DestroyRef, inject, Injector } from '@angular/core';
import { I18n } from '../core/i18n';
import { site } from '../content/portfolio.tr';
import { ActiveSection } from '../core/active-section';
import { FoldStore } from '../core/fold-store';
import { LayerId, LayerStore } from '../core/layer-store';
import { Reveal } from '../core/reveal';
import { CodeLayers } from './code-layers';
import { Fold } from './fold';
import { GatewayDemo } from './gateway-demo';
import { DesignSection } from './design-section';
import { Hero } from './hero';
import { OrderDemo } from './order-demo';
import { Passage } from './passage/passage';
import { Platform } from './platform/platform';
import { ProjectIndex } from './project-index';
import { About, Contact, Experience } from './profile';
import { Soon } from './soon';

@Component({
  selector: 'app-home',
  imports: [Hero, Fold, Experience, Passage, ProjectIndex, Platform, OrderDemo, CodeLayers, GatewayDemo, About, Contact, Reveal, DesignSection, Soon],
  template: `
    <app-hero (layerPicked)="showLayer($event)" />
    <section id="experience" class="wrap section"><app-experience /></section>
    <section id="project" class="wrap section">
      <app-project-index />
      <app-fold name="project">
      <app-platform id="platform" class="next" />
      @if (site.showPlannedProject) {<app-order-demo id="orders" class="next" />}
      </app-fold>
    </section>
    <section id="labs" class="wrap section">
      <app-passage [name]="t('Teknik denemeler')" path="/labs" emblem="db" fold="labs" />
      <p class="lead" appReveal>{{ t('Backend ve veritabanı tarafındaki konuları deneyerek anlatan küçük örnekler.') }}</p>
      <app-fold name="labs">
      <app-gateway-demo id="gateway" class="next" />
      <app-code-layers id="code" class="next" />
      <div class="pair">
        <app-soon name="SQL" text="Sorgu ve indeks denemesi" />
        <app-soon name="SignalR" text="Canlı bağlantı denemesi" />
      </div>
      </app-fold>
    </section>
    <section id="cases" class="wrap section">
      <app-passage [name]="t('Çözdüğüm problemler')" path="/case-studies" emblem="stack" fold="cases" />
      <p class="lead" appReveal>{{ t('Yazılım geliştirirken karşılaştığım sorunlar: sorun neydi, nasıl çözdüm, ne değişti?') }}</p>
      <app-fold name="cases"><app-soon class="case" /></app-fold>
    </section>
    <section id="design" class="wrap section"><app-design-section /></section>
    <section id="about" class="wrap section"><app-about /></section>
    <app-contact id="contact" />
  `,
  styles: `
    :host { display: block; }
    .next { display: block; margin-top: clamp(84px, 11vw, 124px); }
    .pair { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 64px; }
    .case { margin-top: 36px; }
    @media (max-width: 700px) { .pair { grid-template-columns: minmax(0, 1fr); } }
  `,
})
export class Home {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  private readonly layers = inject(LayerStore);
  private readonly folds = inject(FoldStore);
  private readonly injector = inject(Injector);
  protected readonly site = site;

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
      const io = new IntersectionObserver(
        (entries) =>
          entries.forEach((e) => {
            if (e.isIntersecting) show(e.target.id);
            else if (active.id() === e.target.id) show('');
          }),
        { rootMargin: '-45% 0px -50% 0px' },
      );
      ['experience', 'project', 'labs', 'cases', 'design', 'about', 'contact'].forEach((id) => io.observe(document.getElementById(id)!));
      destroy.onDestroy(() => {
        io.disconnect();
        show('');
      });
    });
  }

  protected showLayer(layer: LayerId): void {
    this.layers.selected.set(layer);
    this.folds.open('labs');
    // Bölüm katlıysa önce açılmış hâlinin çizilmesini bekler.
    afterNextRender(() => document.getElementById('code')?.scrollIntoView(), { injector: this.injector });
  }
}
