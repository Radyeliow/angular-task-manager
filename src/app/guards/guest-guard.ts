import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { TaskServices } from '../services/task-services';

export const guestGuard: CanActivateFn = (route, state) => {
  const taskService = inject(TaskServices);
  const router = inject(Router);

  // ✅ إذا كان زائراً غير مسجل، اسمح له بالدخول لصفحة التسجيل
  if (!taskService.currentUser()) {
    return true;
  }

  // ⛔ إذا كان مسجلاً بالفعل، امنعه وأعده للوحة المهام الرئيسية
  return router.createUrlTree(['/']);
};
