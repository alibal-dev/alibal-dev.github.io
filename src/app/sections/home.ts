import { afterNextRender, Component, DestroyRef, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { site } from '../content/portfolio.tr';
import { ActiveSection } from '../core/active-section';
import { LayerId, LayerStore } from '../core/layer-store';
import { Reveal } from '../core/reveal';
import { CodeLayers } from './code-layers';
import { GatewayDemo } from './gateway-demo';
import { Hero } from './hero';
import { OrderDemo } from './order-demo';
import { Platform } from './platform/platform';
import { About, Contact, Experience } from './profile';

@Component({
  selector: 'app-home',
  imports: [Hero, Experience, Platform, OrderDemo, CodeLayers, GatewayDemo, About, Contact, Reveal, RouterLink],
  template: `
    <app-hero (layerPicked)="showLayer($event)" />
    <section id="experience" class="wrap section"><app-experience /></section>
    <section id="project" class="wrap section">
      <app-platform />
      @if (site.showPlannedProject) {<app-order-demo class="next" />}
      <app-code-layers id="code" />
    </section>
    <section id="gateway" class="wrap section"><app-gateway-demo /></section>
    <section id="about" class="wrap section">
      <app-about />
      <p class="design" appReveal>Tasarım ve animasyon üzerine yaptığım denemeleri ayrı bir sayfada topladım. <a routerLink="/tasarim">Denemelere bak</a></p>
    </section>
    <app-contact id="contact" />
  `,
  styles: `
    :host { display: block; }
    .next { display: block; margin-top: clamp(84px, 11vw, 124px); }
    #code { margin-top: clamp(64px, 8vw, 92px); scroll-margin-top: 16px; }
    .design { margin-top: 40px; padding-top: 24px; border-top: 1px solid var(--rule); }
  `,
})
export class Home {
  private readonly layers = inject(LayerStore);
  protected readonly site = site;

  constructor() {
    const active = inject(ActiveSection);
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') return;
      const io = new IntersectionObserver(
        (entries) =>
          entries.forEach((e) => {
            if (e.isIntersecting) active.id.set(e.target.id);
            else if (active.id() === e.target.id) active.id.set('');
          }),
        { rootMargin: '-45% 0px -50% 0px' },
      );
      ['experience', 'project', 'gateway', 'about', 'contact'].forEach((id) => io.observe(document.getElementById(id)!));
      destroy.onDestroy(() => {
        io.disconnect();
        active.id.set('');
      });
    });
  }

  protected showLayer(layer: LayerId): void {
    this.layers.selected.set(layer);
    document.getElementById('code')?.scrollIntoView();
  }
}
