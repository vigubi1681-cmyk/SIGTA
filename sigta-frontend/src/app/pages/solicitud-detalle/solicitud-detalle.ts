import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { Adjunto, Documento, Historial, SolicitudDetalle } from '../../core/models';
import { ESTADOS_COLOR, aFecha, mensajeError } from '../../core/util';

@Component({
  selector: 'app-solicitud-detalle',
  imports: [DatePipe, FormsModule, RouterLink],
  template: `
    <nav class="miga"><a routerLink="/mis-tramites">Mis trámites</a> / {{ s()?.['codigoSolicitud'] }}</nav>
    @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
    @if (aviso()) { <p class="ok" role="status">{{ aviso() }}</p> }

    @if (s(); as sol) {
      <header class="cab">
        <div>
          <h1>{{ sol['nombreTramite'] }}</h1>
          <p class="gris">{{ sol['codigoSolicitud'] }}</p>
        </div>
        <span class="chip" [style.background]="color(sol['estadoCodigo'])">{{ sol['estado'] }}</span>
      </header>

      <section class="tarjeta">
        <h2>Datos</h2>
        <dl>
          <dt>Solicitante</dt><dd>{{ sol['solicitante'] }}</dd>
          @if (sol['nombreComercial']) {
            <dt>Establecimiento</dt><dd>{{ sol['nombreComercial'] }} — {{ sol['direccionEstablecimiento'] }}</dd>
          }
          @if (sol['areaActual']) { <dt>Área actual</dt><dd>{{ sol['areaActual'] }}</dd> }
          @if (sol['tipoElemento']) {
            <dt>Anuncio</dt><dd>{{ sol['tipoElemento'] }} · {{ sol['altoM'] }} × {{ sol['anchoM'] }} m</dd>
          }
          @if (sol['numeroLicenciaDeclarado']) {
            <dt>Licencia declarada</dt><dd>{{ sol['numeroLicenciaDeclarado'] }} ({{ sol['motivo'] }})</dd>
          }
          <dt>Creada</dt><dd>{{ fecha(sol['creadoEn']) | date: 'dd/MM/yyyy HH:mm' }}</dd>
          @if (sol['fechaPresentacion']) {
            <dt>Presentada</dt><dd>{{ fecha(sol['fechaPresentacion']) | date: 'dd/MM/yyyy HH:mm' }}</dd>
          }
        </dl>
      </section>

      @if (documento(); as doc) {
        <section class="tarjeta destaca">
          <h2>Documento emitido</h2>
          <p><strong>{{ doc.numeroDocumento }}</strong> · {{ doc.estado }}</p>
          @if (doc.tienePdf) {
            <button class="btn" type="button" (click)="bajarDocumento(doc)">Descargar PDF</button>
          }
        </section>
      }

      <section class="tarjeta">
        <h2>Acciones</h2>
        @if (sol['estadoCodigo'] === 'BORRADOR') {
          <button class="btn" type="button" (click)="presentar()" [disabled]="trabajando()">Presentar solicitud</button>
        }
        @if (sol['estadoCodigo'] === 'OBSERVADA') {
          <label>Respuesta a la observación
            <textarea rows="3" [(ngModel)]="comentario"></textarea></label>
          <button class="btn" type="button" (click)="subsanar()" [disabled]="trabajando()">Enviar subsanación</button>
        }
        @if (puedeCancelar(sol['estadoCodigo'])) {
          <button class="btn sec" type="button" (click)="cancelar()" [disabled]="trabajando()">Cancelar trámite</button>
        }
        @if (sol['estadoCodigo'] !== 'BORRADOR' && sol['estadoCodigo'] !== 'OBSERVADA' && !puedeCancelar(sol['estadoCodigo'])) {
          <p class="gris">No hay acciones disponibles en este estado.</p>
        }
      </section>

      <section class="tarjeta">
        <h2>Adjuntos</h2>
        @if (adjuntos().length === 0) { <p class="gris">Sin archivos adjuntos.</p> }
        <ul class="lista">
          @for (a of adjuntos(); track a.id) {
            <li>
              <span>{{ a.tipoDocumento }} — {{ a.nombreArchivo }}
                <small class="gris">· {{ a.estadoRevision }}</small>
                @if (a.observacionRevision) { <em class="gris"> ({{ a.observacionRevision }})</em> }
              </span>
              <button class="enlace" type="button" (click)="bajarAdjunto(a)">Descargar</button>
            </li>
          }
        </ul>
      </section>

      <section class="tarjeta">
        <h2>Historial</h2>
        <ol class="linea">
          @for (h of historial(); track h.id) {
            <li>
              <strong>{{ h.estadoNuevo }}</strong>
              <small class="gris"> · {{ fecha(h.registradoEn) | date: 'dd/MM/yyyy HH:mm' }}</small>
              @if (h.areaDestino) { <div class="gris">Derivada a: {{ h.areaDestino }}</div> }
              @if (h.comentario) { <div>{{ h.comentario }}</div> }
            </li>
          }
        </ol>
      </section>
    }
  `,
  styles: `
    .miga { font-size: .85rem; color: var(--gris); } .miga a { color: var(--azul); text-decoration: none; }
    .cab { display: flex; justify-content: space-between; align-items: start; gap: 12px; margin: 8px 0 16px; }
    h1 { margin: 0; font-size: 1.5rem; } .gris { color: var(--gris); }
    .chip { color: #fff; padding: 4px 14px; border-radius: 999px; font-weight: 600; font-size: .85rem; }
    .tarjeta { background: #fff; border: 1px solid var(--borde); border-radius: 16px; padding: 20px; margin-bottom: 16px; }
    .destaca { border-color: #1b7f3b; background: #f1faf4; }
    h2 { margin: 0 0 12px; font-size: 1.05rem; }
    dl { display: grid; grid-template-columns: max-content 1fr; gap: 6px 16px; margin: 0; }
    dt { font-weight: 600; color: var(--gris); } dd { margin: 0; }
    .lista { list-style: none; padding: 0; margin: 0; } .lista li { display: flex; justify-content: space-between; gap: 12px; padding: 8px 0; border-bottom: 1px solid var(--borde); }
    .enlace { background: none; border: 0; color: var(--azul); font-weight: 600; text-decoration: underline; }
    .linea { margin: 0; padding-left: 20px; display: flex; flex-direction: column; gap: 10px; }
    .btn.sec { background: #fff; color: var(--error); border: 1px solid var(--error); margin-left: 8px; }
    label { display: flex; flex-direction: column; gap: 6px; font-size: .85rem; font-weight: 600; margin-bottom: 10px; }
    textarea { padding: 9px 11px; border: 1px solid var(--borde); border-radius: 10px; font: inherit; }
    .error { color: var(--error); } .ok { color: #1b7f3b; font-weight: 600; }
  `,
})
export class SolicitudDetallePage {
  private api = inject(ApiService);
  private id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));

  s = signal<SolicitudDetalle | null>(null);
  historial = signal<Historial[]>([]);
  adjuntos = signal<Adjunto[]>([]);
  documento = signal<Documento | null>(null);
  error = signal('');
  aviso = signal('');
  trabajando = signal(false);
  comentario = '';

  fecha = aFecha;
  color = (c: string) => ESTADOS_COLOR[c] ?? '#5b6b86';
  puedeCancelar = (c: string) => ['BORRADOR', 'PRESENTADA', 'OBSERVADA'].includes(c);

  constructor() {
    this.cargar();
  }

  private cargar() {
    forkJoin({
      s: this.api.obtener(this.id),
      h: this.api.historial(this.id),
      a: this.api.adjuntos(this.id),
      d: this.api.documentos(),
    }).subscribe({
      next: ({ s, h, a, d }) => {
        this.s.set(s);
        this.historial.set(h);
        this.adjuntos.set(a);
        this.documento.set(d.find((x) => x.codigoSolicitud === s['codigoSolicitud']) ?? null);
      },
      error: (e) => this.error.set(e.status === 404 ? 'La solicitud no existe' : mensajeError(e)),
    });
  }

  presentar() { this.accion(this.api.presentar(this.id), 'Solicitud presentada'); }

  subsanar() {
    if (!this.comentario.trim()) { this.error.set('Escribe tu respuesta a la observación'); return; }
    this.accion(this.api.subsanar(this.id, this.comentario.trim()), 'Subsanación enviada');
  }

  cancelar() {
    if (!confirm('¿Seguro que deseas cancelar este trámite?')) return;
    this.accion(this.api.cancelar(this.id, 'Cancelado por el solicitante'), 'Trámite cancelado');
  }

  private accion(obs: import('rxjs').Observable<void>, mensaje: string) {
    this.error.set('');
    this.aviso.set('');
    this.trabajando.set(true);
    obs.subscribe({
      next: () => { this.trabajando.set(false); this.aviso.set(mensaje); this.comentario = ''; this.cargar(); },
      error: (e) => { this.trabajando.set(false); this.error.set(mensajeError(e)); },
    });
  }

  bajarAdjunto(a: Adjunto) {
    this.api.descargar(`/solicitudes/${this.id}/adjuntos/${a.id}/archivo`, a.nombreArchivo)
      .subscribe({ error: () => this.error.set('No se pudo descargar el archivo') });
  }

  bajarDocumento(d: Documento) {
    this.api.descargar(`/documentos/${d.id}/pdf`, `${d.numeroDocumento}.pdf`)
      .subscribe({ error: () => this.error.set('No se pudo descargar el documento') });
  }
}