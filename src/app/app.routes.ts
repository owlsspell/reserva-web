import { Routes } from '@angular/router';
import { NotFoundComponent } from './features/not-found/not-found';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/not-found/not-found').then(m => m.NotFoundComponent), // Placeholder until catalog feature is built 
  },
  {
    path: '**',
    component: NotFoundComponent,
  },
];

