import { ApplicationRef, Component, computed, inject, signal } from '@angular/core';
import { withTransition } from '../core/browser';
import { Reveal } from '../core/reveal';

const LOOKS = [
  { id: 'poster', label: 'Afiş' },
  { id: 'board', label: 'Pano' },
  { id: 'app', label: 'Uygulama' },
  { id: 'magazine', label: 'Dergi' },
] as const;
type Look = (typeof LOOKS)[number]['id'];

/** Tek HTML, dört görsel dil. Bütün fark design-lab.css içindeki data-look kurallarında. */
@Component({
  selector: 'app-design-lab',
  imports: [Reveal],
  template: `
    <h2 appReveal>Bir duyuru, dört tasarım</h2>
    <p class="lead" appReveal>Aynı konser duyurusu afişte, istasyon panosunda, mobil uygulamada ve dergide nasıl görünürdü? HTML hepsinde aynı, yalnızca CSS değişiyor.</p>
    <div class="controls" appReveal>
      <fieldset>
        <legend class="sm">Görsel dil</legend>
        <div class="seg" [style.--n]="index()">
          <i aria-hidden="true"></i>
          @for (item of looks; track item.id) {
            <label><input type="radio" name="look" [checked]="item.id === look()" (change)="change(item.id)" />{{ item.label }}</label>
          }
        </div>
      </fieldset>
      <label class="sm hue">Renk<input type="range" min="0" max="360" [value]="hue()" (input)="setHue($event)" /></label>
    </div>
    <div class="stage" appReveal [attr.data-look]="look()" [class.morphing]="morphing()" [style.--h]="hue()">
      <article>
        <div class="art">
          <svg viewBox="0 0 400 300" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
            <rect class="sky" width="400" height="300" />
            <circle class="moon" cx="272" cy="112" r="78" />
            <path class="far" d="M0 214 70 150l52 44 66-74 74 84 56-46 82 60v82H0z" />
            <path class="near" d="M0 244c70-34 130-30 200-8s140 16 200-14v78H0z" />
            <g class="train">
              <path class="body" d="M-60 214h300c46 0 78 18 96 44H-60z" />
              <path class="stripe" d="M-60 246h388l8 12H-60z" />
              @for (x of windows; track x) {<rect class="win" [attr.x]="x" y="223" width="26" height="14" rx="3" [style.--i]="$index" />}
              <path class="win" d="M250 223c22 1 38 6 50 14h-50z" />
            </g>
            <path class="rail" d="M0 262h400v5H0z" />
          </svg>
        </div>
        <h3 class="name"><span>Gece Treni</span></h3>
        <p class="tag">Dört müzisyen, tek gece, son sefer.</p>
        <p class="date"><b>14</b> Mart</p>
        <p class="hour">21.00</p>
        <p class="place">Eski İstasyon Sahnesi, Ankara</p>
        <p class="price">450 TL</p>
      </article>
    </div>
  `,
  styleUrl: './design-lab.css',
})
export class DesignLab {
  private readonly app = inject(ApplicationRef);
  protected readonly looks = LOOKS;
  protected readonly windows = [10, 50, 90, 130, 170, 210];
  protected readonly look = signal<Look>('poster');
  protected readonly hue = signal(48);
  protected readonly morphing = signal(false);
  protected readonly index = computed(() => LOOKS.findIndex((l) => l.id === this.look()));
  private turn = 0;

  protected async change(look: Look): Promise<void> {
    const turn = ++this.turn;
    this.morphing.set(true);
    this.app.tick();
    await withTransition(() => {
      this.look.set(look);
      this.app.tick();
    });
    if (turn === this.turn) this.morphing.set(false);
  }

  protected setHue(event: Event): void {
    this.hue.set(+(event.target as HTMLInputElement).value);
  }
}
