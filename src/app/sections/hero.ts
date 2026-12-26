import { afterNextRender, Component, DestroyRef, ElementRef, inject, output, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { site } from '../content/portfolio.tr';
import { reducedMotion } from '../core/browser';
import { LayerId } from '../core/layer-store';
import { StackSceneRenderer } from './stack-scene.renderer';

@Component({
  selector: 'app-hero',
  imports: [RouterLink],
  host: { class: 'navy' },
  template: `
    <div class="wrap grid">
      <div>
        <h1 aria-label="Ali Bal">
          @for (letter of letters; track $index) {<span aria-hidden="true" [style.--i]="$index" [class.gap]="letter === 'B'">{{ letter }}</span>}
        </h1>
        <p class="role">Full-stack yazılım geliştirici</p>
        <p class="txt">C# ve ASP.NET Core ile backend, Angular ve TypeScript ile kullanıcı arayüzleri geliştiriyorum.</p>
        <div class="links acts">
          @if (site.cv; as cv) {
            <a class="btn" [href]="cv" download>CV’mi indir (PDF)</a>
          } @else {
            <a class="btn" routerLink="/" fragment="experience">Deneyimime bak</a>
          }
          <a [href]="site.github">GitHub</a>
          <a [href]="site.linkedin">LinkedIn</a>
        </div>
      </div>
      <div>
        <canvas #scene role="img" [class.hot]="hot()" (pointermove)="move($event)" (pointerleave)="leave()" (click)="pick($event)"
          aria-label="Bir istek Angular arayüzünden .NET API’ye, oradan SQL Server’a gider ve yanıt ekrana döner."></canvas>
        <div class="ctl">
          <span class="sm">Bir katmana tıklayınca kodu açılır.</span>
          <button class="btn line" type="button" (click)="send()">İstek gönder</button>
          <button class="btn line" type="button" (click)="toggle()">{{ running() ? 'Duraklat' : 'Oynat' }}</button>
        </div>
      </div>
    </div>
  `,
  styles: `
    :host { display: block; }
    .grid { display: grid; grid-template-columns: 5fr 7fr; gap: 24px; align-items: center; padding-block: 48px 72px; }
    h1 { font-size: clamp(68px, 9vw, 116px); line-height: .95; letter-spacing: -.055em; margin-left: -.04em; white-space: nowrap; }
    h1 span { display: inline-block; transition: translate .35s var(--ease), color .35s; }
    h1 .gap { margin-left: .2em; }
    h1 span:hover { translate: 0 -.09em; color: #ae9cff; }
    h1 span:nth-child(3n + 1):hover { color: #ff7a9c; }
    h1 span:nth-child(3n):hover { color: #6cc3f5; }
    .role { font-size: clamp(23px, 2.5vw, 30px); font-weight: 600; letter-spacing: -.02em; line-height: 1.25; margin: 22px 0 14px; text-wrap: balance; }
    .txt { color: #c3d0dd; max-width: 44ch; }
    .acts { margin-top: 26px; }
    canvas { display: block; width: 100%; aspect-ratio: 900 / 455; }
    canvas.hot { cursor: pointer; }
    .ctl { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 10px; margin-top: 8px; color: #c3d0dd; }
    .ctl span { margin-right: auto; }
    .ctl .btn { font-size: 15px; }
    :host-context(.js) h1 span { animation: letter .8s cubic-bezier(.2, 1.3, .4, 1) both; animation-delay: calc(var(--i) * 65ms); }
    :host-context(.js) :is(.role, .txt, .acts) { animation: up .6s var(--ease) .35s both; }
    @keyframes letter { from { opacity: 0; transform: translateY(.7em) rotate(12deg); } }
    @keyframes up { from { opacity: 0; transform: translateY(20px); } }
    @media (max-width: 900px) {
      .grid { grid-template-columns: minmax(0, 1fr); padding-block: 36px 48px; }
      canvas { width: calc(100% + 28px); margin-left: -14px; }
    }
  `,
})
export class Hero {
  readonly layerPicked = output<LayerId>();
  protected readonly site = site;
  protected readonly letters = [...'AliBal'];
  protected readonly running = signal(true);
  protected readonly hot = signal(false);

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('scene');
  private scene?: StackSceneRenderer;
  private visible = true;
  private frame = 0;
  private last = 0;

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const el = this.canvas().nativeElement;
      if (typeof ResizeObserver === 'undefined' || !el.getContext('2d')) return;
      const scene = (this.scene = new StackSceneRenderer(el));
      if (reducedMotion()) {
        this.running.set(false);
        scene.settle();
      }
      const size = new ResizeObserver(() => scene.resize());
      size.observe(el);
      const seen = new IntersectionObserver(([entry]) => {
        this.visible = entry.isIntersecting;
        this.play();
      });
      seen.observe(el);
      document.fonts.ready.then(() => scene.draw());
      destroy.onDestroy(() => {
        size.disconnect();
        seen.disconnect();
        cancelAnimationFrame(this.frame);
      });
    });
  }

  protected send(): void {
    this.scene?.send();
    this.running.set(true);
    this.play();
  }

  protected toggle(): void {
    this.running.update((on) => !on);
    this.play();
  }

  protected move(event: PointerEvent): void {
    this.hot.set(this.scene?.point(event.offsetX, event.offsetY) != null);
  }

  protected leave(): void {
    this.scene?.leave();
    this.hot.set(false);
  }

  protected pick(event: MouseEvent): void {
    const layer = this.scene?.point(event.offsetX, event.offsetY);
    if (layer) this.layerPicked.emit(layer);
  }

  private play(): void {
    if (this.frame || !this.running() || !this.visible || !this.scene) return;
    this.last = performance.now();
    const step = (now: number) => {
      this.scene!.tick(Math.min(0.05, (now - this.last) / 1000));
      this.scene!.draw();
      this.last = now;
      this.frame = this.running() && this.visible ? requestAnimationFrame(step) : 0;
    };
    this.frame = requestAnimationFrame(step);
  }
}
