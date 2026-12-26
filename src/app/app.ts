import { ViewportScroller } from '@angular/common';
import { afterNextRender, Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { homes, I18n, Text } from './core/i18n';
import { ActiveSection } from './core/active-section';
import { reducedMotion } from './core/browser';
import { setPageHead } from './core/page-head';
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
  protected readonly links: { id: string; label: Text; small: boolean }[] = [
    { id: 'experience', label: 'Deneyim', small: true },
    { id: 'project', label: 'Proje', small: true },
    { id: 'labs', label: 'Denemeler', small: false },
    { id: 'design', label: 'Tasarım', small: false },
    { id: 'about', label: 'Hakkımda', small: false },
    { id: 'contact', label: 'İletişim', small: false },
  ];

  /** Okunan bölümün diğer dildeki adresi. */
  protected readonly other = computed(() => {
    const home = homes[this.i18n.lang === 'tr' ? 'en' : 'tr'];
    return this.active() ? `${home}#${this.active()}` : home;
  });

  constructor() {
    setPageHead();
    inject(ViewportScroller).setOffset([0, 68]);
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
