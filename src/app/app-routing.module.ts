import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { GuestGuard } from './core/guards/guest.guard';
import { Layout } from './layout/layout';

const routes: Routes = [
  {
    path: '',
    redirectTo: '/auth/login',
    pathMatch: 'full',
  },

  // Auth routes
  {
    path: 'auth',
    canActivate: [GuestGuard],
    loadChildren: () => import('./features/auth/auth-module').then((m) => m.AuthModule),
  },

  // App routes inside layout - protected by AuthGuard
  {
    path: 'dashboard',
    component: Layout,
    canActivate: [AuthGuard],
    children: [
      {
        path: '',
        loadChildren: () =>
          import('./features/dashboard/dashboard-module').then((m) => m.DashboardModule),
      },
    ],
  },

  {
    path: 'projects',
    component: Layout,
    canActivate: [AuthGuard],
    children: [
      {
        path: '',
        loadChildren: () =>
          import('./features/projects/projects-module').then((m) => m.ProjectsModule),
      },
    ],
  },

  {
    path: 'errors',
    component: Layout,
    canActivate: [AuthGuard],
    children: [
      {
        path: ':projectId',
        loadChildren: () => import('./features/errors/errors-module').then((m) => m.ErrorsModule),
      },
    ],
  },

  {
    path: 'notifications',
    component: Layout,
    canActivate: [AuthGuard],
    children: [
      {
        path: '',
        loadChildren: () =>
          import('./features/notifications/notifications-module').then(
            (m) => m.NotificationsModule,
          ),
      },
    ],
  },

  // Fallback - redirect to login
  { path: '**', redirectTo: '/auth/login' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
