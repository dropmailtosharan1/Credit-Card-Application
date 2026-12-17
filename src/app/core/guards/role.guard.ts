import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Role } from '../../shared/models/role.model';
import { SessionService } from '../../shared/services/session.service';
 
export const roleGuard = (requiredRole: Role): CanActivateFn => () => {
  const session = inject(SessionService);
  return session.role() === requiredRole ? true : inject(Router).createUrlTree(['/dashboard']);
};
 
 