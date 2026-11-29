import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { SolicitudResumen } from '../../core/models';
import { ESTADOS_COLOR, aFecha, mensajeError } from '../../core/util';

@Component({
  selector: 'app-bandeja',
  imports: [DatePipe, FormsModule, RouterLink],
  template: `
    <h1>Bandeja de trámites</h1>
    <form class="filtros" (ngSubmit)="buscar()">
      <label>Estado
        <select name="estado" [(ngModel)]="estado" (ngModelChange)="buscar()">
          <option value="">Todos (sin borradores)</option>
          @for (e of estados; track e.codigo) { <option [value]="e.codigo">{{ e.nombre }}</option> }
        </select></label>
      <label>Buscar
        <input name="texto" [(ngModel)]="texto" placeholder="Código, solicitante o establecimiento" /></label>
      <button class="btn" type="submit">Buscar</button>
    </form>

    @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
    @if (cargando()) { <p class="gris">Cargando…</p> }
    @if (!cargando() && filas().length === 0) { <p class="gris">No hay trámites con esos filtros.</p> }

    <div class="lista">
      @for (s of filas(); track s.id) {
        <a class="fila" [routerLink]="['/bandeja', s.id]">
          <div>
            <strong>{{ s.codigoSolicitud }}</strong> <span class="gris">· {{ s.nombreTramite }}</span>
            <div class="gris">{{ s.solicitante }}@if (s.nombreComercial) { · {{ s.nombreComercial }} }</div>
            @if (s.areaActual) { <small class="gris">Área: {{ s.areaActual }}</small> }
          </div>
          <div class="der">
            <span class="chip" [style.background]="color(s.estadoCodigo)">{{ s.estado }}</span>
            <small class="gris">{{ fecha(s.fechaPresentacion ?? s.creadoEn) | date: 'dd/MM/yyyy' }}</small>
          </div>
        </a>
      }
    </div>
  `,
  styles: `
    h1 { margin: 0 0 16px; font-size: 1.5rem; } .gris { color: var(--gris); } .error { color: var(--error); }
    .filtros { display: flex; flex-wrap: wrap; gap: 12px; align-items: end; margin-bottom: 16px; }
    label { display: flex; flex-direction: column; gap: 4px; font-size: .85rem; font-weight: 600; }
    input, select { padding: 8px 10px; border: 1px solid var(--borde); border-radius: 10px; font: inherit; background: #fff; min-width: 220px; }
    .lista { display: flex; flex-direction: column; gap: 10px; }
    .fila { display: flex; justify-content: space-between; gap: 12px; padding: 14px 16px; background: #fff;
            border: 1px solid var(--borde); border-radius: 14px; color: inherit; text-decoration: none; }
    .fila:hover { border-color: var(--azul); }
    .der { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
    .chip { color: #fff; padding: 3px 12px; border-radius: 999px; font-size: .8rem; font-weight: 600; }
  `,
})
export class BandejaPage {
  private api = inject(ApiService);
  filas = signal<SolicitudResumen[]>([]);
  cargando = signal(false);
  error = signal('');
  estado = 'PRESENTADA';
  texto = '';

  estados = [
    { codigo: 'PRESENTADA', nombre: 'Presentada' }, { codigo: 'EN_REVISION', nombre: 'En revisión' },
    { codigo: 'OBSERVADA', nombre: 'Observada' }, { codigo: 'SUBSANADA', nombre: 'Subsanada' },
    { codigo: 'DERIVADA', nombre: 'Derivada' }, { codigo: 'APROBADA', nombre: 'Aprobada' },
    { codigo: 'DENEGADA', nombre: 'Denegada' }, { codigo: 'CANCELADA', nombre: 'Cancelada' },
  ];

  fecha = aFecha;
  color = (c: string) => ESTADOS_COLOR[c] ?? '#5b6b86';

  constructor() { this.buscar(); }

  buscar() {
    this.cargando.set(true);
    this.error.set('');
    this.api.listar(this.estado || undefined, this.texto.trim() || undefined).subscribe({
      next: (d) => { this.filas.set(d); this.cargando.set(false); },
      error: (e) => { this.error.set(mensajeError(e)); this.cargando.set(false); },
    });
  }
}