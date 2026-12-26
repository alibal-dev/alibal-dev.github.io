import { afterNextRender, Component, computed, DestroyRef, effect, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { reducedMotion } from '../../core/browser';
import { FoldId, FoldStore } from '../../core/fold-store';
import { I18n } from '../../core/i18n';
import { Emblem, PASSAGE, PassageRenderer } from './passage.renderer';

/**
 * Açılışın dilinde bölüm başlığı: istek yazılır, ışık katmana çarpar, parçacıklar başlığı kurar.
 * İçine konan `data-emblem` öğelerinin her birine ayrı bir ışık gider.
 */
@Component({
  selector: 'app-passage',
  template: `
    <div class="head">
      <div class="title">
        <h2 #heading [class.wait]="waiting()">{{ name() }}</h2>
        @if (fold(); as id) {
          <button type="button" [class.wait]="waiting()" [class.shut]="folded()" [attr.aria-expanded]="!folded()" [attr.aria-controls]="'fold-' + id"
            [attr.aria-label]="t(folded() ? '{name} bölümünü aç' : '{name} bölümünü daralt', { name: name() })" (click)="store.toggle(id)">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6" /></svg><span>{{ t(folded() ? 'Aç' : 'Daralt') }}</span>
          </button>
        }
      </div>
      @if (emblem(); as e) {<span class="slot" [attr.data-emblem]="e"></span>}
      <ng-content />
    </div>
    <canvas #canvas aria-hidden="true"></canvas>
  `,
  styles: `
    :host { display: block; position: relative; }
    .head { display: flex; flex-direction: var(--head, row); align-items: var(--head-align, center); justify-content: space-between; gap: 16px; }
    .title { display: flex; align-items: center; gap: 16px; min-width: 0; }
    button { display: inline-flex; align-items: center; justify-content: center; gap: 7px; flex: none; min-width: 44px; height: 44px; padding: 0 10px; border: 2px solid var(--rule); border-radius: 8px; background: none; color: var(--mute); font-size: 15px; font-weight: 580; cursor: pointer; transition: opacity .3s, border-color .25s, color .25s; }
    button:hover { border-color: var(--mark); color: var(--ink); }
    button.wait { opacity: 0; }
    svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; transition: rotate .5s cubic-bezier(.3, 1.4, .4, 1); }
    .shut svg { rotate: 180deg; }
    h2 { transition: color .3s; }
    h2.wait { color: transparent; }
    .slot { flex: none; width: clamp(92px, 17vw, 196px); aspect-ratio: 6.1 / 4.9; }
    canvas { position: absolute; left: -20px; top: -90px; width: calc(100% + 40px); height: calc(100% + 120px); pointer-events: none; }
    @media (max-width: 700px) { .title { flex-direction: column; align-items: flex-start; gap: 10px; } button { height: 40px; } }
    @media (max-width: 400px) { .slot { width: 84px; } .head { gap: 8px; } }
  `,
})
export class Passage {
  readonly name = input.required<string>();
  /** İstekte görünen adres, örneğin `/labs`. */
  readonly path = input.required<string>();
  readonly emblem = input<Emblem>();
  /** Verilirse başlığın yanında aynı adlı `app-fold` gövdesini katlayan ok çıkar. */
  readonly fold = input<FoldId>();
  protected readonly t = inject(I18n).t;
  protected readonly store = inject(FoldStore);
  protected readonly folded = computed(() => this.store.isFolded(this.fold()));
  protected readonly waiting = signal(false);
  private readonly heading = viewChild.required<ElementRef<HTMLElement>>('heading');
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  /** Çizim hazır olunca simgeyi indirip kaldıran işlev. */
  private readonly sink = signal<((folded: boolean) => void) | null>(null);

  constructor() {
    effect(() => this.sink()?.(this.folded()));
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const canvas = this.canvas().nativeElement;
      if (typeof ResizeObserver === 'undefined' || typeof IntersectionObserver === 'undefined' || !canvas.getContext('2d')) return;
      const heading = this.heading().nativeElement;
      const scene = new PassageRenderer(canvas, host, heading, `GET ${this.path()}`);
      let frame = 0;
      let time = reducedMotion() ? PASSAGE.end : 0;
      this.waiting.set(!time);

      const finish = () => {
        cancelAnimationFrame(frame);
        frame = 0;
        time = PASSAGE.end;
        this.waiting.set(false);
        seen.disconnect();
        scene.measure();
        scene.draw(time);
      };
      const play = () => {
        scene.measure();
        scene.prepare();
        let last = performance.now();
        const step = (now: number) => {
          time += Math.min(0.1, Math.max(0, (now - last) / 1000));
          last = now;
          if (time >= PASSAGE.end) return finish();
          if (time >= PASSAGE.reveal) this.waiting.set(false);
          scene.draw(time);
          frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      };
      const seen = new IntersectionObserver(
        ([entry]) => {
          if (!time && !frame && entry.isIntersecting) play();
          // Hızla geçilen başlık beklemeden tamamlanır.
          else if (!entry.isIntersecting && entry.boundingClientRect.bottom < 0) finish();
        },
        { rootMargin: '0px 0px -16% 0px' },
      );
      if (!time) seen.observe(heading);

      // Bölüm katlanınca simge platformuna iner, açılınca yeniden yükselir.
      let sinking = 0;
      this.sink.set((folded) => {
        cancelAnimationFrame(sinking);
        const from = scene.lift;
        const to = folded ? 0 : 1;
        const start = performance.now();
        const step = (now: number) => {
          const k = reducedMotion() ? 1 : Math.min(1, Math.max(0, (now - start) / (this.emblem() ? 450 : 700)));
          scene.lift = from + (to - from) * (1 - (1 - k) ** 3);
          if (!frame && time >= PASSAGE.end) scene.draw(time);
          if (k < 1) sinking = requestAnimationFrame(step);
        };
        if (from !== to) sinking = requestAnimationFrame(step);
      });

      let width = 0;
      const size = new ResizeObserver(() => {
        const changed = host.clientWidth !== width;
        width = host.clientWidth;
        if (frame && changed) finish();
        else if (time >= PASSAGE.end) {
          scene.measure();
          scene.draw(time);
        }
      });
      size.observe(host);
      const theme = new MutationObserver(() => {
        if (frame) return;
        scene.measure();
        scene.draw(time);
      });
      theme.observe(document.documentElement, { attributeFilter: ['data-theme'] });
      destroy.onDestroy(() => {
        cancelAnimationFrame(frame);
        cancelAnimationFrame(sinking);
        seen.disconnect();
        size.disconnect();
        theme.disconnect();
      });
    });
  }
}
