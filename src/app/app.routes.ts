import { Routes } from '@angular/router';
import { authGuard } from './guards/auth-guard';
import { guestGuard } from './guards/guest-guard';

export const routes: Routes = [
  {
    path : "",
    loadComponent : () => import('../app/pages/task-list/task-list').then(c => c.TaskList),
    canActivate : [authGuard]
  }

  ,

  {
    path: 'auth',
    loadComponent: () => import('../app/pages/auth/auth').then(m => m.Auth),
    canActivate: [guestGuard]
  },


  {
    path : "add-task" ,
    loadComponent : () => import('../app/pages/task-form/task-form').then(c => c.TaskForm),
    canActivate : [authGuard]
  }

  ,

  {
    path : "task/:id" ,
    loadComponent : () => import('../app/pages/task-details/task-details').then(c => c.TaskDetails),
    canActivate : [authGuard]
  }

  ,

  {
    path : "**",
    redirectTo : ""
  }
];
