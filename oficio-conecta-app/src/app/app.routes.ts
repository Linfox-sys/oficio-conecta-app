import { Routes } from '@angular/router';
import { Home } from './components/pages/home/home';
import { AdminLayout } from './components/layout/admin-layout/admin-layout';
import { AdminHome } from './components/pages/admin-home/admin-home';
import { Login } from './components/users/login/login';
import { CrudUsers } from './components/users/crud-users/crud-users';
import { CrudServices } from './components/services/crud-services/crud-services';
import { CrudRequests } from './components/requests/crud-requests/crud-requests';

export const routes: Routes = [
  { path: 'inicio', component: Home },
  { path: 'servicios', loadComponent: () => import('./components/services/service-catalog/service-catalog').then(m => m.ServiceCatalog) },
  { path: 'login', component: Login },
  { path: 'administracion', component: AdminLayout,
    children: [
  { path: 'inicio', component: AdminHome },
  { path: 'usuarios', component: CrudUsers },
  { path: 'servicios', component: CrudServices },
  { path: 'solicitudes', component: CrudRequests },
  { path: '', redirectTo: 'inicio', pathMatch: 'full' }
]
  },
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },
  { path: '**', redirectTo: 'inicio' }
];
