import { Routes } from '@angular/router';
import { adminGuard, adminGuestGuard } from './core/admin.guard';
import { AdminDashboard } from './pages/admin/dashboard/admin-dashboard';
import { AdminLogin } from './pages/admin/login/admin-login';
import { AdminOrderDetail } from './pages/admin/orders/detail/admin-order-detail';
import { AdminOrders } from './pages/admin/orders/admin-orders';
import { AdminPoems } from './pages/admin/poems/admin-poems';
import { AdminProducts } from './pages/admin/products/admin-products';
import { AdminShell } from './pages/admin/shell/admin-shell';
import { ContactPage } from './pages/contact/contact';
import { HomePage } from './pages/home/home';
import { PoemDetailPage } from './pages/poetry/detail/poem-detail';
import { PoetryPage } from './pages/poetry/poetry';
import { ShopCategoryPage } from './pages/shop/category/shop-category';
import { ShopPage } from './pages/shop/shop';

export const routes: Routes = [
  {
    path: 'admin/login',
    canActivate: [adminGuestGuard],
    component: AdminLogin,
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    component: AdminShell,
    children: [
      { path: '', component: AdminDashboard },
      { path: 'products', component: AdminProducts },
      { path: 'poems', component: AdminPoems },
      { path: 'orders', component: AdminOrders },
      { path: 'orders/:id', component: AdminOrderDetail },
    ],
  },
  { path: '', component: HomePage },
  { path: 'poetry', component: PoetryPage },
  { path: 'poetry/:id', component: PoemDetailPage },
  { path: 'shop', component: ShopPage },
  { path: 'shop/:category', component: ShopCategoryPage },
  { path: 'contact', component: ContactPage },
  { path: '**', redirectTo: '' },
];
