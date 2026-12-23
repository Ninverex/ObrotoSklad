import { Routes } from '@angular/router';
import { roleGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./features/auth/login/login').then(m => m.Login) },
  { path: 'register', loadComponent: () => import('./features/auth/register/register').then(m => m.Register) },
  {
    path: 'products',
    canActivate: [roleGuard],
    loadComponent: () => import('./features/products/product').then(m => m.Products),
  },
  {
    path: 'customers',
    canActivate: [roleGuard],
    loadComponent: () => import('./features/customers/customer').then(m => m.Customers),
  },
  {
    path: 'warehouse',
    canActivate: [roleGuard],
    loadComponent: () => import('./features/warehouse/warehouse').then(m => m.Warehouse),
  },
  {
    path: 'orders',
    canActivate: [roleGuard],
    loadComponent: () => import('./features/orders/order').then(m => m.Orders),
  },
  { path: '', redirectTo: 'orders', pathMatch: 'full' },
  { path: '**', redirectTo: 'orders' },
];