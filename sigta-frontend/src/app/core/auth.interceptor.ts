import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';
import { API_URL } from './config';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const s = auth.sesion();
  const esApiPrivada = req.url.startsWith(API_URL) && !req.url.startsWith(`${API_URL}/publico`);

  const peticion = s && esApiPrivada
    ? req.clone({ setHeaders: { Authorization: `Bearer ${s.token}` } })
    : req;

  return next(peticion).pipe(
    catchError((e: HttpErrorResponse) => {
      // Token vencido o inválido con sesión abierta: volver al login
      if (e.status === 401 && s) auth.cerrarSesion();
      return throwError(() => e);
    }),
  );
};