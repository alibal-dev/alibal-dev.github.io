import { afterNextRender, Component, computed, DestroyRef, effect, ElementRef, inject, input, signal, untracked } from '@angular/core';
import { flowCode } from '../content/portfolio.tr';
import { onceVisible, reducedMotion } from '../core/browser';
import { highlight, typeTokens } from '../core/highlight';
import { Typewriter } from '../core/typewriter';

/** Akışın arkasındaki örnek kod. Akış ilerledikçe ilgili satırlar yanar. */
@Component({
  selector: 'app-flow-code',
  template: `
    <fieldset class="seg" style="--count: 3" [style.--n]="index()">
      <legend class="sr">Kodun katmanı</legend>
      <i aria-hidden="true"></i>
      @for (item of layers; track item.label) {
        <label [style.--c]="item.color"><input type="radio" name="flow-code" [checked]="$index === index()" (change)="index.set($index)" />{{ item.label }}</label>
      }
    </fieldset>
    <pre tabindex="0" [style.--c]="layer().color" [attr.aria-label]="'Örnek ' + layer().label + ' kodu'"><span class="hits" aria-hidden="true">@for (line of lines(); track $index) {<i [class.on]="done() && line.includes(step())" [style.--l]="$index"></i>}</span><code class="sr">{{ layer().code }}</code><code aria-hidden="true">@for (t of tokens(); track $index) {<span [class]="t.kind">{{ t.text }}</span>@if (t.caret && !done()) {<i class="caret"></i>}<span class="off">{{ t.hidden }}</span>}</code></pre>
  `,
  styles: `
    :host { display: block; margin-top: 28px; }
    .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: pre; }
    .seg { max-width: 420px; }
    .seg label { min-height: 40px; }
    pre { position: relative; margin-top: 12px; padding: 18px 0; min-height: calc(13 * 1.65em + 36px); overflow-x: auto; border-radius: 10px; background: var(--code); color: #e8eaee; font: 14px/1.65 var(--mono); font-variant-ligatures: none; }
    code:not(.sr) { position: relative; display: block; width: max-content; padding-inline: 22px; }
    .keyword { color: #b9a9ff; }
    .call { color: #ff9db5; }
    .text { color: #8ed2f8; }
    .off { visibility: hidden; }
    .caret { display: inline-block; width: 8px; height: 1.2em; margin-right: -8px; vertical-align: -.25em; background: #ffc766; }
    .hits i { position: absolute; left: 0; right: 0; top: calc(18px + var(--l) * 1.65em); height: 1.65em; border-left: 4px solid #ffc766; background: #ffc7662b; opacity: 0; transform: scaleX(.6); transform-origin: 0; transition: opacity .3s, transform .45s var(--ease); }
    .hits .on { opacity: 1; transform: none; }
    @media (max-width: 600px) { pre { font-size: 12.5px; } code:not(.sr) { padding-inline: 16px; } }
  `,
})
export class FlowCode {
  readonly step = input.required<number>();
  protected readonly layers = flowCode;
  protected readonly index = signal(1);
  protected readonly layer = computed(() => flowCode[this.index()]);
  protected readonly lines = computed(() => this.layer().code.split('\n').map((_, i) => this.layer().steps[i] ?? []));

  private readonly writer = new Typewriter();
  private readonly source = computed(() => highlight(this.layer().code));
  protected readonly tokens = computed(() => typeTokens(this.source(), this.writer.typed()));
  protected readonly done = computed(() => this.writer.typed() >= this.layer().code.length);
  private readonly started = signal(false);

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      if (reducedMotion() || typeof IntersectionObserver === 'undefined') return;
      this.writer.typed.set(0);
      destroy.onDestroy(onceVisible(host, () => this.started.set(true), 0.3));
    });
    effect(() => {
      const { code } = this.layer();
      if (this.started()) untracked(() => this.writer.start(code));
    });
    destroy.onDestroy(() => this.writer.stop());
  }
}
