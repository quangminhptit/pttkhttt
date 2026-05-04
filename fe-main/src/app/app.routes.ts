import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'customer/login',
    loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'home',
    loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent),
    canActivate: [authGuard]
  },
  {
    path: 'order-management',
    loadComponent: () => import('./pages/order-management/order-management.component').then(m => m.OrderManagementComponent),
    canActivate: [authGuard]
  },
  {
    path: 'order-management/:id',
    loadComponent: () => import('./pages/order-management/order-detail.component').then(m => m.OrderDetailComponent),
    canActivate: [authGuard]
  },
  {
    path: 'take-order/:orderId',
    loadComponent: () => import('./pages/take-order/take-order.component').then(m => m.TakeOrderComponent),
    canActivate: [authGuard]
  },
  {
    path: '',
    redirectTo: '/home',
    pathMatch: 'full'
  }
];
