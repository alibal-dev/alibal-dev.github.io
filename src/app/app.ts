import { PlatformLocation, ViewportScroller } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { afterNextRender, afterRenderEffect, Component, computed, ElementRef, inject, signal, viewChild } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { I18n, PageId, pageOf, pages, Text } from './core/i18n';
import { ActiveSection } from './core/active-section';
import { reducedMotion } from './core/browser';
import { PageHead } from './core/page-head';
import { CvMenu } from './sections/cv-menu';
import { Rail } from './sections/rail';

@Component({
  selector: 'app-root',
  imports: [CvMenu, Rail, RouterOutlet, RouterLink],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly active = inject(ActiveSection).id;
  protected readonly dark = signal(false);
  protected readonly links: { id: string; label: Text }[] = [
    { id: 'experience', label: 'Deneyim' },
    { id: 'about', label: 'Hakkımda' },
    { id: 'project', label: 'Projeler' },
    { id: 'labs', label: 'Denemeler' },
    { id: 'cases', label: 'Problemler' },
    { id: 'contact', label: 'İletişim' },
  ];
  private readonly nav = viewChild.required<ElementRef<HTMLElement>>('nav');
  private readonly page = signal<PageId>(pageOf(inject(PlatformLocation).pathname));

  /** Okunan bölümün diğer dildeki adresi. */
  protected readonly other = computed(() => {
    const path = pages[this.page()][this.i18n.lang === 'tr' ? 'en' : 'tr'];
    return this.active() ? `${path}#${this.active()}` : path;
  });

  constructor() {
    const head = inject(PageHead);
    head.update(this.page());
    inject(Router).events.pipe(takeUntilDestroyed()).subscribe((e) => {
      if (!(e instanceof NavigationEnd)) return;
      this.page.set(pageOf(e.urlAfterRedirects));
      head.update(this.page());
    });
    inject(ViewportScroller).setOffset(() => [0, this.nav().nativeElement.closest('header')!.offsetHeight]);
    // Dar ekranda kayan menü, okunan bölümün bağlantısını ortaya getirir.
    afterRenderEffect(() => {
      this.active();
      const nav = this.nav().nativeElement;
      if (nav.scrollWidth <= nav.clientWidth) return;
      const link = nav.querySelector<HTMLElement>('.on');
      const left = link ? link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2 : 0;
      nav.scrollTo({ left, behavior: reducedMotion() ? 'instant' : 'smooth' });
    });
    afterNextRender(() => this.dark.set(document.documentElement.dataset['theme'] === 'dark'));
  }

  /** Yeni tema, düğmeden dışarı doğru daire şeklinde açılır. */
  protected toggleTheme(button: HTMLElement): void {
    const root = document.documentElement;
    const swap = () => {
      this.dark.update((on) => !on);
      root.dataset['theme'] = this.dark() ? 'dark' : 'light';
      try {
        localStorage.setItem('theme', root.dataset['theme']);
      } catch {
        // Depolama kapalıysa seçim yalnızca bu ziyaret için geçerli olur.
      }
    };
    if (!document.startViewTransition || reducedMotion()) return swap();
    const { x, y, width, height } = button.getBoundingClientRect();
    const [cx, cy] = [x + width / 2, y + height / 2];
    root.classList.add('theming');
    const transition = document.startViewTransition(swap);
    transition.ready
      .then(() =>
        root.animate(
          { clipPath: [`circle(0 at ${cx}px ${cy}px)`, `circle(${Math.hypot(Math.max(cx, innerWidth - cx), innerHeight)}px at ${cx}px ${cy}px)`] },
          { duration: 600, easing: 'cubic-bezier(.4, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' },
        ),
      )
      .catch(() => undefined);
    transition.finished.catch(() => undefined).finally(() => root.classList.remove('theming'));
  }
}
