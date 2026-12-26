import { Routes } from '@angular/router';
import { Home } from './sections/home';

export const routes: Routes = [
  { path: '', pathMatch: 'full', component: Home, title: 'Ali Bal | Full-stack Geliştirici, .NET ve Angular' },
  { path: 'tasarim', loadComponent: () => import('./sections/design-page').then((m) => m.DesignPage), title: 'Tasarım denemeleri | Ali Bal' },
  { path: '**', redirectTo: '' },
];
