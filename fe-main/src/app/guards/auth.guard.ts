import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const employee = sessionStorage.getItem('employee');
  
  if (!employee) {
    router.navigate(['/login']);
    return false;
  }
  
  return true;
};

