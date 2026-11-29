import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { mensajeError } from '../../core/util';

@Component({
  selector: 'app-registro',
  imports: [FormsModule, RouterLink],
  template: `
    <main class="pagina">
      <form class="tarjeta" (ngSubmit)="registrar()">
        <h1>Crear cuenta</h1>
        <p class="gris">Estos datos se usarán en tus solicitudes ante la Municipalidad.</p>

        <div class="rejilla">
          <label>Tipo de persona *
            <select name="tipoPersona" [(ngModel)]="p.tipoPersona">
              <option value="NATURAL">Persona natural</option>
              <option value="JURIDICA">Persona jurídica</option>
            </select></label>

          @if (p.tipoPersona === 'NATURAL') {
            <label>Tipo de documento *
              <select name="tipoDocumento" [(ngModel)]="p.tipoDocumento">
                <option value="DNI">DNI</option><option value="CE">Carné de extranjería</option>
                <option value="PASAPORTE">Pasaporte</option></select></label>
            <label>N.º de documento *
              <input name="numeroDocumento" [(ngModel)]="p.numeroDocumento" maxlength="20"
                     placeholder="Ingrese su documento" /></label>
            <label>Nombres *
              <input name="nombres" [(ngModel)]="p.nombres" maxlength="120" /></label>
            <label>Apellidos *
              <input name="apellidos" [(ngModel)]="p.apellidos" maxlength="120" /></label>
          } @else {
            <label>RUC *
              <input name="ruc" [(ngModel)]="p.ruc" maxlength="11" inputmode="numeric" /></label>
            <label>Razón social *
              <input name="razonSocial" [(ngModel)]="p.razonSocial" maxlength="180" /></label>
          }

          <label>Correo electrónico *
            <input name="correo" type="email" [(ngModel)]="p.correo" placeholder="correo@ejemplo.com"
                   autocomplete="username" /></label>
          <label>Teléfono *
            <input name="telefono" type="tel" [(ngModel)]="p.telefono" maxlength="30"
                   placeholder="Ingrese su número de teléfono" /></label>
          <label class="ancho">Dirección
            <input name="direccion" [(ngModel)]="p.direccion" maxlength="250" /></label>
          <label>Contraseña * (mínimo 8 caracteres)
            <input name="password" type="password" [(ngModel)]="password" autocomplete="new-password" /></label>
          <label>Repite la contraseña *
            <input name="confirmar" type="password" [(ngModel)]="confirmar" autocomplete="new-password" /></label>
        </div>

        @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
        <div class="acciones">
          <a routerLink="/login" class="btn sec">Ya tengo cuenta</a>
          <button class="btn" type="submit" [disabled]="cargando()">
            {{ cargando() ? 'Creando…' : 'Crear cuenta' }}
          </button>
        </div>
      </form>
    </main>
  `,
  styles: `
    .pagina { min-height: 100vh; display: grid; place-items: center; padding: 24px; }
    .tarjeta { width: 100%; max-width: 720px; background: #fff; border: 1px solid var(--borde); border-radius: 16px; padding: 28px; }
    h1 { margin: 0 0 4px; } .gris { color: var(--gris); margin-top: 0; }
    .rejilla { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; margin: 18px 0; }
    .ancho { grid-column: 1 / -1; }
    label { display: flex; flex-direction: column; gap: 6px; font-size: .85rem; font-weight: 600; }
    input, select { padding: 9px 11px; border: 1px solid var(--borde); border-radius: 10px; font: inherit; font-weight: 400; background: #fff; }
    input:focus, select:focus { outline: 2px solid var(--azul); border-color: transparent; }
    .acciones { display: flex; justify-content: space-between; gap: 12px; }
    .btn.sec { background: #fff; color: var(--azul); border: 1px solid var(--azul); }
    .error { color: var(--error); }
  `,
})
export class RegistroPage {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private router = inject(Router);

  p = { tipoPersona: 'NATURAL', tipoDocumento: 'DNI', numeroDocumento: '', nombres: '', apellidos: '',
        ruc: '', razonSocial: '', correo: '', telefono: '', direccion: '' };
  password = '';
  confirmar = '';
  cargando = signal(false);
  error = signal('');

  private validar(): string | null {
    const p = this.p;
    const vacio = (s: string) => !s || !s.trim();
    if (p.tipoPersona === 'NATURAL') {
      if (vacio(p.numeroDocumento) || vacio(p.nombres) || vacio(p.apellidos))
        return 'Documento, nombres y apellidos son obligatorios';
      if (p.tipoDocumento === 'DNI' && !/^\d{8}$/.test(p.numeroDocumento.trim()))
        return 'El DNI debe tener 8 dígitos';
    } else if (!/^\d{11}$/.test(p.ruc.trim()) || vacio(p.razonSocial)) {
      return 'El RUC (11 dígitos) y la razón social son obligatorios';
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(p.correo.trim())) return 'Ingresa un correo válido';
    if (vacio(p.telefono)) return 'El teléfono es obligatorio';
    if (this.password.length < 8) return 'La contraseña debe tener al menos 8 caracteres';
    if (this.password !== this.confirmar) return 'Las contraseñas no coinciden';
    return null;
  }

  registrar() {
    this.error.set('');
    const falla = this.validar();
    if (falla) { this.error.set(falla); return; }

    const p = this.p;
    const natural = p.tipoPersona === 'NATURAL';
    const persona = {
      tipoPersona: p.tipoPersona,
      tipoDocumento: natural ? p.tipoDocumento : null,
      numeroDocumento: natural ? p.numeroDocumento.trim() : null,
      ruc: natural ? null : p.ruc.trim(),
      nombres: natural ? p.nombres.trim() : null,
      apellidos: natural ? p.apellidos.trim() : null,
      razonSocial: natural ? null : p.razonSocial.trim(),
      correo: p.correo.trim(),
      telefono: p.telefono.trim(),
      direccion: p.direccion.trim() || null,
    };

    this.cargando.set(true);
    this.api.registro(persona, this.password).subscribe({
      // Cuenta creada: se inicia sesión con los mismos datos
      next: () => this.auth.login(persona.correo, this.password).subscribe({
        next: () => this.router.navigate(['/inicio']),
        error: () => this.router.navigate(['/login']),
      }),
      error: (e) => { this.cargando.set(false); this.error.set(mensajeError(e)); },
    });
  }
}