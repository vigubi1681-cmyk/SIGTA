import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { Icono } from '../shared/icono';

const ROLES: Record<string, string> = {
  CIUDADANO: 'Ciudadano',
  MESA_PARTES: 'Mesa de partes',
  EVALUADOR: 'Evaluador',
  ADMINISTRADOR: 'Administrador',
};

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icono],
  template: `
    <div class="app">
      <aside class="lateral">
        <div class="marca">
          <span class="escudo">S</span>
          <span class="nombre">Municipalidad Distrital<br /><strong>de Chorrillos</strong></span>
        </div>
        <nav>
          @for (i of items(); track i.ruta) {
            <a [routerLink]="i.ruta" routerLinkActive="activo">
              <app-icono [nombre]="i.icono" /><span>{{ i.texto }}</span>
            </a>
          }
        </nav>
        <button class="salir" type="button" (click)="auth.cerrarSesion()">
          <app-icono nombre="logout" /><span>Cerrar sesión</span>
        </button>
      </aside>

      <header class="superior">
        <span class="usuario"><app-icono nombre="user" [tamano]="18" /> {{ etiquetaRol() }}</span>
      </header>

      <main class="contenido"><router-outlet /></main>
    </div>
  `,
  styles: `
    .app { display: grid; grid-template-columns: 240px 1fr; grid-template-rows: 64px 1fr; min-height: 100vh; }
    .lateral {
      grid-row: 1 / 3; background: var(--azul-oscuro); color: #fff;
      display: flex; flex-direction: column; padding: 16px 12px;
    }
    .marca { display: flex; align-items: center; gap: 10px; padding: 4px 8px 24px; }
    .escudo {
      width: 40px; height: 40px; border-radius: 50%; background: #f5c542; color: var(--azul-oscuro);
      display: grid; place-items: center; font-weight: 800; flex: none;
    }
    .nombre { font-size: .8rem; line-height: 1.25; }
    nav { display: flex; flex-direction: column; gap: 4px; flex: 1; }
    nav a, .salir {
      display: flex; align-items: center; gap: 12px; padding: 12px; border-radius: 10px;
      color: #dbe6fb; text-decoration: none; background: none; border: 0; width: 100%; text-align: left;
    }
    nav a:hover, .salir:hover { background: rgba(255, 255, 255, .08); }
    nav a.activo { background: var(--azul); color: #fff; font-weight: 600; }
    .salir { border-top: 1px solid rgba(255, 255, 255, .15); border-radius: 0 0 10px 10px; margin-top: 8px; }
    .superior {
      display: flex; align-items: center; justify-content: flex-end; padding: 0 24px;
      background: #fff; border-bottom: 1px solid var(--borde);
    }
    .usuario {
      display: inline-flex; align-items: center; gap: 8px; padding: 6px 14px;
      background: var(--azul-claro); border-radius: 999px; font-size: .9rem; font-weight: 600;
    }
    .contenido { padding: 24px; }
    @media (max-width: 760px) {
      .app { grid-template-columns: 64px 1fr; }
      .nombre, nav a span, .salir span { display: none; }
      .marca { justify-content: center; padding-inline: 0; }
      nav a, .salir { justify-content: center; }
      .contenido { padding: 16px; }
    }
  `,
})
export class Layout {
  auth = inject(AuthService);
  etiquetaRol = computed(() => ROLES[this.auth.sesion()?.rol ?? ''] ?? '');

  items = computed(() =>
    this.auth.tieneRol('CIUDADANO')
      ? [
          { ruta: '/inicio', texto: 'Inicio', icono: 'home' },
          { ruta: '/mis-tramites', texto: 'Mis trámites', icono: 'file' },
          { ruta: '/notificaciones', texto: 'Notificaciones', icono: 'bell' },
          { ruta: '/perfil', texto: 'Perfil', icono: 'user' },
        ]
      : [
          { ruta: '/inicio', texto: 'Inicio', icono: 'home' },
          { ruta: '/bandeja', texto: 'Bandeja', icono: 'file' },
          { ruta: '/perfil', texto: 'Perfil', icono: 'user' },
        ],
  );
}