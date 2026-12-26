import { afterNextRender, Component, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n } from '../core/i18n';
import { site } from '../content/portfolio.tr';
import { reducedMotion, wait } from '../core/browser';
import { CvMenu } from './cv-menu';
import { INTRO, IntroRenderer } from './intro.renderer';
import { StackSceneRenderer } from './stack-scene.renderer';

@Component({
  selector: 'app-hero',
  imports: [RouterLink, CvMenu],
  host: { class: 'navy' },
  template: `
    <div class="wrap grid">
      <div>
        <h1 aria-label="Ali Bal">
          @for (letter of letters; track $index) {<span aria-hidden="true" [style.--i]="$index" [class.gap]="letter === 'B'">{{ letter }}</span>}
        </h1>
        <p class="role">{{ t('Full-stack yazılım geliştirici') }}</p>
        <p class="txt">{{ t('C# ve ASP.NET Core ile backend, Angular ve TypeScript ile kullanıcı arayüzleri geliştiriyorum.') }}</p>
        <div class="links acts">
          <app-cv-menu class="start" />
          <a [routerLink]="i18n.home" fragment="experience">{{ t('Deneyimim') }}</a>
          <a [href]="site.github">GitHub</a>
          <a [href]="site.linkedin">LinkedIn</a>
        </div>
      </div>
      <div>
        <button class="stage" type="button" [attr.aria-label]="t(running() ? 'Animasyonu durdur' : 'Animasyonu başlat')" aria-describedby="scene-about" (pointermove)="move($event)" (pointerleave)="leave()" (click)="toggle()">
          <canvas #scene></canvas>
          @for (n of flashes(); track n) {<svg class="flash" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="running() ? 'M8 5v14l11-7z' : 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z'" /></svg>}
        </button>
        <p id="scene-about" class="sr">{{ t('Bir istek Angular arayüzünden .NET API’ye, oradan SQL Server’a gider ve yanıt ekrana döner.') }}</p>
      </div>
    </div>
    <canvas #intro class="intro" aria-hidden="true" [hidden]="!opening()"></canvas>
  `,
  styles: `
    :host { display: grid; align-items: center; position: relative; min-height: min(100svh - 68px, 860px); }
    canvas.intro { position: absolute; inset: 0; width: 100%; height: 100%; aspect-ratio: auto; margin: 0; pointer-events: none; }
    canvas.intro[hidden] { display: none; }
    .grid { display: grid; grid-template-columns: 5fr 7fr; gap: 24px; align-items: center; padding-block: 48px 72px; }
    h1 { font-size: clamp(68px, 9vw, 116px); line-height: .95; letter-spacing: -.055em; margin-left: -.04em; white-space: nowrap; }
    h1 span { display: inline-block; transition: translate .35s var(--ease), color .35s; }
    h1 .gap { margin-left: .2em; }
    h1 span:hover { translate: 0 -.09em; color: #ae9cff; }
    h1 span:nth-child(3n + 1):hover { color: #ff7a9c; }
    h1 span:nth-child(3n):hover { color: #6cc3f5; }
    .role { font-size: clamp(23px, 2.5vw, 30px); font-weight: 600; letter-spacing: -.02em; line-height: 1.25; margin: 22px 0 14px; text-wrap: balance; }
    .txt { color: #c3d0dd; max-width: 44ch; }
    .acts { position: relative; z-index: 2; margin-top: 26px; }
    .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    .stage { position: relative; display: block; width: 100%; padding: 0; border: 0; border-radius: 12px; background: none; cursor: pointer; -webkit-tap-highlight-color: transparent; }
    .flash { position: absolute; inset: 0; width: 76px; height: 76px; margin: auto; padding: 18px; border-radius: 50%; background: #0b1624b8; fill: #fff; opacity: 0; pointer-events: none; animation: flash .7s var(--ease); }
    @keyframes flash { from { opacity: 0; scale: .7; } 25%, 55% { opacity: 1; scale: 1; } to { opacity: 0; scale: 1.25; } }
    canvas { display: block; width: 100%; aspect-ratio: 900 / 455; }
    :host-context(.js) h1 span { animation: letter .8s cubic-bezier(.2, 1.3, .4, 1) both; animation-delay: calc(var(--i) * 65ms); }
    :host-context(.js) :is(.role, .txt, .acts) { animation: up .6s var(--ease) .35s both; }
    /* Açılış oynarken içerik bekler; sınıfı index.html ekler. */
    :host-context(.intro) .grid { pointer-events: none; }
    :host-context(.intro) :is(h1 span, .role, .txt, .acts) { animation: none; opacity: 0; }
    :host-context(.intro-end) h1 span { animation: show .3s linear .85s both; }
    :host-context(.intro-end) .role { animation-delay: 0s; }
    :host-context(.intro-end) .txt { animation-delay: .1s; }
    :host-context(.intro-end) .acts { animation-delay: .2s; }
    @keyframes show { from { opacity: 0; } }
    @keyframes letter { from { opacity: 0; transform: translateY(.7em) rotate(12deg); } }
    @keyframes up { from { opacity: 0; transform: translateY(20px); } }
    @media (max-width: 900px) {
      .grid { grid-template-columns: minmax(0, 1fr); padding-block: 36px 48px; }
      .stage { width: calc(100% + 28px); margin-left: -14px; }
    }
    /* Tek satıra sığmayan genişliklerde dört bağlantı 2 x 2 eşit kutu */
    @media (max-width: 600px), (min-width: 901px) and (max-width: 1160px) {
      .acts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
      .acts > a { display: grid; place-items: center; min-height: 46px; border: 1px solid #7f93a8; border-radius: 6px; font-size: 16px; font-weight: 580; text-decoration: none; }
    }
  `,
})
export class Hero {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly site = site;
  protected readonly letters = [...'AliBal'];
  protected readonly running = signal(true);
  /** Her tıklamada değişir ki durdur/başlat işareti yeniden görünsün. */
  protected readonly flashes = signal<number[]>([]);
  private skippedAt = -Infinity;

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('scene');
  private readonly introCanvas = viewChild.required<ElementRef<HTMLCanvasElement>>('intro');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly opening = signal(false);
  private scene?: StackSceneRenderer;
  private intro?: IntroRenderer;
  private introTime = 0;
  private stopIntro?: () => void;
  private visible = true;
  private frame = 0;
  private last = 0;

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const el = this.canvas().nativeElement;
      if (typeof ResizeObserver === 'undefined' || !el.getContext('2d')) return this.showContent();
      const scene = (this.scene = new StackSceneRenderer(el, this.t('20 kayıt')));
      if (reducedMotion()) {
        this.running.set(false);
        scene.settle();
      }
      if (document.documentElement.classList.contains('intro')) this.open(scene);
      let width = el.clientWidth;
      const size = new ResizeObserver(() => {
        if (el.clientWidth !== width) this.stopIntro?.();
        width = el.clientWidth;
        scene.resize();
      });
      size.observe(el);
      const seen = new IntersectionObserver(([entry]) => {
        this.visible = entry.isIntersecting;
        this.play();
      });
      seen.observe(el);
      document.fonts.ready.then(() => scene.draw());
      destroy.onDestroy(() => {
        this.stopIntro?.();
        document.documentElement.classList.remove('intro-end');
        size.disconnect();
        seen.disconnect();
        cancelAnimationFrame(this.frame);
      });
    });
  }

  protected toggle(): void {
    // Açılışı geçen dokunuş sahneyi ayrıca durdurmaz.
    if (performance.now() - this.skippedAt < 500) return;
    this.flashes.update(([n = 0]) => [n + 1]);
    this.running.update((on) => !on);
    this.play();
  }

  protected move(event: PointerEvent): void {
    this.scene?.point(event.offsetX, event.offsetY);
  }

  protected leave(): void {
    this.scene?.leave();
  }

  /** Yazı tipleri hazır olunca açılışı başlatır. Tıklama, tuş ve kaydırma açılışı geçer. */
  private async open(scene: StackSceneRenderer): Promise<void> {
    const root = document.documentElement;
    root.dataset['intro'] = 'on';
    const events = ['pointerdown', 'keydown', 'wheel', 'touchmove'];
    // Kareler çok yavaş gelse bile içerik en geç bu sürede görünür.
    const limit = setTimeout(() => stop(), 10000);
    const stop = () => {
      clearTimeout(limit);
      this.stopIntro = undefined;
      events.forEach((name) => removeEventListener(name, skip));
      this.intro = undefined;
      this.opening.set(false);
      this.showContent();
      scene.finish();
      this.play();
    };
    this.stopIntro = stop;
    const skip = () => {
      this.skippedAt = performance.now();
      stop();
    };
    events.forEach((name) => addEventListener(name, skip, { passive: true }));
    try {
      sessionStorage.setItem('intro', '1');
    } catch {}
    this.opening.set(true);
    scene.schedule(INTRO.hits, INTRO.end);
    await Promise.race([document.fonts.ready, wait(1200)]);
    if (this.stopIntro !== stop) return;

    scene.resize();
    const base = this.host.getBoundingClientRect();
    const own = this.canvas().nativeElement.getBoundingClientRect();
    const place = (layer: number, z: number) => {
      const p = scene.anchor(layer, z);
      return { x: p.x + own.left - base.left, y: p.y + own.top - base.top };
    };
    this.intro = new IntroRenderer(this.introCanvas().nativeElement, {
      host: this.host,
      letters: [...this.host.querySelectorAll<HTMLElement>('h1 span')],
      hits: [0, 1, 2].map((i) => place(i, 0.32)),
      source: place(2, 2.8),
      screen: place(0, 4),
    });
    this.introTime = 0;
    this.play();
  }

  private showContent(): void {
    document.documentElement.classList.remove('intro');
  }

  private advanceIntro(dt: number): void {
    this.introTime += dt;
    this.intro!.draw(this.introTime);
    const root = document.documentElement.classList;
    if (this.introTime >= INTRO.reveal && root.contains('intro')) root.replace('intro', 'intro-end');
    if (this.introTime >= INTRO.end) this.stopIntro?.();
  }

  private play(): void {
    if (this.frame || !this.running() || !this.scene) return;
    // Açılış hazırlanırken sahne bekler.
    if (this.stopIntro ? !this.intro : !this.visible) return;
    this.last = performance.now();
    const step = (now: number) => {
      // Açılış yavaş cihazda uzamasın diye gerçek zamana daha yakın ilerler.
      const dt = Math.min(this.intro ? 0.2 : 0.05, (now - this.last) / 1000);
      this.scene!.separate(scrollY / (innerHeight * 0.6));
      this.scene!.tick(dt);
      this.scene!.draw();
      this.last = now;
      if (this.intro) this.advanceIntro(dt);
      this.frame = this.running() && (this.visible || this.intro) ? requestAnimationFrame(step) : 0;
    };
    this.frame = requestAnimationFrame(step);
  }
}
