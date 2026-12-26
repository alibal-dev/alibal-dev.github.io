import { afterRenderEffect, Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { I18n } from '../core/i18n';
import { site } from '../content/portfolio.tr';

/** CV butonu: tıklanınca hangi dilin indirileceğini sorar. */
@Component({
  selector: 'app-cv-menu',
  host: { '(document:pointerdown)': 'outside($event)', '(keydown.escape)': 'close(true)', '(focusout)': 'left($event)' },
  template: `
    <button #trigger class="btn" type="button" [attr.aria-expanded]="open()" (click)="toggle()">
      <svg viewBox="0 0 24 24" aria-hidden="true" [class.drop]="done()"><path class="arrow" d="M12 4v10M7.5 10 12 14.5 16.5 10" /><path d="M5 19.5h14" /></svg>
      @if (i18n.lang === 'en') {<span class="long">Download&nbsp;</span>CV} @else {CV<span class="long">&nbsp;indir</span>}
    </button>
    @if (open()) {
      <div #panel class="panel" animate.enter="unfold" animate.leave="fold">
        <p>{{ t('Hangi dilde olsun?') }}</p>
        <div class="sheets">
          @for (cv of files; track cv.lang) {
            <a [href]="cv.file" download [attr.lang]="cv.lang" [style.--i]="$index" [class.sent]="done() === cv.lang" (click)="sent(cv.lang)">
              <i aria-hidden="true"><b>{{ cv.lang }}</b><s></s><s></s><s></s><s></s></i>{{ cv.name }}
            </a>
          }
        </div>
      </div>
    }
    <span class="sr" role="status">{{ done() ? t('CV indiriliyor') : '' }}</span>
  `,
  styles: `
    :host { position: relative; display: inline-block; }
    svg { width: 20px; height: 20px; margin-right: 7px; overflow: visible; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
    .btn { white-space: nowrap; }
    .btn:hover .arrow { animation: bob .7s var(--ease); }
    .drop .arrow { animation: bob .45s var(--ease) 2; }
    .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    .panel { position: absolute; z-index: 50; top: calc(100% + 12px); right: 0; width: 272px; padding: 18px; scroll-margin: 90px 0 20px; border-radius: 12px; background: var(--panel); color: var(--ink); box-shadow: 0 0 0 1px var(--rule), 0 26px 60px -18px #000a; transform-origin: calc(100% - 44px) 0; }
    :host(.start) .panel { right: auto; left: 0; transform-origin: 60px 0; }
    @media (max-width: 600px), (min-width: 901px) and (max-width: 1160px) { :host(.start) .btn { width: 100%; min-height: 46px; } }
    /* Üst menüde yer dar: mobilde kısa düğme */
    @media (max-width: 760px) { :host(:not(.start)) { .long { display: none; } .btn { min-height: 40px; padding: 0 10px; font-size: 14.5px; } svg { width: 16px; height: 16px; margin-right: 4px; } .panel { right: -40px; transform-origin: calc(100% - 70px) 0; } } }
    p { font-weight: 620; font-size: 17px; }
    .sheets { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 14px; perspective: 700px; }
    a { display: grid; justify-items: center; gap: 10px; padding-bottom: 4px; color: var(--ink); font-size: 16px; font-weight: 580; text-decoration: none; border-radius: 6px; }
    a:hover { text-decoration: underline; }
    /* Küçük kâğıt */
    i { display: grid; align-content: start; gap: 8px; width: 100%; height: 126px; padding: 14px; border-radius: 6px; background: #fff; box-shadow: 0 0 0 1px #14253922, 0 10px 22px -12px #14253999; font-style: normal; transition: transform .35s var(--ease); }
    a:hover i { transform: translateY(-6px) rotate(-1.5deg); }
    a:last-child:hover i { transform: translateY(-6px) rotate(1.5deg); }
    b { color: #142539; font-size: 23px; line-height: 1; text-transform: uppercase; }
    s { height: 5px; border-radius: 3px; background: #cfd7e1; transform-origin: 0; }
    s:nth-of-type(1) { width: 60%; background: #5a3fd0; }
    s:nth-of-type(3) { width: 84%; }
    s:nth-of-type(4) { width: 52%; }
    .sent i { animation: send .7s var(--ease); }
    .unfold { animation: unfold .42s cubic-bezier(.2, 1.25, .4, 1); }
    .unfold i { animation: deal .5s cubic-bezier(.2, 1.2, .4, 1) calc(90ms + var(--i) * 90ms) backwards; }
    .unfold s { animation: line .4s var(--ease) calc(330ms + var(--i) * 90ms) backwards; }
    .fold { animation: fold .18s ease-in forwards; }
    @keyframes unfold { from { opacity: 0; transform: scale(.35, .2); } }
    @keyframes fold { to { opacity: 0; transform: scale(.7, .5); } }
    @keyframes deal { from { opacity: 0; transform: translateY(-50px) rotateX(-70deg) rotate(8deg); } }
    @keyframes line { from { transform: scaleX(0); } }
    @keyframes bob { 50% { transform: translateY(4px); } }
    @keyframes send { 45% { transform: translateY(34px) scale(.8); opacity: 0; } 46% { transform: translateY(-24px); opacity: 0; } }
  `,
})
export class CvMenu {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly open = signal(false);
  protected readonly done = signal('');
  protected readonly files = [
    { lang: 'tr', name: 'Türkçe', file: site.cv.tr },
    { lang: 'en', name: 'English', file: site.cv.en },
  ];
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');

  constructor() {
    // Panel ekranın altında kalırsa görünecek kadar kaydırır.
    afterRenderEffect(() => {
      if (this.host.classList.contains('start')) this.panel()?.nativeElement.scrollIntoView?.({ block: 'nearest' });
    });
  }

  protected toggle(): void {
    this.open.update((on) => !on);
  }

  protected close(refocus = false): void {
    if (!this.open()) return;
    if (refocus) this.trigger().nativeElement.focus();
    this.open.set(false);
  }

  protected outside(event: Event): void {
    if (!this.host.contains(event.target as Node)) this.close();
  }

  protected left(event: FocusEvent): void {
    if (event.relatedTarget && !this.host.contains(event.relatedTarget as Node)) this.close();
  }

  protected sent(lang: string): void {
    this.done.set(lang);
    setTimeout(() => {
      this.done.set('');
      this.close();
    }, 1100);
  }
}
