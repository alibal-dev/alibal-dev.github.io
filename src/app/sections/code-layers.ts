import { afterNextRender, Component, computed, DestroyRef, effect, ElementRef, inject, signal, untracked, viewChild } from '@angular/core';
import { I18n } from '../core/i18n';
import { onceVisible, reducedMotion } from '../core/browser';
import { highlight, typeTokens } from '../core/highlight';
import { LayerId, LayerStore } from '../core/layer-store';
import { Reveal } from '../core/reveal';
import { Typewriter } from '../core/typewriter';
import { RunButton } from './run-button';

@Component({
  selector: 'app-code-layers',
  imports: [Reveal, RunButton],
  template: `
    <h3 class="sub" appReveal>{{ t('Listenin Arkasındaki Kod') }}</h3>
    <p class="lead" appReveal>{{ t('Sipariş listesi ekrana gelene kadar dört katmandan geçiyor. Her birinin kısa bir örneği burada.') }}</p>
    <fieldset appReveal class="pick">
      <legend class="sr">{{ t('Kod katmanı') }}</legend>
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
          <div class="copy"><h4>{{ item.title }}</h4><p class="mute">{{ item.text }}</p></div>
        }
      </div>
      <div class="editor">
        <div class="bar"><span>{{ layer().label }}</span><app-run-button [busy]="writer.writing()" (run)="writer.toggle(layer().code)" /></div>
        <pre tabindex="0" [attr.aria-label]="t('Örnek {name} kodu', { name: layer().label })"><code class="sr">{{ layer().code }}</code><code aria-hidden="true">@for (t of tokens(); track $index) {<span [class]="t.kind">{{ t.text }}</span>@if (t.caret && !done()) {<i class="caret"></i>}<span class="off">{{ t.hidden }}</span>}</code></pre>
        <div class="out" [class.on]="done()">
          <strong>{{ layer().outputTitle }}</strong>
          @for (line of layer().output; track $index) {<code [style.--i]="$index">{{ line }}</code>}
        </div>
      </div>
    </div>
  `,
  styles: `
    :host { display: block; }
    .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: pre; }
    .pick { margin-top: 36px; }
    .split { display: grid; grid-template-columns: 4fr 8fr; gap: 40px; margin-top: 32px; }
    h4 { font-size: 27px; margin-bottom: 12px; }
    .copy { animation: slide .45s var(--ease); min-height: 170px; }
    .editor { border-radius: 10px; overflow: hidden; background: var(--code); color: #e8eaee; min-width: 0; border-top: 4px solid var(--c); transition: border-color .4s; }
    .bar { display: flex; align-items: center; justify-content: space-between; padding: 4px 10px 4px 26px; border-bottom: 1px solid #ffffff24; color: #a9b8c8; font-size: 15px; font-weight: 580; }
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
    @keyframes slide { from { opacity: 0; transform: translateX(-18px); } }
    @media (max-width: 900px) { .split { grid-template-columns: minmax(0, 1fr); gap: 24px; } .copy { min-height: 0; } }
    @media (max-width: 600px) { .bar { padding-left: 18px; } pre, .out { padding-inline: 18px; font-size: 13px; } }
  `,
})
export class CodeLayers {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  private readonly store = inject(LayerStore);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  protected readonly layers = this.i18n.content.codeLayers;
  protected readonly layer = computed(() => this.layers.find((l) => l.id === this.store.selected())!);
  protected readonly index = computed(() => this.layers.indexOf(this.layer()));

  /** Statik HTML'de kodun tamamı görünür; yazma yalnızca tarayıcıda başlar. */
  protected readonly writer = new Typewriter();
  private readonly typed = this.writer.typed;
  private readonly source = computed(() => highlight(this.layer().code));
  protected readonly tokens = computed(() => typeTokens(this.source(), this.typed()));
  protected readonly done = computed(() => this.typed() >= this.layer().code.length);

  private readonly started = signal(false);

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      if (reducedMotion() || typeof IntersectionObserver === 'undefined') return;
      this.typed.set(0);
      destroy.onDestroy(onceVisible(this.stage().nativeElement, () => this.started.set(true), 0.3));
    });
    effect(() => {
      this.layer();
      if (this.started()) untracked(() => this.writer.start(this.layer().code));
    });
    destroy.onDestroy(() => this.writer.stop());
  }

  protected select(id: LayerId): void {
    this.store.selected.set(id);
  }
}
