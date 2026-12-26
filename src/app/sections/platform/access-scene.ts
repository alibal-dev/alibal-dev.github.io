import { Component, computed, inject, output, signal } from '@angular/core';
import { I18n, Text } from '../../core/i18n';
import { Action, can, Grants, menuFor, toggle } from './rules';

const MODULES: Text[] = ['Stok', 'Talep', 'Satın alma', 'Cihaz takip', 'Nükleer tıp', 'Personel'];
const ALL: Action[] = ['view', 'edit'];
const ROLES: { name: Text; grants: Grants }[] = [
  { name: 'Depo', grants: { Stok: ALL, Talep: ALL, 'Satın alma': ['view'] } },
  { name: 'Satın alma', grants: { Stok: ['view'], Talep: ['view'], 'Satın alma': ALL } },
  { name: 'Yönetici', grants: Object.fromEntries(MODULES.map((m) => [m, ALL])) },
];

@Component({
  selector: 'app-access-scene',
  template: `
    <fieldset class="seg" style="--count: 3" [style.--n]="index()"><legend class="sr">{{ t('Rol') }}</legend><i aria-hidden="true"></i>
      @for (role of roles(); track role.name) {<label><input type="radio" name="role" [checked]="$index === index()" (change)="pick($index)" />{{ t(role.name) }}</label>}
    </fieldset>
    <div class="split">
      <table>
        <thead><tr><th scope="col">{{ t('Modül') }}</th><th scope="col">{{ t('Görür') }}</th><th scope="col">{{ t('Düzenler') }}</th></tr></thead>
        <tbody>
          @for (m of modules; track m) {
            <tr><th scope="row">{{ t(m) }}</th>
              @for (a of actions; track a) {<td><input type="checkbox" [checked]="has(m, a)" (change)="flip(m, a)" [attr.aria-label]="t(a === 'view' ? '{name} modülünü görür' : '{name} modülünü düzenler', { name: t(m) })" /></td>}</tr>
          }
        </tbody>
      </table>
      <div class="menu"><strong>{{ t('Kullanıcının menüsü') }}</strong>
        <ul>@for (m of menu(); track m) {<li animate.enter="slide" animate.leave="leave">{{ t(m) }}@if (!has(m, 'edit')) {<span>{{ t('salt okunur') }}</span>}</li>} @empty {<li class="none">{{ t('Yetki yok') }}</li>}</ul>
      </div>
    </div>
    <p class="hint">{{ t('Kutuları değiştir, menü anında yeniden kurulur.') }}</p>
  `,
  styleUrl: './scene.css',
  styles: `
    .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    .seg label { min-height: 40px; }
    .split { display: grid; grid-template-columns: 1fr 190px; gap: 24px; }
    table { border-collapse: collapse; font-size: 15.5px; }
    th { text-align: left; font-weight: 500; }
    thead th { padding-bottom: 6px; color: var(--mute); font-size: 14px; }
    :is(th, td):not(:first-child) { width: 74px; text-align: center; }
    tbody tr { height: 41px; border-top: 1px solid var(--rule); }
    input[type='checkbox'] { width: 21px; height: 21px; accent-color: var(--api); cursor: pointer; vertical-align: middle; }
    .menu { min-height: 292px; padding: 16px; border-radius: 10px; background: var(--soft); font-size: 15.5px; }
    ul { display: grid; gap: 6px; margin-top: 12px; padding: 0; list-style: none; }
    li { padding: 6px 10px; border-left: 4px solid var(--api); border-radius: 4px; background: var(--panel); line-height: 1.3; }
    li span { display: block; color: var(--mute); font-size: 13px; }
    .none { border-color: var(--rule); color: var(--mute); }
    .slide { animation: slide .4s cubic-bezier(.2, 1.2, .4, 1); }
    .leave { animation: slide .2s ease-in reverse forwards; }
    @keyframes slide { from { opacity: 0; transform: translateX(-26px); } }
    @media (max-width: 600px) { .split { grid-template-columns: minmax(0, 1fr); } .menu { min-height: 0; } :is(th, td):not(:first-child) { width: 66px; } }
  `,
})
export class AccessScene {
  protected readonly t = inject(I18n).t;
  readonly marks = output<string[]>();
  protected readonly modules = MODULES;
  protected readonly actions = ALL;
  protected readonly roles = signal(ROLES);
  protected readonly index = signal(0);
  private readonly grants = computed(() => this.roles()[this.index()].grants);
  protected readonly menu = computed(() => menuFor(this.grants(), MODULES) as Text[]);

  protected has(module: string, action: Action): boolean {
    return can(this.grants(), module, action);
  }

  protected pick(index: number): void {
    this.index.set(index);
    this.marks.emit(["can(grants, module, 'view')"]);
  }

  protected flip(module: string, action: Action): void {
    this.roles.update((all) => all.map((r, i) => (i === this.index() ? { ...r, grants: toggle(r.grants, module, action) } : r)));
    this.marks.emit(action === 'view' ? ["=== 'view'", "[] : ['view']"] : ["['view'] : ['view', 'edit']"]);
  }
}
