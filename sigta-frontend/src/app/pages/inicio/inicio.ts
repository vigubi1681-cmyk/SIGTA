import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { Icono } from '../../shared/icono';

@Component({
  selector: 'app-inicio',
  imports: [RouterLink, Icono],
  template: `
    <section class="banner">
      <h1>Realiza tus trámites<br />de manera fácil y segura</h1>
      <p>Municipalidad Distrital de Chorrillos</p>
    </section>

    @if (auth.tieneRol('CIUDADANO')) {
      <section class="panel">
        <h2><span class="barra"></span>Selecciona el trámite que deseas realizar</h2>
        <div class="tarjetas">
          @for (t of tramites; track t.ruta) {
            <article class="tarjeta">
              <span class="icono"><app-icono [nombre]="t.icono" [tamano]="48" /></span>
              <h3>{{ t.titulo }}</h3>
              <p>{{ t.texto }}</p>
              <a class="btn" [routerLink]="t.ruta">Iniciar solicitud <app-icono nombre="arrow" [tamano]="16" /></a>
            </article>
          }
        </div>
      </section>
    } @else {
      <section class="panel">
        <h2><span class="barra"></span>Bandeja de trámites</h2>
        <a class="btn" routerLink="/bandeja">Ir a la bandeja de trámites</a>
      </section>
    }

    <aside class="recuerda">
      <app-icono nombre="info" />
      <div>
        <strong>Recuerda:</strong>
        Este portal es una plataforma de demostración académica y no constituye un canal oficial de la Municipalidad.
      </div>
    </aside>
  `,
  styles: `
    .banner {
      color: #fff; padding: 36px 32px; border-radius: 16px;
      background: linear-gradient(120deg, var(--azul-oscuro) 0%, #1456b8 60%, #5aa0e6 100%);
    }
    .banner h1 { margin: 0 0 8px; font-size: clamp(1.4rem, 3vw, 2.2rem); line-height: 1.2; }
    .banner p { margin: 0; opacity: .9; }
    .panel { margin-top: 20px; background: #fff; border: 1px solid var(--borde); border-radius: 16px; padding: 20px; }
    h2 { display: flex; align-items: center; gap: 10px; margin: 0 0 16px; font-size: 1.1rem; }
    .barra { width: 5px; height: 22px; background: var(--azul); border-radius: 3px; }
    .tarjetas { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }
    .tarjeta {
      border: 1px solid var(--borde); border-radius: 14px; padding: 20px 16px; text-align: center;
      display: flex; flex-direction: column; align-items: center; gap: 8px;
    }
    .icono {
      width: 84px; height: 84px; display: grid; place-items: center;
      background: var(--azul-claro); color: var(--azul); border-radius: 50%;
    }
    h3 { margin: 6px 0 0; font-size: 1.05rem; }
    .tarjeta p { margin: 0 0 8px; color: var(--gris); font-size: .9rem; flex: 1; }
    .gris { color: var(--gris); margin: 0; }
    .recuerda {
      margin-top: 20px; display: flex; gap: 12px; align-items: flex-start; padding: 14px 18px;
      background: var(--azul-claro); border: 1px solid var(--borde); border-radius: 14px;
      color: var(--azul-oscuro); font-size: .9rem;
    }
  `,
})
export class InicioPage {
  auth = inject(AuthService);

  tramites = [
    { ruta: '/tramites/licencia', icono: 'store', titulo: 'Licencia de Funcionamiento',
      texto: 'Autoriza el funcionamiento de tu negocio o establecimiento.' },
    { ruta: '/tramites/anuncio', icono: 'cartel', titulo: 'Autorización de Anuncios Publicitarios',
      texto: 'Solicita permiso para colocar elementos de publicidad exterior.' },
    { ruta: '/tramites/duplicado', icono: 'sello', titulo: 'Duplicado de Licencia de Funcionamiento',
      texto: 'Solicita un duplicado de tu licencia.' },
  ];
}