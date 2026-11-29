import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { Verificacion } from '../../core/models';
import { aFecha } from '../../core/util';

const COLORES: Record<string, string> = {
  VIGENTE: '#1b7f3b', VENCIDO: '#b26a00', SUSPENDIDO: '#b26a00', REVOCADO: '#b00020',
};

@Component({
  selector: 'app-verificar',
  imports: [DatePipe],
  template: `
    <main class="pagina">
      <section class="tarjeta">
        <p class="entidad">Municipalidad Distrital de Chorrillos</p>
        <h1>Verificación de documento</h1>

        @if (cargando()) { <p class="gris">Verificando…</p> }

        @if (doc(); as d) {
          <p class="estado" [style.background]="color(d.estado)">{{ d.estado }}</p>
          <dl>
            <dt>N.º de documento</dt><dd>{{ d.numeroDocumento }}</dd>
            <dt>Tipo</dt><dd>{{ tipo(d.tipoDocumento) }}</dd>
            <dt>Titular</dt><dd>{{ d.titular }}</dd>
            @if (d.nombreComercial) { <dt>Establecimiento</dt><dd>{{ d.nombreComercial }}</dd> }
            @if (d.direccionEstablecimiento) { <dt>Dirección</dt><dd>{{ d.direccionEstablecimiento }}</dd> }
            <dt>Emisión</dt><dd>{{ fecha(d.fechaEmision) | date: 'dd/MM/yyyy' }}</dd>
            <dt>Vigente hasta</dt>
            <dd>{{ d.fechaVencimiento ? (fecha(d.fechaVencimiento) | date: 'dd/MM/yyyy') : 'Sin fecha de vencimiento' }}</dd>
          </dl>
        }

        @if (noValido()) {
          <p class="estado" style="background:#b00020">NO VÁLIDO</p>
          <p>No se encontró un documento con este código. Verifica que el QR sea el del documento original.</p>
        }

        <p class="aviso">Plataforma de demostración académica. No es un canal oficial de la Municipalidad.</p>
      </section>
    </main>
  `,
  styles: `
    .pagina { min-height: 100vh; display: grid; place-items: center; padding: 20px; }
    .tarjeta { width: 100%; max-width: 480px; background: #fff; border: 1px solid var(--borde); border-radius: 16px; padding: 24px; }
    .entidad { margin: 0; color: var(--gris); font-size: .85rem; } h1 { margin: 4px 0 16px; font-size: 1.4rem; }
    .estado { color: #fff; text-align: center; font-weight: 700; padding: 10px; border-radius: 10px; letter-spacing: .05em; }
    dl { display: grid; grid-template-columns: max-content 1fr; gap: 8px 16px; }
    dt { font-weight: 600; color: var(--gris); } dd { margin: 0; }
    .gris { color: var(--gris); } .aviso { margin-top: 20px; font-size: .8rem; color: var(--gris); }
  `,
})
export class VerificarPage {
  private api = inject(ApiService);
  doc = signal<Verificacion | null>(null);
  cargando = signal(true);
  noValido = signal(false);

  fecha = aFecha;
  color = (e: string) => COLORES[e] ?? '#5b6b86';
  tipo = (t: string) => t.replace(/_/g, ' ').toLowerCase().replace(/^./, (c) => c.toUpperCase());

  constructor() {
    const token = inject(ActivatedRoute).snapshot.paramMap.get('token') ?? '';
    this.api.verificar(token).subscribe({
      next: (d) => { this.doc.set(d); this.cargando.set(false); },
      error: () => { this.noValido.set(true); this.cargando.set(false); },
    });
  }
}