import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { Icono } from '../../shared/icono';

@Component({
  selector: 'app-login',
  imports: [FormsModule, Icono],
  template: `
    <div class="pantalla">
      <section class="marca">
        <span class="escudo">S</span>
        <h1>SIGTA</h1>
        <p>Sistema de Gestión de Trámites Administrativos</p>
        <p class="muni">Municipalidad Distrital de Chorrillos</p>
      </section>

      <section class="formulario">
        <form (ngSubmit)="entrar()" class="tarjeta">
          <h2>Iniciar sesión</h2>
          <label>Correo electrónico
            <input name="correo" type="email" [(ngModel)]="correo" required autocomplete="username"
                   placeholder="correo@ejemplo.com" />
          </label>
          <label>Contraseña
            <input name="password" type="password" [(ngModel)]="password" required
                   autocomplete="current-password" placeholder="Ingrese su contraseña" />
          </label>
          @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
          <button class="btn" type="submit" [disabled]="cargando()">
            {{ cargando() ? 'Ingresando…' : 'Ingresar' }}
          </button>
          <p class="aviso">¿No tienes cuenta? <a routerLink="/registro">Regístrate</a></p>
          <p class="aviso"><app-icono nombre="info" [tamano]="16" />
            Plataforma de trámites de la Municipalidad distrital de Chorrillos.</p>
        </form>
      </section>
    </div>
  `,
  styles: `
    .pantalla { min-height: 100vh; display: grid; grid-template-columns: 1fr 1fr; }
    .marca {
      background: linear-gradient(160deg, var(--azul-oscuro), #1456b8); color: #fff;
      display: flex; flex-direction: column; justify-content: center; padding: 48px;
    }
    .escudo {
      width: 64px; height: 64px; border-radius: 50%; background: #f5c542; color: var(--azul-oscuro);
      display: grid; place-items: center; font-size: 1.6rem; font-weight: 800; margin-bottom: 16px;
    }
    h1 { margin: 0; font-size: 2.4rem; }
    .marca p { margin: 8px 0 0; opacity: .9; }
    .muni { font-weight: 600; }
    .formulario { display: grid; place-items: center; padding: 24px; }
    .tarjeta {
      width: 100%; max-width: 380px; background: #fff; border: 1px solid var(--borde);
      border-radius: 16px; padding: 28px; display: flex; flex-direction: column; gap: 14px;
    }
    h2 { margin: 0 0 4px; }
    label { display: flex; flex-direction: column; gap: 6px; font-size: .9rem; font-weight: 600; }
    input {
      padding: 10px 12px; border: 1px solid var(--borde); border-radius: 10px; font: inherit; font-weight: 400;
    }
    input:focus { outline: 2px solid var(--azul); border-color: transparent; }
    .error { margin: 0; color: var(--error); font-size: .9rem; }
    .aviso { display: flex; gap: 8px; margin: 0; color: var(--gris); font-size: .8rem; }
    @media (max-width: 760px) {
      .pantalla { grid-template-columns: 1fr; }
      .marca { padding: 28px 24px; }
    }
  `,
})
export class LoginPage {
  private auth = inject(AuthService);
  private router = inject(Router);

  correo = '';
  password = '';
  cargando = signal(false);
  error = signal('');

  entrar() {
    this.error.set('');
    this.cargando.set(true);
    this.auth.login(this.correo, this.password).subscribe({
      next: () => this.router.navigate(['/inicio']),
      error: (e) => {
        this.cargando.set(false);
        this.error.set(
          e.status === 401 ? 'Correo o contraseña incorrectos'
          : e.error?.mensaje ?? 'No se pudo conectar con el servidor');
      },
    });
  }
}