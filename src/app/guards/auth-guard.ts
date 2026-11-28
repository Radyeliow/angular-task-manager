import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { TaskServices } from '../services/task-services';

export const authGuard: CanActivateFn = (route, state) => {
  const taskService = inject(TaskServices);
  const router = inject(Router);
  if (taskService.currentUser()){
    return true;
  }
  router.navigate(['/auth']);
  return false;
};
