import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./presentation/pages/funds-page/funds-page.component').then(
        (m) => m.FundsPageComponent,
      ),
  },
  {
    path: 'history',
    loadComponent: () =>
      import('./presentation/pages/history-page/history-page.component').then(
        (m) => m.HistoryPageComponent,
      ),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
