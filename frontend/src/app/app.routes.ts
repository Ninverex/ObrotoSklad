import { Routes } from '@angular/router';
import { roleGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    title: 'Logowanie | ObrotoSkład',
    loadComponent: () => import('./features/auth/login/login').then(m => m.Login),
  },
  {
    path: 'register',
    title: 'Rejestracja | ObrotoSkład',
    loadComponent: () => import('./features/auth/register/register').then(m => m.Register),
  },
  {
    path: '',
    canActivate: [roleGuard],
    loadComponent: () => import('./shared/shell').then(m => m.Shell),
    children: [
      {
        path: 'orders',
        title: 'Zamówienia | ObrotoSkład',
        canActivate: [roleGuard],
        loadComponent: () => import('./features/orders/order').then(m => m.Orders),
      },
      {
        path: 'orders/:id',
        title: 'Zamówienie | ObrotoSkład',
        canActivate: [roleGuard],
        loadComponent: () => import('./features/orders/order-details').then(m => m.OrderDetail),
      },
      {
        path: 'invoices',
        title: 'Faktury | ObrotoSkład',
        canActivate: [roleGuard],
        loadComponent: () => import('./features/invoices/invoices').then(m => m.Invoices),
      },
      {
        path: 'invoices/:id',
        title: 'Faktura | ObrotoSkład',
        canActivate: [roleGuard],
        loadComponent: () => import('./features/invoices/invoice-details').then(m => m.InvoiceDetail),
      },
      {
        path: 'warehouse',
        title: 'Magazyn | ObrotoSkład',
        canActivate: [roleGuard],
        loadComponent: () => import('./features/warehouse/warehouse').then(m => m.Warehouse),
      },
      {
        path: 'products',
        title: 'Produkty | ObrotoSkład',
        canActivate: [roleGuard],
        loadComponent: () => import('./features/products/product').then(m => m.Products),
      },
      {
        path: 'customers',
        title: 'Klienci | ObrotoSkład',
        canActivate: [roleGuard],
        loadComponent: () => import('./features/customers/customer').then(m => m.Customers),
      },
      { path: '', redirectTo: 'orders', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: 'orders' },
];
