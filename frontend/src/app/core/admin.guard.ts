import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AdminAuth } from '../services/admin-auth';

export const adminGuard: CanActivateFn = () => {
  const auth = inject(AdminAuth);
  const router = inject(Router);

  if (!auth.isLoggedIn()) {
    return router.createUrlTree(['/admin/login']);
  }

  return auth.verifySession().pipe(
    map((ok) => (ok ? true : router.createUrlTree(['/admin/login']))),
  );
};

export const adminGuestGuard: CanActivateFn = () => {
  const auth = inject(AdminAuth);
  const router = inject(Router);
  if (auth.isLoggedIn()) {
    return router.createUrlTree(['/admin']);
  }
  return true;
};
