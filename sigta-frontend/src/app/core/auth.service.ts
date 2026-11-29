import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { API_URL } from './config';

export interface Sesion {
  token: string;
  rol: string;
  usuarioId: number;
  personaId: number | null;
  exp: number; // segundos (formato JWT)
}

const CLAVE = 'sigta.token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private _sesion = signal<Sesion | null>(this.recuperar());
  readonly sesion = this._sesion.asReadonly();
  readonly autenticado = computed(() => {
    const s = this._sesion();
    return !!s && s.exp * 1000 > Date.now();
  });

    readonly correo = signal<string>(this.leerCorreo());

  login(correo: string, password: string) {
    return this.http
      .post<{ token: string; correo: string }>(`${API_URL}/auth/login`, { correo, password })
      .pipe(tap((r) => {
        this.guardar(r.token);
        try { sessionStorage.setItem('sigta.correo', r.correo); } catch { /* sin storage */ }
        this.correo.set(r.correo);
      }));
  }

  private leerCorreo(): string {
    try { return sessionStorage.getItem('sigta.correo') ?? ''; } catch { return ''; }
  }

  cerrarSesion() {
    this._sesion.set(null);
    try { sessionStorage.removeItem(CLAVE); } catch { /* sin storage */ }
    this.router.navigate(['/login']);
  }

  tieneRol(...roles: string[]) {
    const s = this._sesion();
    return !!s && roles.includes(s.rol);
  }

  private guardar(token: string) {
    try { sessionStorage.setItem(CLAVE, token); } catch { /* sin storage */ }
    this._sesion.set(this.decodificar(token));
  }

  private recuperar(): Sesion | null {
    try {
      const t = sessionStorage.getItem(CLAVE);
      if (!t) return null;
      const s = this.decodificar(t);
      return s.exp * 1000 > Date.now() ? s : null;
    } catch {
      return null;
    }
  }

  // Solo lee los datos del token para mostrar menús; la seguridad real la valida el backend
  private decodificar(token: string): Sesion {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const p = JSON.parse(atob(payload));
    return { token, rol: p.rol, usuarioId: p.uid, personaId: p.pid ?? null, exp: p.exp };
  }
}