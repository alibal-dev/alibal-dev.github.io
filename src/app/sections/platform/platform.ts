import { Component, computed, inject, signal } from '@angular/core';
import { I18n } from '../../core/i18n';
import { Reveal } from '../../core/reveal';
import { AccessScene } from './access-scene';
import { CodePanel } from './code-panel';
import { DeviceScene } from './device-scene';
import { NuclearScene } from './nuclear-scene';
import { PurchaseScene } from './purchase-scene';
import { RequestScene } from './request-scene';
import { ruleSource } from './rules.source';

@Component({
  selector: 'app-platform',
  imports: [Reveal, CodePanel, PurchaseScene, RequestScene, DeviceScene, NuclearScene, AccessScene],
  template: `
    <h2 appReveal>{{ project.title }}</h2>
    <p class="lead" appReveal>{{ project.summary }}</p>
    <p class="tech" appReveal>{{ project.tech }}</p>
    <div class="modules" appReveal>
      <fieldset>
        <legend class="sr">{{ t('Modül') }}</legend>
        @for (m of project.modules; track m.id) {
          <label [class.on]="$index === index()"><input type="radio" name="platform-module" [checked]="$index === index()" (change)="open($index)" />{{ m.name }}</label>
        }
      </fieldset>
      <div class="stage">
        <div class="scene">
          @for (m of [module()]; track m.id) {
            <div animate.enter="enter">
              <p class="about">{{ m.text }}</p>
              @switch (m.id) {
                @case ('purchase') {<app-purchase-scene (marks)="marks.set($event)" />}
                @case ('request') {<app-request-scene (marks)="marks.set($event)" />}
                @case ('device') {<app-device-scene (marks)="marks.set($event)" />}
                @case ('nuclear') {<app-nuclear-scene (marks)="marks.set($event)" />}
                @case ('access') {<app-access-scene (marks)="marks.set($event)" />}
              }
            </div>
          }
        </div>
        <app-code-panel [code]="code()" [marks]="marks()" />
      </div>
      <p class="mute sm">{{ t('Projenin iş mantığını anlatmak için bu sitede yeniden yazdığım küçük örnekler. Gösterilen kod örneği gerçekten çalıştırıyor, veriler kurgu.') }}</p>
    </div>
    <dl>
      @for (part of project.parts; track part.name) {<div appReveal [style.--c]="part.color"><dt>{{ part.name }}</dt><dd>{{ part.text }}</dd></div>}
    </dl>
  `,
  styles: `
    :host { display: block; }
    .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    .tech { margin-top: 14px; font-family: var(--mono); font-size: 15px; }
    .modules { margin-top: 40px; }
    fieldset { display: grid; grid-template-columns: repeat(5, auto); justify-content: start; gap: 0 30px; }
    label { position: relative; display: grid; place-items: center; min-height: 48px; color: var(--mute); font-weight: 580; cursor: pointer; transition: color .2s; }
    label::after { content: ''; position: absolute; inset: auto 0 0; height: 4px; background: linear-gradient(90deg, var(--ui), var(--api) 50%, var(--db)); transform: scaleX(0); transform-origin: 0; transition: transform .45s var(--ease); }
    label:hover, label.on { color: var(--ink); }
    label.on::after { transform: none; }
    label:has(:focus-visible) { outline: 3px solid var(--focus); outline-offset: 2px; border-radius: 4px; }
    label input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
    .stage { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); min-height: 556px; margin-bottom: 14px; border-radius: 12px; background: var(--panel); box-shadow: var(--lift); overflow: hidden; }
    .scene { padding: 28px 30px 30px; }
    .about { margin-bottom: 26px; color: var(--mute); }
    .enter { animation: enter .5s var(--ease); }
    @keyframes enter { from { opacity: 0; transform: translateX(-28px); } }
    dl { display: grid; grid-template-columns: repeat(3, 1fr); gap: 36px 44px; margin-top: 52px; }
    dl > div { padding-left: 20px; border-left: 4px solid var(--c); }
    dt { font-size: 20px; font-weight: 620; letter-spacing: -.015em; }
    dd { margin-top: 4px; color: var(--mute); }
    @media (max-width: 960px) { .stage { grid-template-columns: minmax(0, 1fr); } dl { grid-template-columns: minmax(0, 1fr); gap: 26px; } }
    @media (max-width: 700px) { fieldset { grid-template-columns: auto auto; justify-content: stretch; gap: 0 16px; } label { place-items: center start; } .scene { padding: 22px 18px; } }
  `,
})
export class Platform {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly project = this.i18n.content.platform;
  protected readonly index = signal(0);
  protected readonly module = computed(() => this.project.modules[this.index()]);
  protected readonly code = computed(() => ruleSource[this.module().id]);
  protected readonly marks = signal<string[]>([]);

  protected open(index: number): void {
    this.marks.set([]);
    this.index.set(index);
  }
}
