import { Routes } from '@angular/router';
import { Home } from './sections/home';

export const routes: Routes = [
  { path: '', pathMatch: 'full', component: Home, title: 'Ali Bal | Full-Stack Developer, .NET ve Angular' },
  { path: 'tasarim', loadComponent: () => import('./sections/design-page').then((m) => m.DesignPage), title: 'Tasarım Denemeleri | Ali Bal' },
  { path: 'en', pathMatch: 'full', component: Home, title: 'Ali Bal | Full-Stack Developer, .NET and Angular' },
  { path: 'en/design', loadComponent: () => import('./sections/design-page').then((m) => m.DesignPage), title: 'Design Lab | Ali Bal' },
  { path: 'en/**', redirectTo: 'en' },
  { path: '**', redirectTo: '' },
];
