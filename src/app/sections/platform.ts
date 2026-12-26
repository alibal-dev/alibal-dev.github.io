import { Component } from '@angular/core';
import { platform } from '../content/portfolio.tr';
import { Reveal } from '../core/reveal';
import { PlatformFlow } from './platform-flow';

@Component({
  selector: 'app-platform',
  imports: [Reveal, PlatformFlow],
  template: `
    <h2 appReveal>{{ project.title }}</h2>
    <p class="lead" appReveal>{{ project.summary }}</p>
    <p class="tech" appReveal>{{ project.tech }}</p>
    <app-platform-flow appReveal />
    <dl>
      @for (part of project.parts; track part.name) {
        <div appReveal [style.--c]="part.color"><dt>{{ part.name }}</dt><dd>{{ part.text }}</dd></div>
      }
    </dl>
  `,
  styles: `
    :host { display: block; }
    .tech { margin-top: 14px; font-family: var(--mono); font-size: 15px; }
    dl { display: grid; grid-template-columns: 1fr 1fr; gap: 36px 56px; margin-top: 40px; }
    dl > div { padding-left: 20px; border-left: 4px solid var(--c); }
    dt { font-size: 20px; font-weight: 620; letter-spacing: -.015em; }
    dd { margin-top: 4px; color: var(--mute); }
    @media (max-width: 700px) { dl { grid-template-columns: minmax(0, 1fr); gap: 26px; } }
  `,
})
export class Platform {
  protected readonly project = platform;
}
