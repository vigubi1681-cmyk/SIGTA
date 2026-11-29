import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { SolicitudResumen } from '../../core/models';
import { ESTADOS_COLOR, aFecha, mensajeError } from '../../core/util';

@Component({
  selector: 'app-mis-tramites',
  imports: [DatePipe, FormsModule, RouterLink],
  template: `
    <header class="cab">
      <h1>Mis trámites</h1>
      <label>Estado
        <select [ngModel]="filtro()" (ngModelChange)="filtro.set($event)">
          <option value="">Todos</option>
          @for (e of estados; track e.codigo) { <option [value]="e.codigo">{{ e.nombre }}</option> }
        </select>
      </label>
    </header>

    @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
    @if (cargando()) { <p class="gris">Cargando…</p> }

    @if (!cargando() && visibles().length === 0) {
      <div class="vacio">
        <p>No tienes trámites{{ filtro() ? ' con ese estado' : ' todavía' }}.</p>
        <a class="btn" routerLink="/inicio">Iniciar un trámite</a>
      </div>
    }

    <div class="lista">
      @for (s of visibles(); track s.id) {
        <a class="fila" [routerLink]="['/mis-tramites', s.id]">
          <div>
            <strong>{{ s.codigoSolicitud }}</strong>
            <span class="gris"> · {{ s.nombreTramite }}</span>
            @if (s.nombreComercial) { <div class="gris">{{ s.nombreComercial }}</div> }
          </div>
          <div class="der">
            <span class="chip" [style.background]="color(s.estadoCodigo)">{{ s.estado }}</span>
            <small class="gris">{{ fecha(s.creadoEn) | date: 'dd/MM/yyyy' }}</small>
          </div>
        </a>
      }
    </div>
  `,
  styles: `
    .cab { display: flex; align-items: end; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
    h1 { margin: 0; font-size: 1.5rem; }
    label { font-size: .85rem; font-weight: 600; display: flex; flex-direction: column; gap: 4px; }
    select { padding: 8px 10px; border: 1px solid var(--borde); border-radius: 10px; font: inherit; background: #fff; }
    .lista { margin-top: 16px; display: flex; flex-direction: column; gap: 10px; }
    .fila {
      display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 14px 16px;
      background: #fff; border: 1px solid var(--borde); border-radius: 14px; color: inherit; text-decoration: none;
    }
    .fila:hover { border-color: var(--azul); }
    .der { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
    .chip { color: #fff; padding: 3px 12px; border-radius: 999px; font-size: .8rem; font-weight: 600; }
    .gris { color: var(--gris); }
    .error { color: var(--error); }
    .vacio { margin-top: 16px; padding: 32px; text-align: center; background: #fff; border: 1px dashed var(--borde); border-radius: 14px; }
  `,
})
export class MisTramitesPage {
  private api = inject(ApiService);

  solicitudes = signal<SolicitudResumen[]>([]);
  filtro = signal('');
  cargando = signal(true);
  error = signal('');

  estados = [
    { codigo: 'BORRADOR', nombre: 'Borrador' }, { codigo: 'PRESENTADA', nombre: 'Presentada' },
    { codigo: 'EN_REVISION', nombre: 'En revisión' }, { codigo: 'OBSERVADA', nombre: 'Observada' },
    { codigo: 'SUBSANADA', nombre: 'Subsanada' }, { codigo: 'DERIVADA', nombre: 'Derivada' },
    { codigo: 'APROBADA', nombre: 'Aprobada' }, { codigo: 'DENEGADA', nombre: 'Denegada' },
    { codigo: 'CANCELADA', nombre: 'Cancelada' },
  ];

  visibles = computed(() => {
    const f = this.filtro();
    return f ? this.solicitudes().filter((s) => s.estadoCodigo === f) : this.solicitudes();
  });

  fecha = aFecha;
  color = (c: string) => ESTADOS_COLOR[c] ?? '#5b6b86';

  constructor() {
    this.api.listar().subscribe({
      next: (d) => { this.solicitudes.set(d); this.cargando.set(false); },
      error: (e) => { this.error.set(mensajeError(e)); this.cargando.set(false); },
    });
  }
}