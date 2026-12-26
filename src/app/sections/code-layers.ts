import { afterNextRender, Component, computed, DestroyRef, effect, ElementRef, inject, signal, untracked, viewChild } from '@angular/core';
import { codeLayers } from '../content/portfolio.tr';
import { onceVisible, reducedMotion } from '../core/browser';
import { highlight, typeTokens } from '../core/highlight';
import { LayerId, LayerStore } from '../core/layer-store';
import { Reveal } from '../core/reveal';

const CHARS_PER_SECOND = 110;
const LINE_PAUSE = 0.09;

@Component({
  selector: 'app-code-layers',
  imports: [Reveal],
  template: `
    <h2 appReveal>Listenin arkasındaki kod</h2>
    <p class="lead" appReveal>Sipariş listesi ekrana gelene kadar dört katmandan geçiyor. Her birinin kısa bir örneği burada.</p>
    <fieldset appReveal class="pick">
      <legend class="sr">Kod katmanı</legend>
      <div class="seg" [style.--n]="index()">
        <i aria-hidden="true"></i>
        @for (item of layers; track item.id) {
          <label [style.--c]="item.color"><input type="radio" name="layer" [value]="item.id" [checked]="item.id === layer().id" (change)="select(item.id)" />{{ item.label }}</label>
        }
      </div>
    </fieldset>
    <div class="split" #stage [style.--c]="layer().color">
      <div>
        @for (item of [layer()]; track item.id) {
          <div class="copy"><h3>{{ item.title }}</h3><p class="mute">{{ item.text }}</p></div>
        }
        <button class="btn" type="button" (click)="restart()">Baştan yaz</button>
      </div>
      <div class="editor">
        <pre tabindex="0" [attr.aria-label]="'Örnek ' + layer().label + ' kodu'"><code class="sr">{{ layer().code }}</code><code aria-hidden="true">@for (t of tokens(); track $index) {<span [class]="t.kind">{{ t.text }}</span>@if (t.caret && !done()) {<i class="caret"></i>}<span class="off">{{ t.hidden }}</span>}</code></pre>
        <div class="out" [class.on]="done()">
          <strong>{{ layer().outputTitle }}</strong>
          @for (line of layer().output; track $index) {<code [style.--i]="$index">{{ line }}</code>}
        </div>
      </div>
    </div>
    <p class="mute sm note">Örnek kod, bu site için yazıldı.</p>
  `,
  styles: `
    :host { display: block; }
    .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: pre; }
    .pick { margin-top: 36px; }
    .split { display: grid; grid-template-columns: 4fr 8fr; gap: 40px; margin-top: 32px; }
    h3 { font-size: 27px; margin-bottom: 12px; }
    .copy { animation: slide .45s var(--ease); min-height: 170px; }
    .editor { border-radius: 10px; overflow: hidden; background: var(--code); color: #e8eaee; min-width: 0; border-top: 4px solid var(--c); transition: border-color .4s; }
    pre { position: relative; padding: 24px 26px; min-height: 268px; overflow-x: auto; font: 14.5px/1.75 var(--mono); font-variant-ligatures: none; }
    .keyword { color: #b9a9ff; }
    .call { color: #ff9db5; }
    .text { color: #8ed2f8; }
    .off { visibility: hidden; }
    .caret { display: inline-block; width: 9px; height: 1.25em; margin-right: -9px; vertical-align: -.25em; background: #ffc766; }
    .out { display: grid; gap: 2px; min-height: 132px; align-content: start; padding: 16px 26px 20px; border-top: 1px solid #ffffff24; font-size: 14.5px; }
    .out strong { font-weight: 580; color: #a9b8c8; }
    .out code { font-family: var(--mono); white-space: pre; overflow-x: auto; opacity: 0; transform: translateX(-10px); }
    .out.on code { opacity: 1; transform: none; transition: opacity .3s, transform .4s var(--ease); transition-delay: calc(var(--i) * 110ms); }
    .note { margin-top: 14px; }
    @keyframes slide { from { opacity: 0; transform: translateX(-18px); } }
    @media (max-width: 900px) { .split { grid-template-columns: minmax(0, 1fr); gap: 24px; } .copy { min-height: 0; margin-bottom: 18px; } }
    @media (max-width: 600px) { pre, .out { padding-inline: 18px; font-size: 13px; } }
  `,
})
export class CodeLayers {
  private readonly store = inject(LayerStore);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  protected readonly layers = codeLayers;
  protected readonly layer = computed(() => codeLayers.find((l) => l.id === this.store.selected())!);
  protected readonly index = computed(() => codeLayers.indexOf(this.layer()));

  /** Statik HTML'de kodun tamamı görünür; yazma yalnızca tarayıcıda başlar. */
  private readonly typed = signal(Infinity);
  private readonly source = computed(() => highlight(this.layer().code));
  protected readonly tokens = computed(() => typeTokens(this.source(), this.typed()));
  protected readonly done = computed(() => this.typed() >= this.layer().code.length);

  private readonly started = signal(false);
  private frame = 0;

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      if (reducedMotion() || typeof IntersectionObserver === 'undefined') return;
      this.typed.set(0);
      destroy.onDestroy(onceVisible(this.stage().nativeElement, () => this.started.set(true), 0.3));
    });
    effect(() => {
      this.layer();
      if (this.started()) untracked(() => this.restart());
    });
    destroy.onDestroy(() => this.frame && cancelAnimationFrame(this.frame));
  }

  protected select(id: LayerId): void {
    this.store.selected.set(id);
  }

  protected restart(): void {
    cancelAnimationFrame(this.frame);
    if (reducedMotion()) return this.typed.set(Infinity);
    const { code } = this.layer();
    let position = 0;
    let budget = 0;
    let last = performance.now();
    this.typed.set(0);
    const step = (now: number) => {
      budget += Math.min(0.05, (now - last) / 1000);
      last = now;
      while (position < code.length) {
        // Girintiler tek seferde gelir, satır sonlarında kısa bir nefes payı bırakılır.
        const indent = /^\n? +/.exec(code.slice(position))?.[0].length ?? 0;
        const cost = code[position] === '\n' ? LINE_PAUSE : 1 / CHARS_PER_SECOND;
        if (budget < cost) break;
        budget -= cost;
        position += Math.max(1, indent);
      }
      this.typed.set(position);
      if (position < code.length) this.frame = requestAnimationFrame(step);
    };
    this.frame = requestAnimationFrame(step);
  }
}
