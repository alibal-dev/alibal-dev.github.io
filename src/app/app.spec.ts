import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { App } from './app';
import { routes } from './app.routes';
import { CvMenu } from './sections/cv-menu';
import { TicketDemo } from './sections/ticket-demo';

describe('App', () => {
  it('menüdeki her bağlantının ana sayfada karşılığı var', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const shell = TestBed.createComponent(App);
    await shell.whenStable();
    const ids = [...(shell.nativeElement as HTMLElement).querySelectorAll('nav a')].map((a) => a.getAttribute('href')!.split('#')[1]).filter(Boolean);
    const home = (await RouterTestingHarness.create('/')).routeNativeElement!;
    expect(home.querySelector('h1')?.getAttribute('aria-label')).toBe('Ali Bal');
    expect(ids.length).toBe(5);
    ids.forEach((id) => expect(home.querySelector('#' + id)).not.toBeNull());
  });

  it('açılış oynatılamazsa içeriği gizli bırakmaz', async () => {
    document.documentElement.classList.add('intro');
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    await RouterTestingHarness.create('/');
    expect(document.documentElement.classList.contains('intro')).toBe(false);
  });

  it('CV butonu dili sorar, Escape ile kapanır', async () => {
    const fixture = TestBed.createComponent(CvMenu);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    el.querySelector('button')!.click();
    await fixture.whenStable();
    expect([...el.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(['cv/Ali-Bal-CV-TR.pdf', 'cv/Ali-Bal-CV-EN.pdf']);
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();
    expect(el.querySelector('button')!.getAttribute('aria-expanded')).toBe('false');
  });

  it('bilet toplamını hesaplar ve ekran okuyucu tıklamasıyla bileti basar', async () => {
    const fixture = TestBed.createComponent(TicketDemo);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const seat = (id: string) => el.querySelector<HTMLButtonElement>(`[aria-label="Koltuk ${id}"]`)!;
    seat('A1').click();
    seat('D1').click();
    await fixture.whenStable();
    expect(el.querySelector('.total')?.textContent).toContain('1.100');
    el.querySelector<HTMLButtonElement>('.hold')!.click();
    await fixture.whenStable();
    expect(el.querySelector('.stub strong')?.textContent).toBe('A1 D1');
  });
});
