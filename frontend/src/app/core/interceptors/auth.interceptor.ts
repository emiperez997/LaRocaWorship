import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { ToastService } from 'angular-toastify';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../services/auth/auth.service';

const PUBLIC_AUTH_ENDPOINTS = ['/auth/login', '/auth/register'];

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const base = environment.backendUrl;
  if (req.url !== base && !req.url.startsWith(base + '/')) {
    return next(req);
  }

  const authService = inject(AuthService);
  const toastService = inject(ToastService);
  const token = authService.getToken();

  const authReq =
    token && !req.headers.has('Authorization')
      ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : req;

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      const isPublicAuth = PUBLIC_AUTH_ENDPOINTS.some((path) =>
        req.url.endsWith(path),
      );

      if (error.status === 401 && !isPublicAuth) {
        authService.logout();
      } else if (error.status === 0 || error.status >= 500) {
        toastService.error('Error del servidor. Intenta nuevamente más tarde.');
      }

      return throwError(() => error);
    }),
  );
};
