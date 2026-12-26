import { Routes } from '@angular/router';
import { Home } from './sections/home';

export const routes: Routes = [
  { path: '', pathMatch: 'full', component: Home, title: 'Ali Bal | Full-stack Geliştirici, .NET ve Angular' },
  // Tasarım denemeleri eskiden ayrı sayfadaydı.
  { path: 'tasarim', redirectTo: '/#design' },
  { path: 'en', pathMatch: 'full', component: Home, title: 'Ali Bal | Full-stack Developer, .NET and Angular' },
  { path: 'en/**', redirectTo: 'en' },
  { path: '**', redirectTo: '' },
];
