import { Routes } from '@angular/router';
import { roleGuard } from './core/guards/role.guard';
 
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/components/dashboard.component').then(m => m.DashboardComponent),
  },
  {
    path: 'accounts',
    canActivate: [roleGuard('user')],
    loadComponent: () => import('./features/accounts/components/accounts.component').then(m => m.AccountsComponent),
  },
  {
    path: 'cards',
    canActivate: [roleGuard('user')],
    loadComponent: () => import('./features/cards/components/cards.component').then(m => m.CardsComponent),
  },
  {
    path: 'transactions',
    canActivate: [roleGuard('user')],
    loadComponent: () => import('./features/transactions/components/transactions.component').then(m => m.TransactionsComponent),
  },
  {
    path: 'reports',
    canActivate: [roleGuard('user')],
    loadComponent: () => import('./features/reports/components/reports.component').then(m => m.ReportsComponent),
  },
  {
    path: 'bill-pay',
    canActivate: [roleGuard('user')],
    loadComponent: () => import('./features/bill-pay/components/bill-pay.component').then(m => m.BillPayComponent),
  },
  {
    path: 'admin',
    canActivate: [roleGuard('admin')],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'users' },
      {
        path: 'users',
        loadChildren: () => import('./features/users/users-routing').then(m => m.USERS_ROUTES),
      },
      {
        path: 'inventory',
        loadComponent: () => import('./features/inventory/components/inventory.component').then(m => m.InventoryComponent),
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
 
 