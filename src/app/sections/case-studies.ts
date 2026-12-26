import { Component, inject, signal } from '@angular/core';
import * as en from '../content/cases.en';
import * as tr from '../content/cases.tr';
import { I18n } from '../core/i18n';
import { Reveal } from '../core/reveal';

/** Vakalar: özet hep görünür, ayrıntı başlığa basınca açılır ve örnek senaryo adım adım gelir. */
@Component({
  selector: 'app-case-studies',
  imports: [Reveal],
  template: `
    @for (c of cases; track c.id) {
      <article appReveal [class.open]="open() === c.id">
        <h3><button type="button" [attr.aria-expanded]="open() === c.id" [attr.aria-controls]="'case-' + c.id" (click)="toggle(c.id)">
          <i aria-hidden="true">0{{ $index + 1 }}</i><span>{{ c.title }}</span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14" /></svg>
        </button></h3>
        <p class="sum">{{ c.summary }}</p>
        <div class="fold" [id]="'case-' + c.id"><div class="clip"><div class="body">
          <div class="text">
            @for (b of c.blocks; track b.title) {<h4>{{ b.title }}</h4>@for (p of b.text; track $index) {<p>{{ p }}</p>}}
          </div>
          <div class="scene">
            <h4>{{ t('Örnek Senaryo') }}</h4>
            @if (c.scenario.intro; as intro) {<p>{{ intro }}</p>}
            <table>
              <thead><tr>@for (h of c.scenario.head; track h) {<th scope="col">{{ h }}</th>}</tr></thead>
              <tbody>
                @for (row of c.scenario.rows; track $index) {
                  <tr [style.--i]="$index">
                    @for (cell of row; track $index) {<td [attr.data-label]="c.scenario.head[$index]" [class.ok]="cell[0] === '+'" [class.bad]="cell[0] === '-'"><span>{{ plain(cell) }}</span></td>}
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div></div></div>
        <p class="tech">{{ c.tech }}</p>
      </article>
    }
  `,
  styles: `
    :host { display: block; margin-top: 40px; }
    article { padding: 26px 0 24px; border-top: 1px solid var(--rule); }
    article:last-child { border-bottom: 1px solid var(--rule); }
    h3 { font-size: clamp(21px, 2.3vw, 27px); }
    h3 button { display: grid; grid-template-columns: 52px 1fr 28px; align-items: start; gap: 0 12px; width: 100%; min-height: 44px; padding: 4px 0; border: 0; background: none; text-align: left; font-weight: inherit; letter-spacing: inherit; line-height: 1.2; cursor: pointer; }
    h3 i { color: var(--mark); font: 600 17px/1.9 var(--mono); }
    h3 span { text-wrap: balance; background: linear-gradient(var(--mark), var(--mark)) 0 100% / 0 2px no-repeat; justify-self: start; transition: background-size .4s var(--ease); }
    h3 button:hover span { background-size: 100% 2px; }
    svg { width: 28px; height: 28px; margin-top: 2px; fill: none; stroke: var(--mark); stroke-width: 2.4; stroke-linecap: round; transition: rotate .45s cubic-bezier(.3, 1.4, .4, 1); }
    .open svg { rotate: 135deg; }
    .sum, .tech { margin-left: 64px; }
    .sum { max-width: 76ch; margin-top: 6px; color: var(--mute); }
    .tech { margin-top: 12px; color: var(--mute); font: 500 15px/1.5 var(--mono); }
    .fold { display: grid; grid-template: 0fr / minmax(0, 1fr); visibility: hidden; opacity: 0; transition: grid-template-rows .5s cubic-bezier(.4, 0, .1, 1), opacity .35s, visibility .5s; }
    .open .fold { grid-template-rows: 1fr; visibility: visible; opacity: 1; }
    .clip { position: relative; min-height: 0; overflow: hidden; }
    .body { display: grid; grid-template-columns: 1fr 1fr; gap: 28px 52px; margin-left: 64px; padding: 26px 0 14px; }
    h4 { margin: 24px 0 6px; font-size: 18.5px; letter-spacing: -.015em; }
    .body > * > h4:first-child { margin-top: 0; }
    .text p + p { margin-top: 10px; }
    .scene { align-self: start; padding: 22px 24px 12px; border-radius: 12px; background: var(--panel); box-shadow: var(--lift); }
    .scene > p { margin-bottom: 8px; color: var(--mute); font-size: 16px; }
    table { width: 100%; border-collapse: collapse; font-size: 15.5px; line-height: 1.4; }
    th { padding: 8px 12px 8px 0; text-align: left; font-size: 14px; font-weight: 580; color: var(--mute); }
    td { padding: 12px 12px 12px 0; border-top: 1px solid var(--rule); vertical-align: top; }
    td:first-child { font-weight: 580; }
    :is(.ok, .bad) span { display: inline-block; padding-left: 17px; position: relative; }
    :is(.ok, .bad) span::before { content: ''; position: absolute; left: 0; top: .38em; width: 10px; height: 10px; border-radius: 3px; background: var(--db); }
    .bad span::before { background: none; border: 2.5px solid var(--ui); }
    .open tbody tr { animation: step .5s var(--ease) both; animation-delay: calc(.3s + var(--i) * .4s); }
    @keyframes step { from { opacity: 0; transform: translateX(-16px); } }
    @media (max-width: 960px) { .body { grid-template-columns: minmax(0, 1fr); } }
    @media (max-width: 600px) {
      h3 button { grid-template-columns: 32px 1fr 26px; gap: 0 6px; }
      .sum, .tech, .body { margin-left: 0; }
      .scene { padding: 20px 18px 8px; }
      thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
      tr, td { display: block; }
      tr { padding: 12px 0; border-top: 1px solid var(--rule); }
      td { padding: 2px 0; border: 0; }
      td + td { display: grid; grid-template-columns: 112px 1fr; gap: 10px; }
      td + td::before { content: attr(data-label); color: var(--mute); font-size: 14px; }
    }
  `,
})
export class CaseStudies {
  private readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly cases = (this.i18n.lang === 'en' ? en : tr).cases;
  protected readonly open = signal('');

  protected toggle(id: string): void {
    this.open.update((now) => (now === id ? '' : id));
  }

  protected plain(cell: string): string {
    return cell.replace(/^[+-]/, '');
  }
}
